// Comprehensive widget validation utilities
export const WIDGET_TYPES = {
  CHART: 'chart',
  LINE_CHART: 'lineChart',
  PIE_CHART: 'pieChart',
  AREA_CHART: 'areaChart',
  TEXT: 'text',
  HEADING: 'heading',
  IMAGE: 'image',
  COUNTER: 'counter',
  PROGRESS: 'progress',
  TOGGLE: 'toggle',
  SLIDER: 'slider',
  BUTTON: 'button',
  CALENDAR: 'calendar',
  TABLE: 'table',
  GAUGE: 'gauge'
};

// Widget validation schemas
export const WIDGET_SCHEMAS = {
  [WIDGET_TYPES.CHART]: {
    id: { type: 'string', required: true },
    type: { type: 'string', required: true },
    x: { type: 'number', min: 0, default: 0 },
    y: { type: 'number', min: 0, default: 0 },
    width: { type: 'number', min: 100, max: 2000, default: 300 },
    height: { type: 'number', min: 100, max: 1500, default: 200 },
    chartTitle: { type: 'string', maxLength: 100, default: 'Chart' },
    chartData: { type: 'string', custom: validateChartData },
    color: { type: 'string', pattern: /^#[0-9A-F]{6}$/i, default: '#3B82F6' }
  },
  
  [WIDGET_TYPES.TEXT]: {
    id: { type: 'string', required: true },
    type: { type: 'string', required: true },
    x: { type: 'number', min: 0, default: 0 },
    y: { type: 'number', min: 0, default: 0 },
    width: { type: 'number', min: 100, max: 1000, default: 300 },
    height: { type: 'number', min: 50, max: 800, default: 150 },
    content: { type: 'string', maxLength: 5000, default: '' },
    fontSize: { type: 'number', min: 8, max: 72, default: 14 },
    fontFamily: { type: 'string', default: 'Inter' },
    textAlign: { type: 'string', enum: ['left', 'center', 'right'], default: 'left' }
  },
  
  [WIDGET_TYPES.IMAGE]: {
    id: { type: 'string', required: true },
    type: { type: 'string', required: true },
    x: { type: 'number', min: 0, default: 0 },
    y: { type: 'number', min: 0, default: 0 },
    width: { type: 'number', min: 50, max: 1500, default: 300 },
    height: { type: 'number', min: 50, max: 1200, default: 200 },
    imageUrl: { type: 'string', custom: validateImageUrl },
    altText: { type: 'string', maxLength: 200, default: '' },
    objectFit: { type: 'string', enum: ['cover', 'contain', 'fill'], default: 'cover' }
  },
  
  [WIDGET_TYPES.COUNTER]: {
    id: { type: 'string', required: true },
    type: { type: 'string', required: true },
    x: { type: 'number', min: 0, default: 0 },
    y: { type: 'number', min: 0, default: 0 },
    width: { type: 'number', min: 150, max: 500, default: 200 },
    height: { type: 'number', min: 100, max: 300, default: 150 },
    value: { type: 'number', default: 0 },
    min: { type: 'number', default: 0 },
    max: { type: 'number', default: 1000 },
    step: { type: 'number', min: 1, default: 1 },
    title: { type: 'string', maxLength: 50, default: 'Counter' },
    prefix: { type: 'string', maxLength: 10, default: '' },
    suffix: { type: 'string', maxLength: 10, default: '' }
  }
};

// Custom validation functions
function validateChartData(value) {
  if (!value) return null;
  
  try {
    const data = JSON.parse(value);
    
    // For area charts, expect array format
    if (Array.isArray(data)) {
      return data.every(item => 
        typeof item === 'object' && 
        item.hasOwnProperty('name') && 
        item.hasOwnProperty('value')
      ) ? null : 'Area chart data must have name and value properties';
    }
    
    // For other charts, expect labels and datasets
    if (!data.labels || !Array.isArray(data.labels)) {
      return 'Chart data must have labels array';
    }
    
    if (!data.datasets || !Array.isArray(data.datasets)) {
      return 'Chart data must have datasets array';
    }
    
    for (const dataset of data.datasets) {
      if (!dataset.data || !Array.isArray(dataset.data)) {
        return 'Each dataset must have data array';
      }
    }
    
    return null;
  } catch (error) {
    return 'Invalid JSON format for chart data';
  }
}

function validateImageUrl(value) {
  if (!value) return null;
  
  // Allow data URLs for uploaded images
  if (value.startsWith('data:image/')) {
    return null;
  }
  
  // Validate HTTP/HTTPS URLs
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) {
      return 'Image URL must use HTTP or HTTPS protocol';
    }
    return null;
  } catch (error) {
    return 'Invalid image URL format';
  }
}

