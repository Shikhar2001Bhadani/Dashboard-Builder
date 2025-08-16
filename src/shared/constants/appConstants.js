// Application-wide constants
export const APP_CONFIG = {
  NAME: 'Dashboard',
  VERSION: '1.0.0',
  DEFAULT_THEME: 'light',
  CANVAS_SIZE: {
    WIDTH: 2000,
    HEIGHT: 2000
  },
  GRID_SIZE: 20,
  MIN_WIDGET_SIZE: {
    WIDTH: 100,
    HEIGHT: 80
  },
  MAX_WIDGETS: 50
};

// API endpoints
export const API_ENDPOINTS = {
  DUMMY_PRODUCTS: 'https://dummyjson.com/products?limit=100',
  SAMPLE_DATA: '/api/sample-data'
};

// Local storage keys
export const STORAGE_KEYS = {
  THEME: 'dashboard_theme',
  SEASONAL_THEME: 'dashboard_seasonal_theme',
  USER_PREFERENCES: 'dashboard_user_preferences',
  WIDGET_TEMPLATES: 'dashboard_widget_templates'
};

// Animation durations (in milliseconds)
export const ANIMATION_DURATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500
};

// Breakpoints for responsive design
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536
};

// Z-index layers
export const Z_INDEX = {
  CANVAS: 1,
  WIDGET: 10,
  SIDEBAR: 100,
  PROPERTIES_PANEL: 100,
  MODAL: 1000,
  NOTIFICATION: 2000,
  TOOLTIP: 3000
};
