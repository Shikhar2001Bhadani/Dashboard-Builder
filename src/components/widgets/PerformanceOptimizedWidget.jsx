import React, { memo, useMemo, useCallback, useState, useRef, useEffect } from 'react';
import { 
  usePerformanceMonitor, 
  useIntersectionObserver, 
  useDebouncedState,
  useThrottledCallback,
  useLazyImage,
  useMemoizedComputation
} from '../../hooks/usePerformanceOptimization';
import { useWidgetState } from '../../hooks/useWidgetState';

// Optimized chart widget with performance monitoring
const OptimizedChartWidget = memo(({ widget, onUpdate }) => {
  const metrics = usePerformanceMonitor(`ChartWidget-${widget.id}`);
  const { elementRef, hasIntersected } = useIntersectionObserver();
  const [isHovered, setIsHovered] = useState(false);
  
  // Memoize chart data processing
  const processedData = useMemoizedComputation(
    () => {
      if (!widget.chartData) return null;
      try {
        const data = JSON.parse(widget.chartData);
        // Heavy data processing here
        return {
          ...data,
          processedAt: Date.now()
        };
      } catch (error) {
        console.error('Chart data processing error:', error);
        return null;
      }
    },
    [widget.chartData],
    { maxCacheSize: 5, ttl: 30000 } // 30 second cache
  );

  // Throttled hover handlers
  const handleMouseEnter = useThrottledCallback(() => {
    setIsHovered(true);
  }, 100);

  const handleMouseLeave = useThrottledCallback(() => {
    setIsHovered(false);
  }, 100);

  // Only render when intersecting
  if (!hasIntersected) {
    return (
      <div 
        ref={elementRef}
        className="w-full h-full bg-gray-100 dark:bg-gray-800 animate-pulse rounded-lg flex items-center justify-center"
      >
        <div className="text-gray-400">Loading chart...</div>
      </div>
    );
  }

  return (
    <div
      ref={elementRef}
      className={`w-full h-full transition-all duration-200 ${isHovered ? 'shadow-lg' : 'shadow'}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Chart content would go here */}
      <div className="p-4 bg-white dark:bg-gray-800 rounded-lg h-full">
        <div className="text-sm text-gray-500 mb-2">
          Renders: {metrics.renderCount} | Avg: {metrics.averageRenderTime.toFixed(1)}ms
        </div>
        {processedData && (
          <div>Chart with {processedData.labels?.length || 0} data points</div>
        )}
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison for memo
  return (
    prevProps.widget.id === nextProps.widget.id &&
    prevProps.widget.chartData === nextProps.widget.chartData &&
    prevProps.widget.lastModified === nextProps.widget.lastModified
  );
});

// Optimized image widget with lazy loading
const OptimizedImageWidget = memo(({ widget }) => {
  const { elementRef, imageSrc, isLoading, error } = useLazyImage(
    widget.imageUrl,
    'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2Y3ZjdmNyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTk5OTkiPkxvYWRpbmcuLi48L3RleHQ+PC9zdmc+'
  );

  return (
    <div ref={elementRef} className="w-full h-full relative overflow-hidden rounded-lg">
      <img
        src={imageSrc}
        alt={widget.altText || 'Widget image'}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isLoading ? 'opacity-50' : 'opacity-100'
        }`}
        loading="lazy"
      />
      
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      )}
      
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-50 dark:bg-red-900/20">
          <div className="text-red-500 text-center">
            <svg className="w-12 h-12 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
            </svg>
            <p className="text-sm">Failed to load image</p>
          </div>
        </div>
      )}
    </div>
  );
});

// Optimized text widget with debounced updates
const OptimizedTextWidget = memo(({ widget, onUpdate }) => {
  const [content, setContent, debouncedContent] = useDebouncedState(widget.content || '', 500);
  const [isEditing, setIsEditing] = useState(false);
  const textareaRef = useRef(null);

  // Update parent when debounced content changes
  useEffect(() => {
    if (debouncedContent !== widget.content && onUpdate) {
      onUpdate({ content: debouncedContent });
    }
  }, [debouncedContent, widget.content, onUpdate]);

  const handleEdit = useCallback(() => {
    setIsEditing(true);
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
  }, []);

  const handleSave = useCallback(() => {
    setIsEditing(false);
    if (onUpdate) {
      onUpdate({ content });
    }
  }, [content, onUpdate]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      setContent(widget.content || '');
      setIsEditing(false);
    } else if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
  }, [widget.content, handleSave]);

  return (
    <div className="w-full h-full p-4 bg-white dark:bg-gray-800 rounded-lg">
      {isEditing ? (
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          className="w-full h-full resize-none bg-transparent border-none outline-none text-gray-800 dark:text-gray-200"
          placeholder="Enter your text here..."
        />
      ) : (
        <div
          onClick={handleEdit}
          className="w-full h-full cursor-text text-gray-800 dark:text-gray-200 whitespace-pre-wrap overflow-auto"
        >
          {content || (
            <span className="text-gray-400 italic">Click to add text...</span>
          )}
        </div>
      )}
    </div>
  );
});

