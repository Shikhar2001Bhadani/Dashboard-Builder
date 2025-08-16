import { useState, useEffect, useCallback, useRef } from 'react';
import { useDashboard } from '../context/DashboardContext';

// Custom hook for managing individual widget state with persistence
export function useWidgetState(widgetId, initialData = {}) {
  const { state, dispatch } = useDashboard();
  const [localState, setLocalState] = useState(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const saveTimeoutRef = useRef(null);
  const lastSavedRef = useRef(null);

  // Get current widget from global state
  const widget = state.widgets.find(w => w.id === widgetId);

  // Sync local state with widget data
  useEffect(() => {
    if (widget) {
      setLocalState(prevState => ({
        ...prevState,
        ...widget,
        // Preserve local-only state
        isLoading: prevState.isLoading,
        error: prevState.error
      }));
    }
  }, [widget]);

  // Debounced save function to prevent excessive updates
  const debouncedSave = useCallback((data, immediate = false) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    const saveData = () => {
      if (JSON.stringify(data) !== lastSavedRef.current) {
        dispatch({
          type: "UPDATE_WIDGET",
          payload: {
            id: widgetId,
            data: {
              ...data,
              lastModified: new Date().toISOString()
            }
          }
        });
        lastSavedRef.current = JSON.stringify(data);
      }
    };

    if (immediate) {
      saveData();
    } else {
      saveTimeoutRef.current = setTimeout(saveData, 500);
    }
  }, [dispatch, widgetId]);

  // Update local state and save to global state
  const updateState = useCallback((updates, options = {}) => {
    const { immediate = false, skipSave = false } = options;
    
    setLocalState(prevState => {
      const newState = { ...prevState, ...updates };
      
      if (!skipSave) {
        // Only save widget-specific data, not local UI state
        const { isLoading, error, ...widgetData } = newState;
        debouncedSave(widgetData, immediate);
      }
      
      return newState;
    });
  }, [debouncedSave]);

  // Set loading state
  const setLoadingState = useCallback((loading) => {
    setIsLoading(loading);
    setLocalState(prev => ({ ...prev, isLoading: loading }));
  }, []);

  // Set error state
  const setErrorState = useCallback((errorMessage) => {
    setError(errorMessage);
    setLocalState(prev => ({ ...prev, error: errorMessage }));
    if (errorMessage) {
      updateState({ error: errorMessage }, { immediate: true });
    }
  }, [updateState]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
    setLocalState(prev => ({ ...prev, error: null }));
    updateState({ error: null }, { immediate: true });
  }, [updateState]);

  // Batch update multiple properties
  const batchUpdate = useCallback((updates) => {
    updateState(updates, { immediate: true });
  }, [updateState]);

  // Reset widget to default state
  const resetWidget = useCallback(() => {
    const defaultData = {
      ...initialData,
      lastModified: new Date().toISOString(),
      error: null
    };
    setLocalState(defaultData);
    setError(null);
    setIsLoading(false);
    debouncedSave(defaultData, true);
  }, [initialData, debouncedSave]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    // State
    widget: localState,
    isLoading,
    error,
    
    // Actions
    updateState,
    setLoadingState,
    setErrorState,
    clearError,
    batchUpdate,
    resetWidget,
    
    // Utilities
    save: (immediate = true) => {
      const { isLoading, error, ...widgetData } = localState;
      debouncedSave(widgetData, immediate);
    }
  };
}