// Main validation function
export function validateWidget(widget, schema = null) {
  const errors = {};
  const warnings = [];
  
  if (!widget || typeof widget !== 'object') {
    return { 
      isValid: false, 
      errors: { root: 'Widget must be an object' }, 
      warnings: [] 
    };
  }
  
  // Get schema for widget type
  const widgetSchema = schema || WIDGET_SCHEMAS[widget.type];
  if (!widgetSchema) {
    return { 
      isValid: false, 
      errors: { type: `Unknown widget type: ${widget.type}` }, 
      warnings: [] 
    };
  }
  
  // Validate each field
  Object.entries(widgetSchema).forEach(([field, rules]) => {
    const value = widget[field];
    
    // Required field check
    if (rules.required && (value === undefined || value === null || value === '')) {
      errors[field] = `${field} is required`;
      return;
    }
    
    // Skip validation if field is not present and not required
    if (value === undefined || value === null) {
      return;
    }
    
    // Type validation
    if (rules.type) {
      const actualType = typeof value;
      if (rules.type === 'number' && actualType !== 'number') {
        if (actualType === 'string' && !isNaN(Number(value))) {
          // Allow string numbers, but warn
          warnings.push(`${field} should be a number, got string`);
        } else {
          errors[field] = `${field} must be a number`;
          return;
        }
      } else if (rules.type === 'string' && actualType !== 'string') {
        errors[field] = `${field} must be a string`;
        return;
      } else if (rules.type === 'boolean' && actualType !== 'boolean') {
        errors[field] = `${field} must be a boolean`;
        return;
      }
    }
    
    // Numeric validations
    if (rules.type === 'number' || typeof value === 'number') {
      const numValue = Number(value);
      
      if (rules.min !== undefined && numValue < rules.min) {
        errors[field] = `${field} must be at least ${rules.min}`;
        return;
      }
      
      if (rules.max !== undefined && numValue > rules.max) {
        errors[field] = `${field} must be at most ${rules.max}`;
        return;
      }
    }
    
    // String validations
    if (rules.type === 'string' || typeof value === 'string') {
      const strValue = String(value);
      
      if (rules.minLength !== undefined && strValue.length < rules.minLength) {
        errors[field] = `${field} must be at least ${rules.minLength} characters`;
        return;
      }
      
      if (rules.maxLength !== undefined && strValue.length > rules.maxLength) {
        errors[field] = `${field} must be at most ${rules.maxLength} characters`;
        return;
      }
      
      if (rules.pattern && !rules.pattern.test(strValue)) {
        errors[field] = `${field} format is invalid`;
        return;
      }
      
      if (rules.enum && !rules.enum.includes(strValue)) {
        errors[field] = `${field} must be one of: ${rules.enum.join(', ')}`;
        return;
      }
    }
    
    // Custom validation
    if (rules.custom && typeof rules.custom === 'function') {
      const customError = rules.custom(value, widget);
      if (customError) {
        errors[field] = customError;
        return;
      }
    }
  });
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    warnings
  };
}