// Virtual list for large datasets
const VirtualizedList = memo(({ items, itemHeight = 50, height = 300, renderItem }) => {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef(null);

  const visibleItems = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
      startIndex + Math.ceil(height / itemHeight) + 1,
      items.length
    );
    
    return {
      startIndex,
      endIndex,
      items: items.slice(startIndex, endIndex),
      totalHeight: items.length * itemHeight,
      offsetY: startIndex * itemHeight
    };
  }, [items, itemHeight, height, scrollTop]);

  const handleScroll = useThrottledCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, 16); // ~60fps

  return (
    <div
      ref={containerRef}
      className="overflow-auto"
      style={{ height }}
      onScroll={handleScroll}
    >
      <div style={{ height: visibleItems.totalHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${visibleItems.offsetY}px)` }}>
          {visibleItems.items.map((item, index) =>
            renderItem(item, visibleItems.startIndex + index)
          )}
        </div>
      </div>
    </div>
  );
});

// Performance-optimized widget factory
export function createOptimizedWidget(WidgetComponent, options = {}) {
  const {
    shouldUpdate = (prevProps, nextProps) => prevProps.widget.lastModified !== nextProps.widget.lastModified,
    displayName = 'OptimizedWidget'
  } = options;

  const OptimizedWidget = memo((props) => {
    const { widget } = props;
    const { elementRef, hasIntersected } = useIntersectionObserver({
      threshold: 0.1,
      rootMargin: '100px'
    });

    // Performance monitoring
    const metrics = usePerformanceMonitor(displayName);
    
    // Show placeholder until widget is in view
    if (!hasIntersected) {
      return (
        <div 
          ref={elementRef}
          className="w-full h-full bg-gray-100 dark:bg-gray-800 animate-pulse rounded-lg"
          style={{ 
            width: widget.width || 300, 
            height: widget.height || 200 
          }}
        />
      );
    }

    return (
      <div ref={elementRef}>
        <WidgetComponent {...props} performanceMetrics={metrics} />
      </div>
    );
  }, shouldUpdate);

  OptimizedWidget.displayName = displayName;
  return OptimizedWidget;
}

// Performance dashboard component
export function PerformanceDashboard({ widgets = [] }) {
  const [showMetrics, setShowMetrics] = useState(false);
  const [performanceData, setPerformanceData] = useState([]);

  const aggregatedMetrics = useMemo(() => {
    if (performanceData.length === 0) return null;

    const totalRenders = performanceData.reduce((sum, data) => sum + data.renderCount, 0);
    const avgRenderTime = performanceData.reduce((sum, data) => sum + data.averageRenderTime, 0) / performanceData.length;
    const slowestWidget = performanceData.reduce((slowest, current) => 
      current.averageRenderTime > slowest.averageRenderTime ? current : slowest
    );

    return {
      totalRenders,
      avgRenderTime,
      slowestWidget,
      totalWidgets: performanceData.length
    };
  }, [performanceData]);

  return (
    <div className="relative">
      {/* Performance toggle button */}
      <button
        onClick={() => setShowMetrics(!showMetrics)}
        className="fixed top-4 right-4 bg-blue-500 text-white p-2 rounded-full shadow-lg hover:bg-blue-600 transition-colors z-50"
        title="Toggle performance metrics"
      >
        📊
      </button>

      {/* Performance metrics panel */}
      {showMetrics && aggregatedMetrics && (
        <div className="fixed top-16 right-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg p-4 max-w-sm z-40">
          <h3 className="text-lg font-semibold mb-3 text-gray-800 dark:text-gray-200">
            Performance Metrics
          </h3>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Total Widgets:</span>
              <span className="font-medium">{aggregatedMetrics.totalWidgets}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Renders:</span>
              <span className="font-medium">{aggregatedMetrics.totalRenders}</span>
            </div>
            <div className="flex justify-between">
              <span>Avg Render Time:</span>
              <span className={`font-medium ${aggregatedMetrics.avgRenderTime > 16 ? 'text-red-500' : 'text-green-500'}`}>
                {aggregatedMetrics.avgRenderTime.toFixed(1)}ms
              </span>
            </div>
            <div className="flex justify-between">
              <span>Slowest Widget:</span>
              <span className="font-medium text-red-500">
                {aggregatedMetrics.slowestWidget.componentName}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Render optimized widgets */}
      {widgets.map(widget => {
        const OptimizedComponent = createOptimizedWidget(
          getWidgetComponent(widget.type),
          { displayName: `${widget.type}Widget` }
        );
        
        return (
          <OptimizedComponent
            key={widget.id}
            widget={widget}
            onPerformanceData={(data) => {
              setPerformanceData(prev => {
                const existing = prev.find(p => p.componentName === data.componentName);
                if (existing) {
                  return prev.map(p => p.componentName === data.componentName ? data : p);
                }
                return [...prev, data];
              });
            }}
          />
        );
      })}
    </div>
  );
}

// Helper function to get widget component by type
function getWidgetComponent(type) {
  const components = {
    chart: OptimizedChartWidget,
    image: OptimizedImageWidget,
    text: OptimizedTextWidget,
    // Add more optimized components as needed
  };
  
  return components[type] || OptimizedTextWidget;
}

export {
  OptimizedChartWidget,
  OptimizedImageWidget,
  OptimizedTextWidget,
  VirtualizedList
};
