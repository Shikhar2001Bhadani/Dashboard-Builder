import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useDashboard } from '../../context/DashboardContext';

// Enhanced Text Widget with rich editing capabilities
export function ProductiveTextWidget({ widget }) {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(widget.content || "");
  const [isSaving, setIsSaving] = useState(false);
  const { dispatch } = useDashboard();
  const textareaRef = useRef(null);

  useEffect(() => {
    setContent(widget.content || "");
  }, [widget.content]);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      dispatch({
        type: "UPDATE_WIDGET",
        payload: { 
          id: widget.id, 
          data: { 
            content,
            lastModified: new Date().toISOString(),
            wordCount: content.split(/\s+/).filter(word => word.length > 0).length
          } 
        },
      });
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  }, [content, dispatch, widget.id]);

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setContent(widget.content || "");
      setIsEditing(false);
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "s") {
      e.preventDefault();
      handleSave();
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      setContent(content.substring(0, start) + "  " + content.substring(end));
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      }, 0);
    }
  };

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing]);

  const wordCount = content.split(/\s+/).filter(word => word.length > 0).length;

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-4 h-full transition-colors duration-300 flex flex-col group">
      {/* Header with title and controls */}
      <div className="flex items-center justify-between mb-3 flex-shrink-0">
        <input
          type="text"
          value={widget.heading || ""}
          onChange={(e) =>
            dispatch({
              type: "UPDATE_WIDGET",
              payload: { id: widget.id, data: { heading: e.target.value } },
            })
          }
          placeholder="Document Title"
          className="font-bold text-lg text-gray-800 dark:text-gray-200 bg-transparent border-none outline-none focus:ring-0 placeholder:text-gray-400 flex-1"
        />
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => {
                  setContent(widget.content || "");
                  setIsEditing(false);
                }}
                className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              Edit
            </button>
          )}
        </div>
      </div>

      {/* Content area */}
      <div className="flex-1 min-h-0">
        {isEditing ? (
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Start typing your content here... (Ctrl+S to save, Esc to cancel)"
            className="w-full h-full resize-none bg-transparent text-gray-700 dark:text-gray-300 text-sm leading-relaxed border border-gray-200 dark:border-gray-600 rounded p-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        ) : (
          <div
            onClick={() => setIsEditing(true)}
            className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed cursor-text h-full overflow-y-auto p-3 border border-transparent rounded hover:border-gray-200 dark:hover:border-gray-600 transition-colors"
          >
            {content ? (
              <div className="whitespace-pre-wrap break-words">
                {content}
              </div>
            ) : (
              <span className="text-gray-400 dark:text-gray-500 italic">
                Click to add content...
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer with stats */}
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-200 dark:border-gray-600 text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
        <span>{wordCount} words</span>
        {widget.lastModified && (
          <span>Modified: {new Date(widget.lastModified).toLocaleString()}</span>
        )}
      </div>
    </div>
  );
}

// Enhanced Counter Widget with increment/decrement controls
export function ProductiveCounterWidget({ widget }) {
  const { dispatch } = useDashboard();
  const [isAnimating, setIsAnimating] = useState(false);

  const updateValue = useCallback((newValue) => {
    setIsAnimating(true);
    dispatch({
      type: "UPDATE_WIDGET",
      payload: { 
        id: widget.id, 
        data: { 
          value: newValue,
          lastUpdated: new Date().toISOString()
        } 
      },
    });
    setTimeout(() => setIsAnimating(false), 300);
  }, [dispatch, widget.id]);

  const increment = () => updateValue((widget.value || 0) + (widget.step || 1));
  const decrement = () => updateValue((widget.value || 0) - (widget.step || 1));
  const reset = () => updateValue(0);

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-6 h-full transition-colors duration-300 flex flex-col items-center justify-center group">
      <input
        type="text"
        value={widget.title || ""}
        onChange={(e) =>
          dispatch({
            type: "UPDATE_WIDGET",
            payload: { id: widget.id, data: { title: e.target.value } },
          })
        }
        placeholder="Counter Title"
        className="font-bold text-lg text-gray-800 dark:text-gray-200 bg-transparent border-none outline-none focus:ring-0 placeholder:text-gray-400 text-center mb-4 w-full"
      />
      
      <div className={`text-6xl font-bold mb-6 transition-all duration-300 ${isAnimating ? 'scale-110' : 'scale-100'}`} 
           style={{ color: widget.color || "#10B981" }}>
        {widget.prefix || ""}{(widget.value || 0).toLocaleString()}{widget.suffix || ""}
      </div>

      <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={decrement}
          className="w-10 h-10 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors flex items-center justify-center text-xl font-bold"
        >
          −
        </button>
        <button
          onClick={reset}
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors text-sm"
        >
          Reset
        </button>
        <button
          onClick={increment}
          className="w-10 h-10 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors flex items-center justify-center text-xl font-bold"
        >
          +
        </button>
      </div>

      {widget.lastUpdated && (
        <div className="text-xs text-gray-400 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
          Updated: {new Date(widget.lastUpdated).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}

// Enhanced Progress Widget with manual controls
export function ProductiveProgressWidget({ widget }) {
  const { dispatch } = useDashboard();
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(widget.value || 0);

  const progressValue = Math.min(Math.max(widget.value || 0, 0), widget.maxValue || 100);
  const progressMaxValue = Math.max(widget.maxValue || 100, 1);
  const progressPercentage = Math.min((progressValue / progressMaxValue) * 100, 100);

  const updateProgress = (newValue) => {
    dispatch({
      type: "UPDATE_WIDGET",
      payload: { 
        id: widget.id, 
        data: { 
          value: Math.min(Math.max(newValue, 0), progressMaxValue),
          lastUpdated: new Date().toISOString()
        } 
      },
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      updateProgress(tempValue);
      setIsEditing(false);
    }
    if (e.key === "Escape") {
      setTempValue(widget.value || 0);
      setIsEditing(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-6 h-full transition-colors duration-300 flex flex-col justify-center group">
      <input
        type="text"
        value={widget.title || ""}
        onChange={(e) =>
          dispatch({
            type: "UPDATE_WIDGET",
            payload: { id: widget.id, data: { title: e.target.value } },
          })
        }
        placeholder="Progress Title"
        className="font-bold text-lg text-gray-800 dark:text-gray-200 bg-transparent border-none outline-none focus:ring-0 placeholder:text-gray-400 text-center mb-6 w-full"
      />

      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-6 mb-4 relative overflow-hidden">
        <div
          className="h-6 rounded-full transition-all duration-500 ease-out relative"
          style={{
            width: `${progressPercentage}%`,
            backgroundColor: widget.color || "#10B981",
          }}
        >
          <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-gray-700 dark:text-gray-300">
          {Math.round(progressPercentage)}%
        </div>
      </div>

      <div className="flex items-center justify-center gap-4 mb-4">
        {isEditing ? (
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={tempValue}
              onChange={(e) => setTempValue(Number(e.target.value))}
              onKeyDown={handleKeyDown}
              onBlur={() => {
                updateProgress(tempValue);
                setIsEditing(false);
              }}
              className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-center bg-white dark:bg-gray-700"
              autoFocus
            />
            <span className="text-gray-500">/ {progressMaxValue}</span>
          </div>
        ) : (
          <div 
            className="text-center cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 px-3 py-1 rounded transition-colors"
            onClick={() => {
              setTempValue(progressValue);
              setIsEditing(true);
            }}
          >
            <span className="text-2xl font-bold text-gray-800 dark:text-gray-200">
              {progressValue}
            </span>
            <span className="text-gray-500 ml-1">/ {progressMaxValue}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity justify-center">
        <button
          onClick={() => updateProgress(progressValue - 1)}
          className="w-8 h-8 bg-red-500 text-white rounded hover:bg-red-600 transition-colors flex items-center justify-center text-sm font-bold"
        >
          −
        </button>
        <button
          onClick={() => updateProgress(0)}
          className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors text-xs"
        >
          Reset
        </button>
        <button
          onClick={() => updateProgress(progressValue + 1)}
          className="w-8 h-8 bg-green-500 text-white rounded hover:bg-green-600 transition-colors flex items-center justify-center text-sm font-bold"
        >
          +
        </button>
      </div>

      {widget.lastUpdated && (
        <div className="text-xs text-gray-400 text-center mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
          Updated: {new Date(widget.lastUpdated).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}

// Enhanced Image Widget with upload capabilities
export function ProductiveImageWidget({ widget }) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const { dispatch } = useDashboard();
  const fileInputRef = useRef(null);

  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
  };

  const handleImageError = () => {
    setImageLoading(false);
    setImageError(true);
  };

  const handleFileSelect = (file) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        dispatch({
          type: "UPDATE_WIDGET",
          payload: { 
            id: widget.id, 
            data: { 
              imageUrl: e.target.result,
              fileName: file.name,
              lastUpdated: new Date().toISOString()
            } 
          },
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const defaultImageUrl = "https://via.placeholder.com/400x300/3B82F6/FFFFFF?text=Click+to+Upload+Image";

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-4 h-full transition-colors duration-300 flex flex-col group">
      <input
        type="text"
        value={widget.title || ""}
        onChange={(e) =>
          dispatch({
            type: "UPDATE_WIDGET",
            payload: { id: widget.id, data: { title: e.target.value } },
          })
        }
        placeholder="Image Title"
        className="font-bold text-lg text-gray-800 dark:text-gray-200 bg-transparent border-none outline-none focus:ring-0 placeholder:text-gray-400 mb-3 w-full"
      />

      <div 
        className={`flex-1 relative overflow-hidden rounded-lg border-2 border-dashed transition-all cursor-pointer ${
          dragOver 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
      >
        {imageLoading && widget.imageUrl && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-700">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        )}

        <img
          src={widget.imageUrl || defaultImageUrl}
          alt={widget.altText || "Dashboard Image"}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            imageLoading ? 'opacity-0' : 'opacity-100'
          }`}
          onLoad={handleImageLoad}
          onError={handleImageError}
          style={{ display: imageError ? 'none' : 'block' }}
        />

        {(imageError || !widget.imageUrl) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
            <svg className="w-16 h-16 text-gray-400 mb-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
            </svg>
            <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
              {dragOver ? 'Drop image here' : 'Click to upload or drag & drop'}
            </div>
            <div className="text-xs text-gray-400">
              Supports JPG, PNG, GIF, WebP
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handleFileSelect(e.target.files[0])}
          className="hidden"
        />
      </div>

      {widget.fileName && (
        <div className="text-xs text-gray-500 mt-2 truncate">
          {widget.fileName}
        </div>
      )}
    </div>
  );
}
