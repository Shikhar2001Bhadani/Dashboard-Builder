import React, { useState, useEffect } from 'react';
import { useDashboard } from '../../../../context/DashboardContext';

export default function HeadingWidget({ widget }) {
  const [isEditing, setIsEditing] = useState(false);
  const [localHeading, setLocalHeading] = useState(widget.heading || "");
  const { dispatch } = useDashboard();

  useEffect(() => {
    setLocalHeading(widget.heading || "");
  }, [widget.heading]);

  const handleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    dispatch({
      type: "UPDATE_WIDGET",
      payload: { id: widget.id, data: { heading: localHeading } },
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleBlur();
    }
    if (e.key === "Escape") {
      setIsEditing(false);
      setLocalHeading(widget.heading || "");
    }
    if (e.key === "a" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      e.target.select();
    }
  };

  const getHeadingClass = (size) => {
    switch (size) {
      case "h1": return "text-3xl font-bold";
      case "h2": return "text-2xl font-bold";
      case "h3": return "text-xl font-bold";
      case "h4": return "text-lg font-bold";
      case "h5": return "text-base font-bold";
      case "h6": return "text-sm font-bold";
      default: return "text-xl font-bold";
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex items-center justify-center">
      {isEditing ? (
        <input
          type="text"
          value={localHeading}
          onChange={(e) => setLocalHeading(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder="Enter heading text"
          className={`w-full bg-transparent text-gray-800 dark:text-gray-200 border-none outline-none focus:ring-0 text-center ${getHeadingClass(widget.headingSize)}`}
          autoFocus
        />
      ) : (
        <div
          onClick={handleClick}
          className={`text-gray-800 dark:text-gray-200 cursor-text text-center break-words ${getHeadingClass(widget.headingSize)}`}
          style={{ wordBreak: 'break-word' }}
        >
          {localHeading ? (
            <div className="truncate" title={localHeading}>
              {localHeading}
            </div>
          ) : (
            <span className="text-gray-400 dark:text-gray-500 italic">
              Enter heading text
            </span>
          )}
        </div>
      )}
    </div>
  );
}
