import React, { lazy, Suspense } from 'react';
import LoadingSpinner from './LoadingSpinner';

// Lazy load heavy components
const LazyWidgetRenderer = lazy(() => import('./canvas/WidgetRenderer'));
const LazyPropertiesPanel = lazy(() => import('./properties/PropertiesPanel'));
const LazyWidgetSidebar = lazy(() => import('./sidebar/WidgetSidebar'));

// Wrapper components with Suspense
export const WidgetRenderer = (props) => (
  <Suspense fallback={<LoadingSpinner size="md" text="Loading widget..." />}>
    <LazyWidgetRenderer {...props} />
  </Suspense>
);

export const PropertiesPanel = (props) => (
  <Suspense fallback={<LoadingSpinner size="sm" text="Loading properties..." />}>
    <LazyPropertiesPanel {...props} />
  </Suspense>
);

export const WidgetSidebar = (props) => (
  <Suspense fallback={<LoadingSpinner size="sm" text="Loading sidebar..." />}>
    <LazyWidgetSidebar {...props} />
  </Suspense>
);
