import React from 'react';
import { createWidget } from '../../widgets';
import WidgetErrorBoundary from '../../../components/WidgetErrorBoundary';

export default React.memo(function ModularWidgetRenderer({ widget }) {
  return (
    <WidgetErrorBoundary>
      {createWidget(widget)}
    </WidgetErrorBoundary>
  );
});
