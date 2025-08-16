/**
 * Chart utility functions for data processing and configuration
 */

/**
 * Generate default chart colors
 */
export const getDefaultChartColors = (count = 6) => {
  const colors = [
    "#3B82F6", // Blue
    "#10B981", // Green
    "#EAB308", // Yellow
    "#EF4444", // Red
    "#8B5CF6", // Purple
    "#F97316", // Orange
    "#06B6D4", // Cyan
    "#84CC16", // Lime
    "#EC4899", // Pink
    "#6B7280"  // Gray
  ];
  
  return colors.slice(0, count);
};

/**
 * Generate background colors with opacity
 */
export const getChartBackgroundColors = (colors, opacity = 0.5) => {
  return colors.map(color => {
    if (color.startsWith('#')) {
      const hex = color.slice(1);
      const r = parseInt(hex.substr(0, 2), 16);
      const g = parseInt(hex.substr(2, 2), 16);
      const b = parseInt(hex.substr(4, 2), 16);
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    }
    return color;
  });
};

/**
 * Default chart options for Chart.js
 */
export const getDefaultChartOptions = (title = "", type = "bar") => {
  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: !!title,
        text: title,
      },
    },
  };

  // Type-specific options
  switch (type) {
    case "line":
      return {
        ...baseOptions,
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      };
    
    case "pie":
    case "doughnut":
      return {
        ...baseOptions,
        plugins: {
          ...baseOptions.plugins,
          legend: {
            position: "right",
          },
        },
      };
    
    default:
      return {
        ...baseOptions,
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      };
  }
};

/**
 * Process data for Chart.js format
 */
export const processChartData = (rawData, type = "bar") => {
  if (!rawData || !rawData.labels || !rawData.datasets) {
    return getDefaultChartData(type);
  }

  const colors = getDefaultChartColors(rawData.labels.length);
  const backgroundColors = getChartBackgroundColors(colors);

  return {
    labels: rawData.labels,
    datasets: rawData.datasets.map((dataset, index) => ({
      ...dataset,
      backgroundColor: dataset.backgroundColor || backgroundColors,
      borderColor: dataset.borderColor || colors,
      borderWidth: dataset.borderWidth || 1,
      ...(type === "line" && {
        tension: dataset.tension || 0.1,
        fill: dataset.fill !== undefined ? dataset.fill : false,
      }),
    })),
  };
};

/**
 * Get default chart data based on type
 */
export const getDefaultChartData = (type) => {
  const colors = getDefaultChartColors(3);
  const backgroundColors = getChartBackgroundColors(colors);

  const baseData = {
    labels: ["Category A", "Category B", "Category C"],
    datasets: [
      {
        label: "Sample Data",
        data: [10, 20, 30],
        backgroundColor: backgroundColors,
        borderColor: colors,
        borderWidth: 1,
      },
    ],
  };

  if (type === "line") {
    baseData.datasets[0].tension = 0.1;
    baseData.datasets[0].fill = false;
  }

  return baseData;
};

/**
 * Validate chart data structure
 */
export const validateChartData = (data) => {
  if (!data || typeof data !== 'object') {
    return { isValid: false, error: 'Data must be an object' };
  }

  if (!Array.isArray(data.labels)) {
    return { isValid: false, error: 'Labels must be an array' };
  }

  if (!Array.isArray(data.datasets)) {
    return { isValid: false, error: 'Datasets must be an array' };
  }

  if (data.datasets.length === 0) {
    return { isValid: false, error: 'At least one dataset is required' };
  }

  for (let i = 0; i < data.datasets.length; i++) {
    const dataset = data.datasets[i];
    if (!Array.isArray(dataset.data)) {
      return { isValid: false, error: `Dataset ${i} data must be an array` };
    }
    
    if (dataset.data.length !== data.labels.length) {
      return { isValid: false, error: `Dataset ${i} data length must match labels length` };
    }
  }

  return { isValid: true };
};
