import React from 'react';

const SkeletonLoader = ({ width = '100%', height = '20px', className = '', variant = 'rectangular' }) => {
  const baseClasses = 'animate-pulse bg-gray-200 dark:bg-gray-700';
  
  const variantClasses = {
    rectangular: 'rounded',
    circular: 'rounded-full',
    text: 'rounded h-4'
  };

  return (
    <div
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      style={{ width, height }}
    />
  );
};

export const WidgetSkeleton = () => (
  <div className="p-4 border rounded-lg bg-white dark:bg-gray-800 animate-pulse">
    <div className="flex items-center justify-between mb-4">
      <SkeletonLoader width="120px" height="20px" />
      <SkeletonLoader width="60px" height="16px" />
    </div>
    <div className="space-y-3">
      <SkeletonLoader width="100%" height="16px" />
      <SkeletonLoader width="80%" height="16px" />
      <SkeletonLoader width="60%" height="16px" />
    </div>
    <div className="mt-4">
      <SkeletonLoader width="100%" height="120px" />
    </div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="w-full h-full p-4 animate-pulse">
    <SkeletonLoader width="150px" height="20px" className="mb-4" />
    <div className="flex items-end justify-between h-32 space-x-2">
      {[...Array(6)].map((_, i) => (
        <SkeletonLoader
          key={i}
          width="100%"
          height={`${Math.random() * 80 + 20}%`}
          className="flex-1"
        />
      ))}
    </div>
  </div>
);

export default SkeletonLoader;
