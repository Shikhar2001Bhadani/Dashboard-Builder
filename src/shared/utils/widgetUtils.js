import { DEFAULT_WIDGET_DIMENSIONS, WIDGET_TYPES } from '../../features/widgets/constants';

/**
 * Get default dimensions for a widget type
 */
export const getDefaultDimensions = (type) => {
  return DEFAULT_WIDGET_DIMENSIONS[type] || { width: 300, height: 200 };
};

/**
 * Generate a unique widget ID
 */
export const generateWidgetId = () => {
  return `widget_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Check if two rectangles overlap
 */
export const doRectanglesOverlap = (rect1, rect2) => {
  return !(
    rect1.x + rect1.width <= rect2.x ||
    rect2.x + rect2.width <= rect1.x ||
    rect1.y + rect1.height <= rect2.y ||
    rect2.y + rect2.height <= rect1.y
  );
};

/**
 * Find a non-overlapping position for a widget
 */
export const findNonOverlappingPosition = (widgets, x, y, width, height, canvasWidth = 2000, canvasHeight = 2000) => {
  const gridSize = 20;
  const maxAttempts = 100;
  
  // Snap to grid
  const snapToGrid = (value) => Math.round(value / gridSize) * gridSize;
  
  let bestX = snapToGrid(x);
  let bestY = snapToGrid(y);
  
  // Check if initial position is free
  const initialRect = { x: bestX, y: bestY, width, height };
  const hasOverlap = widgets.some(widget => 
    doRectanglesOverlap(initialRect, {
      x: widget.x,
      y: widget.y,
      width: widget.width,
      height: widget.height
    })
  );
  
  if (!hasOverlap) {
    return { x: bestX, y: bestY };
  }
  
  // Try to find alternative positions in expanding spiral
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const radius = attempt * gridSize;
    
    // Try positions in a spiral pattern
    for (let angle = 0; angle < 360; angle += 45) {
      const radian = (angle * Math.PI) / 180;
      const testX = snapToGrid(x + Math.cos(radian) * radius);
      const testY = snapToGrid(y + Math.sin(radian) * radius);
      
      // Ensure widget stays within canvas bounds
      if (testX < 0 || testY < 0 || testX + width > canvasWidth || testY + height > canvasHeight) {
        continue;
      }
      
      const testRect = { x: testX, y: testY, width, height };
      const hasOverlapTest = widgets.some(widget => 
        doRectanglesOverlap(testRect, {
          x: widget.x,
          y: widget.y,
          width: widget.width,
          height: widget.height
        })
      );
      
      if (!hasOverlapTest) {
        return { x: testX, y: testY };
      }
    }
  }
  
  // If no free position found, return original position
  return { x: bestX, y: bestY };
};

/**
 * Create a new widget with default properties
 */
export const createNewWidget = (type, position, dimensions) => {
  const { x, y } = position;
  const { width, height } = dimensions;
  
  const baseWidget = {
    id: generateWidgetId(),
    type,
    x,
    y,
    width,
    height,
    zIndex: Date.now()
  };
  
  // Add type-specific default properties
  switch (type) {
    case WIDGET_TYPES.TEXT:
      return {
        ...baseWidget,
        heading: "Text Widget",
        content: "Enter your text here..."
      };
    
    case WIDGET_TYPES.HEADING:
      return {
        ...baseWidget,
        heading: "Heading",
        headingSize: "h2"
      };
    
    case WIDGET_TYPES.COUNTER:
      return {
        ...baseWidget,
        title: "Counter",
        value: 0,
        prefix: "",
        suffix: "",
        color: "#10B981"
      };
    
    case WIDGET_TYPES.GAUGE:
      return {
        ...baseWidget,
        title: "Gauge",
        value: 75,
        maxValue: 100,
        color: "#3B82F6"
      };
    
    case WIDGET_TYPES.PROGRESS:
      return {
        ...baseWidget,
        title: "Progress",
        value: 50,
        maxValue: 100,
        color: "#10B981"
      };
    
    case WIDGET_TYPES.TOGGLE:
      return {
        ...baseWidget,
        title: "Toggle",
        value: false
      };
    
    case WIDGET_TYPES.SLIDER:
      return {
        ...baseWidget,
        title: "Slider",
        value: 50,
        min: 0,
        max: 100
      };
    
    case WIDGET_TYPES.IMAGE:
      return {
        ...baseWidget,
        title: "Image",
        imageUrl: "",
        altText: "Dashboard Image"
      };
    
    case WIDGET_TYPES.BUTTON:
      return {
        ...baseWidget,
        content: "Click Me",
        buttonColor: "#3B82F6"
      };
    
    case WIDGET_TYPES.CHART:
    case WIDGET_TYPES.LINE_CHART:
    case WIDGET_TYPES.PIE_CHART:
    case WIDGET_TYPES.AREA_CHART:
      return {
        ...baseWidget,
        chartTitle: `${type.charAt(0).toUpperCase() + type.slice(1)} Chart`,
        chartData: null
      };
    
    case WIDGET_TYPES.CALENDAR:
      return {
        ...baseWidget,
        title: "Calendar",
        events: JSON.stringify([])
      };
    
    case WIDGET_TYPES.TABLE:
      return {
        ...baseWidget,
        tableTitle: "Data Table",
        tableData: null
      };
    
    default:
      return baseWidget;
  }
};
