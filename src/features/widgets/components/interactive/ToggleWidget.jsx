import React, { useState, useEffect } from 'react';
import { useDashboard } from '../../../../context/DashboardContext';

export default function ToggleWidget({ widget }) {
  const [toggleValue, setToggleValue] = useState(widget.value || false);
  const { dispatch } = useDashboard();
  
  useEffect(() => {
    setToggleValue(widget.value || false);
  }, [widget.value]);

  const handleToggle = () => {
    const newValue = !toggleValue;
    setToggleValue(newValue);
    dispatch({
      type: "UPDATE_WIDGET",
      payload: { id: widget.id, data: { value: newValue } },
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full flex flex-col items-center justify-center transition-colors duration-300">
      <h3 className="font-bold text-lg mb-6 text-gray-800 dark:text-gray-200 text-center">
        {widget.title || ""}
      </h3>
      <div className="flex flex-col items-center space-y-4">
        <button
          onClick={handleToggle}
          className={`relative inline-flex h-12 w-20 items-center rounded-full transition-all duration-300 ease-in-out shadow-lg ${
            toggleValue 
              ? 'bg-gradient-to-r from-blue-500 to-blue-600 shadow-blue-500/50' 
              : 'bg-gradient-to-r from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700'
          }`}
        >
          <span
            className={`inline-block h-10 w-10 transform rounded-full bg-white shadow-md transition-all duration-300 ease-in-out ${
              toggleValue ? 'translate-x-8' : 'translate-x-1'
            }`}
          ></span>
        </button>
        <div className={`text-lg font-semibold transition-colors duration-300 ${
          toggleValue 
            ? 'text-blue-600 dark:text-blue-400' 
            : 'text-gray-500 dark:text-gray-400'
        }`}>
          {toggleValue ? "ON" : "OFF"}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
          Click to toggle
        </div>
      </div>
    </div>
  );
}
