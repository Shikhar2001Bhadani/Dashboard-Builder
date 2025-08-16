import React, { useState, useEffect, useCallback } from 'react';
import { validateWidget, sanitizeWidget, detectWidgetOverlaps } from '../../utils/widgetValidation';
import { useDashboard } from '../../context/DashboardContext';

// Widget validation wrapper component
export function ValidationWrapper({ children, widget, onValidationError, showValidation = true }) {
  const [validationResult, setValidationResult] = useState({ isValid: true, errors: {}, warnings: [] });
  const [isValidating, setIsValidating] = useState(false);

  // Validate widget whenever it changes
  useEffect(() => {
    if (!widget) return;

    setIsValidating(true);
    const result = validateWidget(widget);
    setValidationResult(result);
    setIsValidating(false);

    if (!result.isValid && onValidationError) {
      onValidationError(result.errors, widget);
    }
  }, [widget, onValidationError]);

  if (!showValidation || validationResult.isValid) {
    return children;
  }

  return (
    <div className="relative">
      {children}
      
      {/* Validation overlay */}
      <div className="absolute inset-0 bg-red-50 bg-opacity-90 border-2 border-red-300 rounded-lg flex items-center justify-center z-10">
        <div className="bg-white p-4 rounded-lg shadow-lg max-w-sm">
          <div className="flex items-center mb-3">
            <svg className="w-6 h-6 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <h3 className="text-lg font-semibold text-red-700">Validation Error</h3>
          </div>
          
          <div className="space-y-2">
            {Object.entries(validationResult.errors).map(([field, error]) => (
              <div key={field} className="text-sm">
                <span className="font-medium text-gray-700">{field}:</span>
                <span className="text-red-600 ml-1">{error}</span>
              </div>
            ))}
          </div>
          
          {validationResult.warnings.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <h4 className="text-sm font-medium text-yellow-700 mb-1">Warnings:</h4>
              {validationResult.warnings.map((warning, index) => (
                <div key={index} className="text-sm text-yellow-600">{warning}</div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Dashboard-wide validation component
export function DashboardValidator({ children }) {
  const { state, dispatch } = useDashboard();
  const [validationSummary, setValidationSummary] = useState({
    totalWidgets: 0,
    validWidgets: 0,
    invalidWidgets: 0,
    overlaps: [],
    errors: {},
    warnings: []
  });
  const [showSummary, setShowSummary] = useState(false);

  // Validate all widgets
  const validateAllWidgets = useCallback(() => {
    const widgets = state.widgets || [];
    const errors = {};
    const warnings = [];
    let validCount = 0;

    widgets.forEach((widget, index) => {
      const result = validateWidget(widget);
      
      if (result.isValid) {
        validCount++;
      } else {
        errors[`widget_${widget.id || index}`] = result.errors;
      }
      
      warnings.push(...result.warnings.map(w => `Widget ${widget.id || index}: ${w}`));
    });

    // Check for overlaps
    const overlaps = detectWidgetOverlaps(widgets);

    setValidationSummary({
      totalWidgets: widgets.length,
      validWidgets: validCount,
      invalidWidgets: widgets.length - validCount,
      overlaps,
      errors,
      warnings
    });

    // Auto-show summary if there are issues
    if (Object.keys(errors).length > 0 || overlaps.length > 0) {
      setShowSummary(true);
    }
  }, [state.widgets]);

  // Auto-fix common issues
  const autoFixIssues = useCallback(() => {
    const widgets = state.widgets || [];
    const fixedWidgets = widgets.map(widget => sanitizeWidget(widget)).filter(Boolean);
    
    dispatch({
      type: 'SET_WIDGETS',
      payload: fixedWidgets
    });
    
    // Re-validate after fixing
    setTimeout(validateAllWidgets, 100);
  }, [state.widgets, dispatch, validateAllWidgets]);

  // Validate on widget changes
  useEffect(() => {
    if (state.widgets && state.widgets.length > 0) {
      validateAllWidgets();
    }
  }, [state.widgets, validateAllWidgets]);

  return (
    <div className="relative">
      {children}
      
      {/* Validation summary */}
      {showSummary && (
        <div className="fixed bottom-4 right-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg p-4 max-w-md z-50">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
              Dashboard Validation
            </h3>
            <button
              onClick={() => setShowSummary(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
          
          <div className="space-y-3">
            {/* Summary stats */}
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{validationSummary.totalWidgets}</div>
                <div className="text-gray-600 dark:text-gray-400">Total</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{validationSummary.validWidgets}</div>
                <div className="text-gray-600 dark:text-gray-400">Valid</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{validationSummary.invalidWidgets}</div>
                <div className="text-gray-600 dark:text-gray-400">Invalid</div>
              </div>
            </div>
            
            {/* Overlaps */}
            {validationSummary.overlaps.length > 0 && (
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded">
                <h4 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                  Widget Overlaps ({validationSummary.overlaps.length})
                </h4>
                <div className="space-y-1 text-sm">
                  {validationSummary.overlaps.slice(0, 3).map((overlap, index) => (
                    <div key={index} className="text-yellow-700 dark:text-yellow-300">
                      {overlap.widget1} ↔ {overlap.widget2} ({overlap.severity})
                    </div>
                  ))}
                  {validationSummary.overlaps.length > 3 && (
                    <div className="text-yellow-600 dark:text-yellow-400">
                      +{validationSummary.overlaps.length - 3} more...
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Errors */}
            {Object.keys(validationSummary.errors).length > 0 && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded">
                <h4 className="font-medium text-red-800 dark:text-red-200 mb-2">
                  Validation Errors
                </h4>
                <div className="space-y-1 text-sm max-h-32 overflow-y-auto">
                  {Object.entries(validationSummary.errors).slice(0, 5).map(([widget, errors]) => (
                    <div key={widget} className="text-red-700 dark:text-red-300">
                      <span className="font-medium">{widget}:</span>
                      <span className="ml-1">{Object.values(errors)[0]}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={autoFixIssues}
                className="flex-1 px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm"
              >
                Auto Fix
              </button>
              <button
                onClick={validateAllWidgets}
                className="px-3 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors text-sm"
              >
                Revalidate
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Floating validation button */}
      {!showSummary && (validationSummary.invalidWidgets > 0 || validationSummary.overlaps.length > 0) && (
        <button
          onClick={() => setShowSummary(true)}
          className="fixed bottom-4 right-4 bg-red-500 text-white rounded-full p-3 shadow-lg hover:bg-red-600 transition-colors z-40"
          title={`${validationSummary.invalidWidgets} invalid widgets, ${validationSummary.overlaps.length} overlaps`}
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {(validationSummary.invalidWidgets + validationSummary.overlaps.length) > 0 && (
            <span className="absolute -top-2 -right-2 bg-white text-red-500 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
              {validationSummary.invalidWidgets + validationSummary.overlaps.length}
            </span>
          )}
        </button>
      )}
    </div>
  );
}

// Form validation component for widget properties
export function WidgetPropertyValidator({ 
  children, 
  widgetType, 
  value, 
  field, 
  onChange, 
  onValidationChange 
}) {
  const [error, setError] = useState(null);
  const [warning, setWarning] = useState(null);

  const validateField = useCallback((fieldValue) => {
    // Create a temporary widget to validate the field
    const tempWidget = { type: widgetType, [field]: fieldValue };
    const result = validateWidget(tempWidget);
    
    const fieldError = result.errors[field];
    const fieldWarning = result.warnings.find(w => w.includes(field));
    
    setError(fieldError || null);
    setWarning(fieldWarning || null);
    
    if (onValidationChange) {
      onValidationChange(field, !fieldError, fieldError);
    }
    
    return !fieldError;
  }, [widgetType, field, onValidationChange]);

  const handleChange = useCallback((newValue) => {
    const isValid = validateField(newValue);
    if (onChange) {
      onChange(newValue, isValid);
    }
  }, [onChange, validateField]);

  // Validate on mount and value changes
  useEffect(() => {
    if (value !== undefined) {
      validateField(value);
    }
  }, [value, validateField]);

  return (
    <div className="space-y-1">
      {React.cloneElement(children, {
        onChange: handleChange,
        className: `${children.props.className || ''} ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`
      })}
      
      {error && (
        <div className="text-sm text-red-600 flex items-center">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}
      
      {warning && !error && (
        <div className="text-sm text-yellow-600 flex items-center">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {warning}
        </div>
      )}
    </div>
  );
}
