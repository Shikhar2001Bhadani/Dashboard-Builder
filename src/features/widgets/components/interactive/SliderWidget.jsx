import React, { useState, useEffect } from 'react';
import { useDashboard } from '../../../../context/DashboardContext';

export default function SliderWidget({ widget }) {
  const [sliderValue, setSliderValue] = useState(widget.value !== null && widget.value !== undefined ? widget.value : 50);
  const { dispatch } = useDashboard();
  
  useEffect(() => {
    if (widget.value !== null && widget.value !== undefined) {
      setSliderValue(widget.value);
    }
  }, [widget.value]);

  const handleSliderChange = (e) => {
    const newValue = parseInt(e.target.value);
    setSliderValue(newValue);
    dispatch({
      type: "UPDATE_WIDGET",
      payload: { id: widget.id, data: { value: newValue } },
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full flex flex-col justify-center transition-colors duration-300">
      <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200 text-center">
        {widget.title || ""}
      </h3>
      <div className="px-4">
        <input
          type="range"
          min={widget.min || 0}
          max={widget.max || 100}
          value={sliderValue}
          onChange={handleSliderChange}
          className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
        />
        <div className="text-center mt-2 text-sm text-gray-600 dark:text-gray-400">
          Value: {sliderValue}
        </div>
      </div>
    </div>
  );
}
