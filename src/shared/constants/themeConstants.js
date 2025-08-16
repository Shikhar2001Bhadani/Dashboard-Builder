// Theme-related constants
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
};

export const SEASONAL_THEMES = {
  SPRING: 'spring',
  SUMMER: 'summer',
  AUTUMN: 'autumn',
  WINTER: 'winter',
  DEFAULT: 'default'
};

// Color palettes for different themes
export const THEME_COLORS = {
  [THEMES.LIGHT]: {
    primary: '#3B82F6',
    secondary: '#10B981',
    accent: '#EAB308',
    background: '#FFFFFF',
    surface: '#F9FAFB',
    text: '#1F2937',
    textSecondary: '#6B7280',
    border: '#E5E7EB'
  },
  [THEMES.DARK]: {
    primary: '#60A5FA',
    secondary: '#34D399',
    accent: '#FDE047',
    background: '#111827',
    surface: '#1F2937',
    text: '#F9FAFB',
    textSecondary: '#D1D5DB',
    border: '#374151'
  }
};

// Seasonal color variations
export const SEASONAL_COLORS = {
  [SEASONAL_THEMES.SPRING]: {
    primary: '#10B981', // Green
    accent: '#F59E0B',   // Amber
    gradient: 'from-green-400 to-blue-500'
  },
  [SEASONAL_THEMES.SUMMER]: {
    primary: '#F59E0B', // Yellow
    accent: '#EF4444',  // Red
    gradient: 'from-yellow-400 to-red-500'
  },
  [SEASONAL_THEMES.AUTUMN]: {
    primary: '#EA580C', // Orange
    accent: '#DC2626',  // Red
    gradient: 'from-orange-400 to-red-600'
  },
  [SEASONAL_THEMES.WINTER]: {
    primary: '#3B82F6', // Blue
    accent: '#8B5CF6',  // Purple
    gradient: 'from-blue-400 to-purple-500'
  },
  [SEASONAL_THEMES.DEFAULT]: {
    primary: '#3B82F6',
    accent: '#10B981',
    gradient: 'from-blue-400 to-green-500'
  }
};
