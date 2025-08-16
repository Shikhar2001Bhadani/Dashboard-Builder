import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

export const useWidgetCreation = (dispatch, showNotification) => {
  const createWidget = useCallback((type, position, defaultWidth, defaultHeight) => {
    const widgetId = uuidv4();
    
    const baseWidget = {
      id: widgetId,
      type,
      x: position.x,
      y: position.y,
      width: defaultWidth,
      height: defaultHeight
    };

    switch (type) {
      case "text":
        return {
          ...baseWidget,
          heading: "New Heading",
          content: "",
          data: {}
        };
      
      case "chart":
        return {
          ...baseWidget,
          chartTitle: "Sales Overview",
          chartData: JSON.stringify({
            labels: ["Jan", "Feb", "Mar", "Apr"],
            datasets: [{ label: "Sales", data: [10, 20, 15, 25] }]
          })
        };
      
      case "lineChart":
        return {
          ...baseWidget,
          chartTitle: "Trend Line",
          chartData: JSON.stringify({
            labels: ["Q1", "Q2", "Q3", "Q4"],
            datasets: [{ label: "Visitors", data: [100, 150, 130, 180] }]
          })
        };
      
      case "pieChart":
        return {
          ...baseWidget,
          chartTitle: "Market Share",
          chartData: JSON.stringify({
            labels: ["A", "B", "C"],
            datasets: [{
              data: [40, 35, 25],
              backgroundColor: [
                "rgba(255, 99, 132, 0.8)",
                "rgba(54, 162, 235, 0.8)",
                "rgba(255, 206, 86, 0.8)"
              ],
              borderColor: [
                "rgba(255, 99, 132, 1)",
                "rgba(54, 162, 235, 1)",
                "rgba(255, 206, 86, 1)"
              ],
              borderWidth: 1
            }]
          })
        };
      
      case "areaChart":
        return {
          ...baseWidget,
          chartTitle: "Area Chart",
          chartData: JSON.stringify([
            { name: "Jan", value: 100 },
            { name: "Feb", value: 200 },
            { name: "Mar", value: 150 },
            { name: "Apr", value: 250 }
          ])
        };
      
      case "table":
        return {
          ...baseWidget,
          columns: ["Name", "Email", "Role"],
          rows: [
            ["John Doe", "john@example.com", "Admin"],
            ["Jane Smith", "jane@example.com", "User"],
            ["Mike Johnson", "mike@example.com", "Editor"]
          ]
        };
      
      case "counter":
        return {
          ...baseWidget,
          count: 1234,
          label: "Total Users"
        };
      
      case "gauge":
        return {
          ...baseWidget,
          value: 65,
          max: 100
        };
      
      case "progress":
        return {
          ...baseWidget,
          value: 45,
          label: "Project Completion"
        };
      
      case "image":
        return {
          ...baseWidget,
          src: "https://via.placeholder.com/300x200?text=Image",
          alt: "Placeholder Image"
        };
      
      case "video":
        return {
          ...baseWidget,
          src: "https://www.youtube.com/embed/dQw4w9WgXcQ"
        };
      
      case "iframe":
        return {
          ...baseWidget,
          src: "https://example.com"
        };
      
      case "calendar":
        return {
          ...baseWidget,
          month: "January",
          year: 2025
        };
      
      case "clock":
        return {
          ...baseWidget,
          timezone: "UTC"
        };
      
      case "button":
        return {
          ...baseWidget,
          label: "Click Me",
          action: "none"
        };
      
      case "toggle":
        return {
          ...baseWidget,
          label: "Enable Feature",
          value: false
        };
      
      case "slider":
        return {
          ...baseWidget,
          min: 0,
          max: 100,
          value: 50
        };
      
      case "divider":
      case "spacer":
        return baseWidget;
      
      default:
        return {
          ...baseWidget,
          title: "",
          slider: { width: 250, height: 100 },
          divider: { width: 400, height: 20 },
          spacer: { width: 100, height: 50 }
        };
    }
  }, []);

  const getDefaultDimensions = useCallback((type) => {
    const dimensions = {
      text: { width: 300, height: 150 },
      heading: { width: 400, height: 80 },
      chart: { width: 400, height: 300 },
      lineChart: { width: 400, height: 300 },
      areaChart: { width: 400, height: 300 },
      pieChart: { width: 350, height: 300 },
      table: { width: 500, height: 300 },
      counter: { width: 200, height: 150 },
      gauge: { width: 200, height: 200 },
      progress: { width: 300, height: 100 },
      image: { width: 300, height: 200 },
      video: { width: 400, height: 250 },
      iframe: { width: 400, height: 250 },
      calendar: { width: 300, height: 250 },
      clock: { width: 200, height: 100 },
      button: { width: 200, height: 100 },
      toggle: { width: 150, height: 80 },
      slider: { width: 250, height: 100 },
      divider: { width: 400, height: 20 },
      spacer: { width: 100, height: 50 }
    };
    
    return dimensions[type] || { width: 300, height: 200 };
  }, []);

  return { createWidget, getDefaultDimensions };
};
