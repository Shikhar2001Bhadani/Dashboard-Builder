import React, { lazy, Suspense } from 'react';
import LoadingSpinner from './LoadingSpinner';

// Lazy load page components
const LazyDashboardPage = lazy(() => import('../pages/DashboardPage'));

// Route wrapper with Suspense
export const DashboardPage = (props) => (
  <Suspense fallback={
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <LoadingSpinner size="lg" text="Loading Dashboard..." />
    </div>
  }>
    <LazyDashboardPage {...props} />
  </Suspense>
);
