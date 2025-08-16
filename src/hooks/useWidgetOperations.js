import { useCallback } from 'react';

export const useWidgetOperations = (state, dispatch, showNotification) => {
  // Function to check if two rectangles overlap
  const isOverlapping = useCallback((rect1, rect2) => {
    return !(
      rect1.x + rect1.width <= rect2.x ||
      rect2.x + rect2.width <= rect1.x ||
      rect1.y + rect1.height <= rect2.y ||
      rect2.y + rect2.height <= rect1.y
    );
  }, []);

  // Function to find a non-overlapping position for a new widget
  const findNonOverlappingPosition = useCallback((x, y, width, height) => {
    const newWidget = { x, y, width, height };
    let attempts = 0;
    let currentX = x;
    let currentY = y;
    const maxAttempts = 100;

    while (attempts < maxAttempts) {
      let hasOverlap = false;
      
      for (const widget of state.widgets) {
        if (isOverlapping(newWidget, widget)) {
          hasOverlap = true;
          break;
        }
      }

      if (!hasOverlap) {
        return { x: currentX, y: currentY };
      }

      // Try different positions
      attempts++;
      if (attempts % 10 === 0) {
        // Every 10 attempts, move to a new row
        currentX = 50;
        currentY += 50;
      } else {
        // Move horizontally
        currentX += 50;
      }

      newWidget.x = currentX;
      newWidget.y = currentY;
    }

    // If we can't find a non-overlapping position, return the original position
    return { x, y };
  }, [state.widgets, isOverlapping]);

  const updateWidget = useCallback((id, x, y, w, h) => {
    // Check for overlaps with other widgets
    const currentWidget = state.widgets.find(widget => widget.id === id);
    if (!currentWidget) return;

    const newWidget = { x, y, width: w, height: h };
    let hasOverlap = false;

    for (const widget of state.widgets) {
      if (widget.id !== id && isOverlapping(newWidget, widget)) {
        hasOverlap = true;
        break;
      }
    }

    if (hasOverlap) {
      showNotification("Widget moved to avoid overlap with existing widgets.", "warning", 2000);
      // Find a non-overlapping position
      const position = findNonOverlappingPosition(x, y, w, h);
      dispatch({
        type: "UPDATE_WIDGET",
        payload: { id, data: { x: position.x, y: position.y, width: w, height: h } },
      });
    } else {
      dispatch({
        type: "UPDATE_WIDGET",
        payload: { id, data: { x, y, width: w, height: h } },
      });
    }
  }, [state.widgets, dispatch, showNotification, isOverlapping, findNonOverlappingPosition]);

  const deleteWidget = useCallback((id) => {
    dispatch({ type: "DELETE_WIDGET", payload: id });
    dispatch({ type: "SET_SELECTED_WIDGET", payload: null });
  }, [dispatch]);

  const clearCanvas = useCallback(() => {
    if (window.confirm("Are you sure you want to clear the canvas? This action cannot be undone.")) {
      dispatch({ type: "CLEAR_CANVAS" });
    }
  }, [dispatch]);

  return {
    updateWidget,
    deleteWidget,
    clearCanvas,
    findNonOverlappingPosition,
    isOverlapping
  };
};
