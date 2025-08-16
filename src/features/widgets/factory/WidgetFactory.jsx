import React from 'react';
import { WIDGET_TYPES } from '../constants';
import {
  BarChartWidget,
  LineChartWidget,
  PieChartWidget,
  AreaChartWidget,
  TextWidget,
  HeadingWidget,
  ToggleWidget,
  SliderWidget,
  ImageWidget,
  GaugeWidget,
  CounterWidget,
  ProgressWidget,
  ButtonWidget
} from '../components';

// Calendar Widget (inline for now)
const CalendarWidget = ({ widget }) => {
  let events;
  try {
    events = widget.events ? JSON.parse(widget.events) : [];
  } catch (error) {
    console.error("Invalid calendar events JSON:", error);
    events = [];
  }

  const currentDate = new Date();
  const currentDay = currentDate.getDate();
  const currentMonth = currentDate.toLocaleString('default', { month: 'long' });
  const currentYear = currentDate.getFullYear();

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
      <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
        {widget.title || ""}
      </h3>
      <div className="text-xs text-gray-600 dark:text-gray-400 mb-2 text-center flex-shrink-0">
        {currentDay} {currentMonth} {currentYear}
      </div>
      <div className="flex-1 min-h-0 space-y-2 overflow-y-auto transparent-scrollbar">
        {events.length > 0 ? (
          events.map((event, index) => (
            <div
              key={index}
              className="p-2 rounded text-xs border-l-4"
              style={{ borderLeftColor: event.color || "#3B82F6" }}
            >
              <div className="font-medium text-gray-800 dark:text-gray-200 truncate" title={event.title}>
                {event.title}
              </div>
              <div className="text-gray-500 dark:text-gray-400">
                {new Date(event.date).toLocaleDateString()}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500 dark:text-gray-400 text-xs">
            No events scheduled
          </div>
        )}
      </div>
    </div>
  );
};

// Table Widget (inline for now)
const TableWidget = ({ widget }) => {
  let tableData;
  try {
    tableData = widget.tableData ? JSON.parse(widget.tableData) : null;
  } catch (error) {
    console.error("Invalid table data JSON:", error);
    tableData = null;
  }

  const defaultTableData = {
    headers: ["Name", "Age", "City", "Salary"],
    rows: [
      ["John Doe", "30", "New York", "$50,000"],
      ["Jane Smith", "25", "Los Angeles", "$45,000"],
      ["Bob Johnson", "35", "Chicago", "$60,000"],
      ["Alice Brown", "28", "Houston", "$55,000"],
    ],
  };

  const table = tableData || defaultTableData;

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
      <h3 className="font-bold text-lg mb-3 text-gray-800 dark:text-gray-200 flex-shrink-0">
        {widget.tableTitle || ""}
      </h3>
      <div className="flex-1 min-h-0 overflow-auto">
        <div className="overflow-x-auto h-full">
          <table className="min-w-full border-collapse border border-gray-300 dark:border-gray-600">
            <thead className="sticky top-0 z-10">
              <tr className="bg-gray-100 dark:bg-gray-700">
                {table.headers.map((header, index) => (
                  <th
                    key={index}
                    className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className={
                    rowIndex % 2 === 0
                      ? "bg-white dark:bg-gray-800"
                      : "bg-gray-50 dark:bg-gray-700"
                  }
                >
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 max-w-[200px] truncate"
                      title={cell}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Widget Factory
export const createWidget = (widget) => {
  switch (widget.type) {
    case WIDGET_TYPES.TEXT:
      return <TextWidget widget={widget} />;
    case WIDGET_TYPES.CHART:
      return <BarChartWidget widget={widget} />;
    case WIDGET_TYPES.LINE_CHART:
      return <LineChartWidget widget={widget} />;
    case WIDGET_TYPES.PIE_CHART:
      return <PieChartWidget widget={widget} />;
    case WIDGET_TYPES.AREA_CHART:
      return <AreaChartWidget widget={widget} />;
    case WIDGET_TYPES.GAUGE:
      return <GaugeWidget widget={widget} />;
    case WIDGET_TYPES.IMAGE:
      return <ImageWidget widget={widget} />;
    case WIDGET_TYPES.COUNTER:
      return <CounterWidget widget={widget} />;
    case WIDGET_TYPES.CALENDAR:
      return <CalendarWidget widget={widget} />;
    case WIDGET_TYPES.TABLE:
      return <TableWidget widget={widget} />;
    case WIDGET_TYPES.BUTTON:
      return <ButtonWidget widget={widget} />;
    case WIDGET_TYPES.HEADING:
      return <HeadingWidget widget={widget} />;
    case WIDGET_TYPES.PROGRESS:
      return <ProgressWidget widget={widget} />;
    case WIDGET_TYPES.TOGGLE:
      return <ToggleWidget widget={widget} />;
    case WIDGET_TYPES.SLIDER:
      return <SliderWidget widget={widget} />;
    default:
      return (
        <div className="bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-600 p-4 h-full flex items-center justify-center">
          <span className="text-red-600 dark:text-red-300">
            Unknown widget type: {widget.type}
          </span>
        </div>
      );
  }
};
