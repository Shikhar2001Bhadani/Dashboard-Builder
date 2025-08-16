import React, { useState, useEffect } from 'react';
import { useDashboard } from '../../../../context/DashboardContext';

export default function TextWidget({ widget }) {
  const [isEditing, setIsEditing] = useState(false);
  const [localContent, setLocalContent] = useState(widget.content || "");
  const { dispatch } = useDashboard();

  // Sync local content with widget content when it changes
  useEffect(() => {
    setLocalContent(widget.content || "");
  }, [widget.content]);

  const handleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    dispatch({
      type: "UPDATE_WIDGET",
      payload: { id: widget.id, data: { content: localContent } },
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleBlur();
    }
    if (e.key === "Escape") {
      setIsEditing(false);
      setLocalContent(widget.content || "");
    }
    if (e.key === "a" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      e.target.select();
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
      {/* Editable Heading */}
      <div className="flex items-center mb-2 flex-shrink-0">
        <input
          type="text"
          value={widget.heading || ""}
          onChange={(e) =>
            dispatch({
              type: "UPDATE_WIDGET",
              payload: { id: widget.id, data: { heading: e.target.value } },
            })
          }
          placeholder="Heading"
          className="w-full bg-transparent font-bold text-lg text-gray-800 dark:text-gray-200 border-none outline-none focus:ring-0 placeholder:text-gray-400"
        />
      </div>
      <div className="flex-1 min-h-0">
        {isEditing ? (
          <textarea
            value={localContent}
            onChange={(e) => setLocalContent(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder="Enter the text here"
            className="w-full h-full resize-none bg-transparent text-gray-600 dark:text-gray-300 text-sm leading-relaxed border-none outline-none focus:ring-0 overflow-auto transparent-scrollbar"
            autoFocus
          />
        ) : (
          <div
            onClick={handleClick}
            className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed cursor-text h-full overflow-y-auto transparent-scrollbar"
          >
            {localContent ? (
              <div 
                className="whitespace-pre-wrap break-words"
                style={{ wordBreak: 'break-word' }}
              >
                {localContent}
              </div>
            ) : (
              <span className="text-gray-400 dark:text-gray-500 italic">
                Enter the text here
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
