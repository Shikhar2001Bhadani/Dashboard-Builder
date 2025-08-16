import { useCallback } from 'react';
import { useDashboard } from '../../../context/DashboardContext';
import { createNewWidget, findNonOverlappingPosition } from '../../../shared/utils';
import { APP_CONFIG } from '../../../shared/constants';

/**
 * Custom hook for dashboard state management
 */
export const useDashboardState = () => {
  const { state, dispatch } = useDashboard();

  const addWidget = useCallback((type, position) => {
    if (state.widgets.length >= APP_CONFIG.MAX_WIDGETS) {
      console.warn('Maximum number of widgets reached');
      return;
    }

    const dimensions = getDefaultDimensions(type);
    const safePosition = findNonOverlappingPosition(
      state.widgets,
      position.x,
      position.y,
      dimensions.width,
      dimensions.height,
      APP_CONFIG.CANVAS_SIZE.WIDTH,
      APP_CONFIG.CANVAS_SIZE.HEIGHT
    );

    const widget = createNewWidget(type, safePosition, dimensions);
    
    dispatch({
      type: 'ADD_WIDGET',
      payload: widget
    });

    return widget;
  }, [state.widgets, dispatch]);

  const updateWidget = useCallback((id, updates) => {
    dispatch({
      type: 'UPDATE_WIDGET',
      payload: { id, data: updates }
    });
  }, [dispatch]);

  const deleteWidget = useCallback((id) => {
    dispatch({
      type: 'DELETE_WIDGET',
      payload: id
    });
  }, [dispatch]);

  const selectWidget = useCallback((id) => {
    dispatch({
      type: 'SELECT_WIDGET',
      payload: id
    });
  }, [dispatch]);

  const clearSelection = useCallback(() => {
    dispatch({
      type: 'SELECT_WIDGET',
      payload: null
    });
  }, [dispatch]);

  const clearCanvas = useCallback(() => {
    dispatch({
      type: 'CLEAR_WIDGETS'
    });
  }, [dispatch]);

  return {
    // State
    widgets: state.widgets,
    selectedWidgetId: state.selectedWidgetId,
    selectedWidget: state.widgets.find(w => w.id === state.selectedWidgetId),
    isLoading: state.isLoading,
    isSaving: state.isSaving,
    theme: state.theme,
    seasonalTheme: state.seasonalTheme,
    
    // Actions
    addWidget,
    updateWidget,
    deleteWidget,
    selectWidget,
    clearSelection,
    clearCanvas
  };
};