// Sanitize widget data
export function sanitizeWidget(widget) {
  if (!widget || typeof widget !== 'object') {
    return null;
  }
  
  const schema = WIDGET_SCHEMAS[widget.type];
  if (!schema) {
    return widget; // Return as-is if no schema
  }
  
  const sanitized = { ...widget };
  
  Object.entries(schema).forEach(([field, rules]) => {
    const value = sanitized[field];
    
    // Apply defaults for missing values
    if ((value === undefined || value === null) && rules.default !== undefined) {
      sanitized[field] = rules.default;
    }
    
    // Type coercion
    if (value !== undefined && value !== null) {
      if (rules.type === 'number' && typeof value === 'string' && !isNaN(Number(value))) {
        sanitized[field] = Number(value);
      } else if (rules.type === 'string' && typeof value !== 'string') {
        sanitized[field] = String(value);
      } else if (rules.type === 'boolean' && typeof value !== 'boolean') {
        sanitized[field] = Boolean(value);
      }
    }
    
    // Clamp numeric values
    if (rules.type === 'number' && typeof sanitized[field] === 'number') {
      if (rules.min !== undefined) {
        sanitized[field] = Math.max(rules.min, sanitized[field]);
      }
      if (rules.max !== undefined) {
        sanitized[field] = Math.min(rules.max, sanitized[field]);
      }
    }
    
    // Truncate strings
    if (rules.type === 'string' && typeof sanitized[field] === 'string') {
      if (rules.maxLength !== undefined) {
        sanitized[field] = sanitized[field].substring(0, rules.maxLength);
      }
    }
  });
  
  return sanitized;
}

// Validate widget array
export function validateWidgetArray(widgets) {
  if (!Array.isArray(widgets)) {
    return {
      isValid: false,
      errors: { root: 'Widgets must be an array' },
      warnings: [],
      validWidgets: []
    };
  }
  
  const results = widgets.map((widget, index) => ({
    index,
    widget,
    validation: validateWidget(widget)
  }));
  
  const errors = {};
  const warnings = [];
  const validWidgets = [];
  
  results.forEach(({ index, widget, validation }) => {
    if (!validation.isValid) {
      errors[`widget_${index}`] = validation.errors;
    } else {
      validWidgets.push(widget);
    }
    
    if (validation.warnings.length > 0) {
      warnings.push(`Widget ${index}: ${validation.warnings.join(', ')}`);
    }
  });
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    warnings,
    validWidgets
  };
}

// Widget overlap detection
export function detectWidgetOverlaps(widgets) {
  const overlaps = [];
  
  for (let i = 0; i < widgets.length; i++) {
    for (let j = i + 1; j < widgets.length; j++) {
      const widget1 = widgets[i];
      const widget2 = widgets[j];
      
      if (isOverlapping(widget1, widget2)) {
        overlaps.push({
          widget1: widget1.id,
          widget2: widget2.id,
          severity: calculateOverlapSeverity(widget1, widget2)
        });
      }
    }
  }
  
  return overlaps;
}

function isOverlapping(widget1, widget2) {
  const rect1 = {
    left: widget1.x || 0,
    top: widget1.y || 0,
    right: (widget1.x || 0) + (widget1.width || 300),
    bottom: (widget1.y || 0) + (widget1.height || 200)
  };
  
  const rect2 = {
    left: widget2.x || 0,
    top: widget2.y || 0,
    right: (widget2.x || 0) + (widget2.width || 300),
    bottom: (widget2.y || 0) + (widget2.height || 200)
  };
  
  return !(rect1.right <= rect2.left || 
           rect2.right <= rect1.left || 
           rect1.bottom <= rect2.top || 
           rect2.bottom <= rect1.top);
}

function calculateOverlapSeverity(widget1, widget2) {
  const rect1 = {
    left: widget1.x || 0,
    top: widget1.y || 0,
    right: (widget1.x || 0) + (widget1.width || 300),
    bottom: (widget1.y || 0) + (widget1.height || 200)
  };
  
  const rect2 = {
    left: widget2.x || 0,
    top: widget2.y || 0,
    right: (widget2.x || 0) + (widget2.width || 300),
    bottom: (widget2.y || 0) + (widget2.height || 200)
  };
  
  const overlapArea = Math.max(0, Math.min(rect1.right, rect2.right) - Math.max(rect1.left, rect2.left)) *
                     Math.max(0, Math.min(rect1.bottom, rect2.bottom) - Math.max(rect1.top, rect2.top));
  
  const area1 = (rect1.right - rect1.left) * (rect1.bottom - rect1.top);
  const area2 = (rect2.right - rect2.left) * (rect2.bottom - rect2.top);
  
  const overlapPercentage = overlapArea / Math.min(area1, area2);
  
  if (overlapPercentage > 0.5) return 'high';
  if (overlapPercentage > 0.2) return 'medium';
  return 'low';
}