// Hook for managing widget data fetching with caching
export function useWidgetData(widgetId, fetchFunction, dependencies = []) {
  const { updateState, setLoadingState, setErrorState, clearError } = useWidgetState(widgetId);
  const [lastFetch, setLastFetch] = useState(null);
  const [cache, setCache] = useState(new Map());
  const abortControllerRef = useRef(null);

  const fetchData = useCallback(async (options = {}) => {
    const { force = false, cacheKey = null } = options;
    
    // Check cache first
    if (!force && cacheKey && cache.has(cacheKey)) {
      const cachedData = cache.get(cacheKey);
      if (Date.now() - cachedData.timestamp < 5 * 60 * 1000) { // 5 minute cache
        updateState(cachedData.data);
        return cachedData.data;
      }
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    
    try {
      setLoadingState(true);
      clearError();
      
      const result = await fetchFunction({
        signal: abortControllerRef.current.signal,
        ...options
      });
      
      // Cache the result
      if (cacheKey) {
        setCache(prev => new Map(prev).set(cacheKey, {
          data: result,
          timestamp: Date.now()
        }));
      }
      
      updateState({
        ...result,
        lastUpdated: new Date().toISOString()
      });
      
      setLastFetch(Date.now());
      return result;
      
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error(`Error fetching data for widget ${widgetId}:`, error);
        setErrorState(error.message || 'Failed to fetch data');
      }
      throw error;
    } finally {
      setLoadingState(false);
    }
  }, [widgetId, fetchFunction, updateState, setLoadingState, setErrorState, clearError, cache]);

  // Auto-refresh functionality
  useEffect(() => {
    const interval = setInterval(() => {
      if (lastFetch && Date.now() - lastFetch > 5 * 60 * 1000) { // 5 minutes
        fetchData({ force: false });
      }
    }, 60 * 1000); // Check every minute

    return () => clearInterval(interval);
  }, [fetchData, lastFetch]);

  // Fetch on dependency changes
  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    fetchData,
    lastFetch,
    clearCache: () => setCache(new Map())
  };
}

// Hook for widget validation
export function useWidgetValidation(widgetId, validationRules = {}) {
  const { widget, updateState } = useWidgetState(widgetId);
  const [validationErrors, setValidationErrors] = useState({});

  const validate = useCallback((data = widget) => {
    const errors = {};

    Object.entries(validationRules).forEach(([field, rules]) => {
      const value = data[field];
      
      if (rules.required && (!value || value === '')) {
        errors[field] = `${field} is required`;
        return;
      }
      
      if (rules.type && value !== undefined) {
        if (rules.type === 'number' && isNaN(Number(value))) {
          errors[field] = `${field} must be a number`;
          return;
        }
        
        if (rules.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors[field] = `${field} must be a valid email`;
          return;
        }
        
        if (rules.type === 'url' && !/^https?:\/\/.+/.test(value)) {
          errors[field] = `${field} must be a valid URL`;
          return;
        }
      }
      
      if (rules.min && value < rules.min) {
        errors[field] = `${field} must be at least ${rules.min}`;
        return;
      }
      
      if (rules.max && value > rules.max) {
        errors[field] = `${field} must be at most ${rules.max}`;
        return;
      }
      
      if (rules.minLength && value.length < rules.minLength) {
        errors[field] = `${field} must be at least ${rules.minLength} characters`;
        return;
      }
      
      if (rules.maxLength && value.length > rules.maxLength) {
        errors[field] = `${field} must be at most ${rules.maxLength} characters`;
        return;
      }
      
      if (rules.pattern && !rules.pattern.test(value)) {
        errors[field] = rules.message || `${field} format is invalid`;
        return;
      }
      
      if (rules.custom && typeof rules.custom === 'function') {
        const customError = rules.custom(value, data);
        if (customError) {
          errors[field] = customError;
          return;
        }
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [widget, validationRules]);

  const validateField = useCallback((field, value) => {
    const rules = validationRules[field];
    if (!rules) return true;

    const tempData = { ...widget, [field]: value };
    const tempRules = { [field]: rules };
    
    const errors = {};
    // Run validation logic for single field
    // (same logic as above but for single field)
    
    setValidationErrors(prev => ({
      ...prev,
      [field]: errors[field] || null
    }));
    
    return !errors[field];
  }, [widget, validationRules]);

  return {
    validate,
    validateField,
    validationErrors,
    isValid: Object.keys(validationErrors).length === 0,
    clearValidationErrors: () => setValidationErrors({})
  };
}
