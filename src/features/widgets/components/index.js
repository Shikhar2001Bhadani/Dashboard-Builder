// Main widget components barrel export
export * from './charts';
export * from './content';
export * from './interactive';
export * from './media';

// Additional widget components that don't fit in categories
import React from 'react';

// Gauge Widget
export const GaugeWidget = ({ widget }) => {
  const gaugeValue = Math.min(Math.max(widget.value || 0, 0), widget.maxValue || 100);
  const gaugeMaxValue = Math.max(widget.maxValue || 100, 1);
  const gaugePercentage = Math.min((gaugeValue / gaugeMaxValue) * 100, 100);
  const strokeLength = (gaugePercentage / 100) * 251.2;
  const strokeDasharray = `${strokeLength}, 251.2`;
  
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full flex flex-col items-center justify-center transition-colors duration-300">
      <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200 text-center">
        {widget.title || ""}
      </h3>
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" stroke="#e5e7eb" strokeWidth="8" fill="none" />
          <circle
            cx="50" cy="50" r="40"
            stroke={widget.color || "#3B82F6"}
            strokeWidth="8" fill="none"
            strokeDasharray={strokeDasharray}
            strokeLinecap="round"
            style={{ transition: "stroke-dasharray 0.5s ease-in-out" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold text-gray-800 dark:text-gray-200">
            {Math.round(gaugePercentage)}%
          </span>
        </div>
      </div>
      <div className="mt-2 text-center">
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {gaugeValue} / {gaugeMaxValue}
        </span>
      </div>
    </div>
  );
};

// Counter Widget
export const CounterWidget = ({ widget }) => (
  <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full flex flex-col items-center justify-center transition-colors duration-300">
    <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 text-center">
      {widget.title || ""}
    </h3>
    <div className="text-center">
      <div className="text-3xl font-bold" style={{ color: widget.color || "#10B981" }}>
        {widget.prefix || ""}{widget.value?.toLocaleString() || "0"}{widget.suffix || ""}
      </div>
    </div>
  </div>
);

// Progress Widget
export const ProgressWidget = ({ widget }) => {
  const progressValue = Math.min(Math.max(widget.value || 0, 0), widget.maxValue || 100);
  const progressMaxValue = Math.max(widget.maxValue || 100, 1);
  const progressPercentage = Math.min((progressValue / progressMaxValue) * 100, 100);
  
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full flex flex-col justify-center transition-colors duration-300">
      <h3 className="font-bold text-lg mb-3 text-gray-800 dark:text-gray-200 text-center">
        {widget.title || ""}
      </h3>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-2">
        <div
          className="h-4 rounded-full transition-all duration-300"
          style={{
            width: `${progressPercentage}%`,
            backgroundColor: widget.color || "#10B981",
          }}
        ></div>
      </div>
      <div className="text-center text-sm text-gray-600 dark:text-gray-400">
        {progressValue} / {progressMaxValue} ({Math.round(progressPercentage)}%)
      </div>
    </div>
  );
};

// Button Widget
export const ButtonWidget = ({ widget }) => (
  <div className="w-full h-full flex items-center justify-center p-4">
    <button 
      className="text-white px-6 py-3 rounded-lg transition-all duration-200 font-medium shadow-md hover:shadow-lg active:scale-95 active:shadow-sm transform"
      style={{ 
        backgroundColor: widget.buttonColor || "#3B82F6",
        filter: widget.buttonColor ? `brightness(1.1)` : undefined
      }}
      onMouseEnter={(e) => {
        if (widget.buttonColor) {
          e.target.style.filter = 'brightness(0.9)';
        }
      }}
      onMouseLeave={(e) => {
        if (widget.buttonColor) {
          e.target.style.filter = 'brightness(1.1)';
        }
      }}
      onClick={(e) => {
        e.target.style.transform = 'scale(0.95)';
        setTimeout(() => {
          e.target.style.transform = 'scale(1)';
        }, 150);
      }}
    >
      {widget.content || ""}
    </button>
  </div>
);
