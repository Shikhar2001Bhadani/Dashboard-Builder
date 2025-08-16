import React, { useCallback, useMemo, useRef, useState, useEffect } from "react";
import { useDashboard } from "../../context/DashboardContext";
import { useNotification } from "../../context/NotificationContext";
import { WidgetRenderer } from "../LazyComponents";
import { useWidgetCreation } from "../../hooks/useWidgetCreation";
import { useWidgetOperations } from "../../hooks/useWidgetOperations";
import { APP_CONFIG, Z_INDEX } from "../../shared/constants";
import { Rnd } from "react-rnd";
import { getCurrentThemeColors } from "../../utils/themeUtils.js";

export default React.memo(function Canvas() {
  const { state, dispatch } = useDashboard();
  const { showNotification } = useNotification();
  const themeColors = useMemo(() => getCurrentThemeColors(state.seasonalTheme, state.theme === "dark"), [state.seasonalTheme, state.theme]);
  const canvasRef = useRef(null);
  const [canvasBounds, setCanvasBounds] = useState({ width: 0, height: 0 });
  
  const { updateWidget, deleteWidget, clearCanvas, findNonOverlappingPosition } = useWidgetOperations(state, dispatch, showNotification);
  const { createWidget, getDefaultDimensions } = useWidgetCreation(dispatch, showNotification);

  // Update canvas bounds when component mounts and on resize
  useEffect(() => {
    const updateBounds = () => {
      if (canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        setCanvasBounds({
          width: rect.width - 32, // Account for padding
          height: rect.height - 32
        });
      }
    };

    updateBounds();
    window.addEventListener('resize', updateBounds);
    return () => window.removeEventListener('resize', updateBounds);
  }, []);


  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const canvasRect = e.currentTarget.getBoundingClientRect();
    const scrollLeft = e.currentTarget.scrollLeft;
    const scrollTop = e.currentTarget.scrollTop;
    
    // Calculate position relative to the scrollable canvas area
    const x = e.clientX - canvasRect.left + scrollLeft;
    const y = e.clientY - canvasRect.top + scrollTop;
    
    try {
      const data = JSON.parse(e.dataTransfer.getData("application/json"));
      const type = data.type;
      
      const { width: defaultWidth, height: defaultHeight } = getDefaultDimensions(type);
      
      // Find non-overlapping position
      const position = findNonOverlappingPosition(x, y, defaultWidth, defaultHeight);
      
      // Check if the position was adjusted due to overlap
      if (position.x !== x || position.y !== y) {
        showNotification("Widget moved to avoid overlap with existing widgets.", "warning", 2000);
      }
      
      const widget = createWidget(type, position, defaultWidth, defaultHeight);
      dispatch({
        type: "ADD_WIDGET",
        payload: widget
      });
      
    } catch (error) {
      console.error("Error handling drop:", error);
    }
  }, [dispatch, showNotification, getDefaultDimensions, findNonOverlappingPosition, createWidget]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Delete" && state.selectedWidgetId) {
        e.preventDefault();
        deleteWidget(state.selectedWidgetId);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [state.selectedWidgetId]);

  return (
    <div className="flex-1 relative flex flex-col h-full md:min-w-0">
      {/* Scrollable Canvas Area */}
      <div
        ref={canvasRef}
        data-canvas="true"
        className="flex-1 overflow-auto transition-colors duration-300 relative"
        style={{
          backgroundColor: themeColors?.border || (state.theme === "dark" ? "#374151" : "#F3F4F6")
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragEnter={(e) => e.preventDefault()}
        onDragLeave={(e) => e.preventDefault()}
      >
        {/* Drop zone overlay that covers the entire scrollable area */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{ minHeight: '100vh', minWidth: '100vw' }}
        />
        
        {/* Canvas content */}
        <div className="min-w-[2000px] min-h-[2000px] p-4 relative">
          {/* Placeholder removed as requested when there are no widgets */}
          
          {state.widgets.map((widget) => (
            <Rnd
              key={widget.id}
              size={{ width: widget.width, height: widget.height }}
              position={{ x: widget.x, y: widget.y }}
              bounds="parent"
              minWidth={50}
              minHeight={30}
              onClick={() =>
                dispatch({ type: "SET_SELECTED_WIDGET", payload: widget.id })
              }
              onDragStop={(e, d) =>
                updateWidget(widget.id, d.x, d.y, widget.width, widget.height)
              }
              onResizeStop={(e, dir, ref, delta, pos) =>
                updateWidget(
                  widget.id,
                  pos.x,
                  pos.y,
                  ref.offsetWidth,
                  ref.offsetHeight
                )
              }
              className={`${
                state.selectedWidgetId === widget.id
                  ? "ring-2 ring-blue-500 ring-opacity-50"
                  : ""
              }`}
            >
              <div className="relative w-full h-full">
                <WidgetRenderer widget={widget} />

                {/* Delete button for selected widget */}
                {state.selectedWidgetId === widget.id && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteWidget(widget.id);
                    }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors duration-200 shadow-lg z-10"
                    title="Delete widget"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                )}
              </div>
            </Rnd>
          ))}
        </div>
      </div>
    </div>
  );
});
