import React, { useEffect, useCallback } from 'react';
import { useWidgetState, useWidgetData, useWidgetValidation } from '../../hooks/useWidgetState';
import { useDashboard } from '../../context/DashboardContext';
import LoadingSpinner from '../LoadingSpinner';

// Higher-order component for widget state management
export function withWidgetState(WrappedComponent, options = {}) {
  const {
    fetchFunction = null,
    validationRules = {},
    autoSave = true,
    cacheKey = null
  } = options;

  return function WidgetStateWrapper(props) {
    const { widget } = props;
    const widgetState = useWidgetState(widget.id, widget);
    
    // Data fetching if fetch function provided
    const dataHook = fetchFunction ? 
      useWidgetData(widget.id, fetchFunction, [widget.type]) : 
      null;
    
    // Validation if rules provided
    const validation = Object.keys(validationRules).length > 0 ? 
      useWidgetValidation(widget.id, validationRules) : 
      null;

    return (
      <WrappedComponent
        {...props}
        widgetState={widgetState}
        dataHook={dataHook}
        validation={validation}
      />
    );
  };
}

// Enhanced widget container with state persistence
export function StatefulWidgetContainer({ 
  children, 
  widgetId, 
  className = "",
  onStateChange = null,
  persistState = true 
}) {
  const { state, dispatch } = useDashboard();
  const widget = state.widgets.find(w => w.id === widgetId);
  const widgetState = useWidgetState(widgetId, widget);

  // Auto-save widget position and size changes
  useEffect(() => {
    if (persistState && widget && onStateChange) {
      const handleStateChange = (newState) => {
        widgetState.updateState(newState, { immediate: false });
        if (onStateChange) {
          onStateChange(newState);
        }
      };

      // Listen for position/size changes from drag/resize
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === 'attributes' && 
              (mutation.attributeName === 'style' || 
               mutation.attributeName === 'data-x' || 
               mutation.attributeName === 'data-y')) {
            const element = mutation.target;
            const rect = element.getBoundingClientRect();
            handleStateChange({
              x: parseInt(element.dataset.x) || widget.x,
              y: parseInt(element.dataset.y) || widget.y,
              width: rect.width,
              height: rect.height
            });
          }
        });
      });

      const element = document.querySelector(`[data-widget-id="${widgetId}"]`);
      if (element) {
        observer.observe(element, { 
          attributes: true, 
          attributeFilter: ['style', 'data-x', 'data-y'] 
        });
      }

      return () => observer.disconnect();
    }
  }, [widget, widgetId, widgetState, onStateChange, persistState]);

  if (!widget) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-100 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600`}>
        <span className="text-gray-500 dark:text-gray-400">Widget not found</span>
      </div>
    );
  }

  return (
    <div 
      className={className}
      data-widget-id={widgetId}
      data-widget-type={widget.type}
    >
      {React.cloneElement(children, { 
        widget: widgetState.widget,
        widgetState,
        isLoading: widgetState.isLoading,
        error: widgetState.error
      })}
    </div>
  );
}

// Widget error boundary with state recovery
export class WidgetErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      retryCount: 0
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error,
      errorInfo,
      hasError: true
    });

    // Log error for debugging
    console.error('Widget Error Boundary caught an error:', error, errorInfo);
    
    // Report error to widget state if available
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState(prevState => ({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: prevState.retryCount + 1
    }));
  };

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0
    });
    
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 h-full flex flex-col items-center justify-center">
          <div className="text-red-600 dark:text-red-400 text-center mb-4">
            <svg className="w-12 h-12 mx-auto mb-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <h3 className="text-lg font-semibold mb-2">Widget Error</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Something went wrong with this widget
            </p>
            
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="text-left text-xs bg-red-100 dark:bg-red-900/40 p-3 rounded mb-4 max-w-full overflow-auto">
                <summary className="cursor-pointer font-medium">Error Details</summary>
                <pre className="mt-2 whitespace-pre-wrap break-all">
                  {this.state.error.toString()}
                  {this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={this.handleRetry}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm"
            >
              Retry ({this.state.retryCount})
            </button>
            <button
              onClick={this.handleReset}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors text-sm"
            >
              Reset Widget
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Performance monitoring wrapper
export function PerformanceMonitor({ children, widgetId, onPerformanceData }) {
  const startTime = React.useRef(Date.now());
  const [renderCount, setRenderCount] = React.useState(0);

  React.useEffect(() => {
    setRenderCount(prev => prev + 1);
    
    const endTime = Date.now();
    const renderTime = endTime - startTime.current;
    
    if (onPerformanceData) {
      onPerformanceData({
        widgetId,
        renderTime,
        renderCount,
        timestamp: endTime
      });
    }
    
    startTime.current = endTime;
  });

  return children;
}

// Lazy loading wrapper for heavy widgets
export function LazyWidgetLoader({ 
  children, 
  threshold = 0.1, 
  fallback = <LoadingSpinner size="md" text="Loading widget..." /> 
}) {
  const [isVisible, setIsVisible] = React.useState(false);
  const [isLoaded, setIsLoaded] = React.useState(false);
  const elementRef = React.useRef(null);

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Delay loading slightly to improve perceived performance
          setTimeout(() => setIsLoaded(true), 100);
          observer.disconnect();
        }
      },
      { threshold }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, [threshold]);

  return (
    <div ref={elementRef} className="w-full h-full">
      {isLoaded ? children : (isVisible ? fallback : null)}
    </div>
  );
}
