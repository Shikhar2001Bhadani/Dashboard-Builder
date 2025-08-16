import { Bar, Line, Pie } from "react-chartjs-2";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import React, { useState, useEffect } from "react";
import { useDashboard } from "../../context/DashboardContext";
import { fetchCompanyDataset } from "../../services/sampleDataService";
import WidgetErrorBoundary from "../WidgetErrorBoundary";
import LoadingSpinner from "../LoadingSpinner";
import { ChartSkeleton } from "../SkeletonLoader";
import { TableWidget, CounterWidget, GaugeWidget } from "../widgets/DataDrivenWidgets";


ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

// Fetch helpers for charts
async function fetchDummyProducts() {
  const res = await fetch("https://dummyjson.com/products?limit=100");
  if (!res.ok) throw new Error("Failed to fetch data");
  const data = await res.json();
  return Array.isArray(data.products) ? data.products : [];
}

function SpinnerOverlay() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-black/30 rounded">
      <LoadingSpinner size="md" text="" />
    </div>
  );
}

function BarChartWidget({ widget }) {
  const { dispatch } = useDashboard();
  const [loading, setLoading] = useState(false);
  const { state } = useDashboard();

  const fetchData = async () => {
    try {
      setLoading(true);
      const ds = await fetchCompanyDataset(state.selectedCompany || "Amazon");
      const newData = { labels: ds.topPriceLabels, datasets: [{ label: "Price", data: ds.topPrices }] };
      dispatch({ type: "UPDATE_WIDGET", payload: { id: widget.id, data: { chartData: JSON.stringify(newData), chartTitle: widget.chartTitle || "Top by Price" } } });
    } catch (error) {
      console.error("Error fetching chart data:", error);
      dispatch({ 
        type: "UPDATE_WIDGET", 
        payload: { 
          id: widget.id, 
          data: { 
            error: "Failed to load data. Please try again.",
            lastError: error.message 
          } 
        } 
      });
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.selectedCompany]);

  const handleClick = fetchData;

  // Parse and validate chart data
  let chartData;
  try { 
    chartData = widget.chartData ? JSON.parse(widget.chartData) : null; 
  } catch (error) { 
    console.error("Invalid chart data JSON:", error);
    chartData = null; 
  }
  
  const defaultData = {
    labels: ["Sample A", "Sample B", "Sample C"],
    datasets: [{ label: "Sample Data", data: [10, 20, 30] }]
  };
  
  let baseData = chartData || defaultData;
  
  // Validate data structure
  if (!baseData.labels || !Array.isArray(baseData.labels) || 
      !baseData.datasets || !Array.isArray(baseData.datasets)) {
    console.warn("Invalid chart data structure, using defaults");
    baseData = defaultData;
  }
  
  const data = {
    labels: baseData.labels,
    datasets: baseData.datasets.map((dataset, index) => ({
      ...dataset,
      backgroundColor: dataset.backgroundColor || [
        "rgba(59,130,246,0.6)", 
        "rgba(16,185,129,0.6)", 
        "rgba(234,179,8,0.6)",
        "rgba(239,68,68,0.6)",
        "rgba(139,92,246,0.6)"
      ].slice(0, dataset.data?.length || 3),
      borderColor: dataset.borderColor || [
        "#3B82F6", 
        "#10B981", 
        "#EAB308",
        "#EF4444",
        "#8B5CF6"
      ].slice(0, dataset.data?.length || 3),
      borderWidth: dataset.borderWidth || 2,
      borderRadius: dataset.borderRadius || 4,
      data: dataset.data || []
    }))
  };
  const options = {
    responsive: true,
    plugins: { 
      legend: { 
        position: "top",
        labels: {
          usePointStyle: true,
          padding: 15
        }
      }, 
      title: { 
        display: !!widget.chartTitle, 
        text: widget.chartTitle || "",
        font: { size: 16, weight: 'bold' },
        padding: 20
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: '#3B82F6',
        borderWidth: 1
      }
    },
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  // Show error state if there's an error
  if (widget.error) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-red-300 dark:border-red-600 p-4 w-full h-full flex flex-col items-center justify-center transition-colors duration-300">
        <div className="text-red-500 text-center mb-2">
          <svg className="w-8 h-8 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-sm font-medium">{widget.error}</p>
        </div>
        <button 
          onClick={handleClick}
          className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-2 w-full h-full flex items-center justify-center transition-colors duration-300 relative group" onClick={handleClick} title="Click to refresh data">
      {loading && <SpinnerOverlay />}
      <div style={{ width: "100%", height: "100%" }}>
        <Bar data={data} options={options} />
      </div>
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="p-1 bg-gray-100 dark:bg-gray-700 rounded hover:bg-gray-200 dark:hover:bg-gray-600">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function LineChartWidget({ widget }) {
  const { dispatch } = useDashboard();
  const [loading, setLoading] = useState(false);
  const { state } = useDashboard();

  const fetchData = async () => {
    try {
      setLoading(true);
      const ds = await fetchCompanyDataset(state.selectedCompany || "Amazon");
      const lineData = { labels: ds.avgRatingLabels, datasets: [{ label: "Avg Rating", data: ds.avgRatingValues, borderColor: "#10B981", backgroundColor: "rgba(16, 185, 129, 0.1)", tension: 0.4, fill: true }] };
      dispatch({ type: "UPDATE_WIDGET", payload: { id: widget.id, data: { chartData: JSON.stringify(lineData), chartTitle: widget.chartTitle || "Average Rating", lastUpdated: new Date().toISOString() } } });
    } catch (error) {
      console.error("Error fetching chart data:", error);
      dispatch({ 
        type: "UPDATE_WIDGET", 
        payload: { 
          id: widget.id, 
          data: { 
            error: "Failed to load data. Please try again.",
            lastError: error.message 
          } 
        } 
      });
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (!widget.chartData) {
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.selectedCompany]);

  const handleClick = fetchData;

  // Parse existing data or use default
  let lineChartData; try { lineChartData = widget.chartData ? JSON.parse(widget.chartData) : null; } catch { lineChartData = null; }
  const defaultLineData = { labels: ["Jan", "Feb", "Mar"], datasets: [{ label: "Sample", data: [10, 20, 30], borderColor: "#10B981", backgroundColor: "rgba(16, 185, 129, 0.1)" }] };
  const lineData = lineChartData || defaultLineData;
  if (!lineData.labels || !Array.isArray(lineData.labels) || !lineData.datasets || !Array.isArray(lineData.datasets)) {
    lineData.labels = defaultLineData.labels;
    lineData.datasets = defaultLineData.datasets;
  }
  lineData.datasets = lineData.datasets.map((dataset, index) => ({
    ...dataset,
    backgroundColor: dataset.backgroundColor || "rgba(16, 185, 129, 0.1)",
    borderColor: dataset.borderColor || "#10B981",
    tension: dataset.tension || 0.4,
    fill: dataset.fill !== undefined ? dataset.fill : true,
    pointBackgroundColor: dataset.borderColor || "#10B981",
    pointBorderColor: "#fff",
    pointBorderWidth: 2,
    pointRadius: 4,
    pointHoverRadius: 6,
    data: dataset.data || []
  }));

  const lineOptions = {
    responsive: true,
    plugins: { 
      legend: { 
        position: "top",
        labels: {
          usePointStyle: true,
          padding: 15
        }
      }, 
      title: { 
        display: !!widget.chartTitle, 
        text: widget.chartTitle || "",
        font: { size: 16, weight: 'bold' },
        padding: 20
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: '#10B981',
        borderWidth: 1,
        cornerRadius: 8
      }
    },
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    },
    interaction: {
      intersect: false,
      mode: 'index'
    }
  };

  // Show error state if there's an error
  if (widget.error) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-red-300 dark:border-red-600 p-4 w-full h-full flex flex-col items-center justify-center transition-colors duration-300">
        <div className="text-red-500 text-center mb-2">
          <svg className="w-8 h-8 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-sm font-medium">{widget.error}</p>
        </div>
        <button 
          onClick={handleClick}
          className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-2 w-full h-full flex items-center justify-center transition-colors duration-300 relative group" onClick={handleClick} title="Click to refresh data">
      {loading && <SpinnerOverlay />}
      <div style={{ width: "100%", height: "100%" }}>
        <Line data={lineData} options={lineOptions} />
      </div>
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="p-1 bg-gray-100 dark:bg-gray-700 rounded hover:bg-gray-200 dark:hover:bg-gray-600">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      {widget.lastUpdated && (
        <div className="absolute bottom-1 left-1 text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
          Updated: {new Date(widget.lastUpdated).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}

function PieChartWidget({ widget }) {
  const { dispatch } = useDashboard();
  const [loading, setLoading] = useState(false);
  const { state } = useDashboard();

  const fetchData = async () => {
    try {
      setLoading(true);
      const ds = await fetchCompanyDataset(state.selectedCompany || "Amazon");
      const pieData = { labels: ds.categoryLabels, datasets: [{ data: ds.categoryCounts, backgroundColor: ["rgba(59,130,246,0.8)", "rgba(16,185,129,0.8)", "rgba(234,179,8,0.8)", "rgba(239,68,68,0.8)", "rgba(139,92,246,0.8)"] }] };
      dispatch({ type: "UPDATE_WIDGET", payload: { id: widget.id, data: { chartData: JSON.stringify(pieData), chartTitle: widget.chartTitle || "Category Distribution", lastUpdated: new Date().toISOString() } } });
    } catch (error) {
      console.error("Error fetching chart data:", error);
      dispatch({ 
        type: "UPDATE_WIDGET", 
        payload: { 
          id: widget.id, 
          data: { 
            error: "Failed to load data. Please try again.",
            lastError: error.message 
          } 
        } 
      });
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (!widget.chartData) {
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.selectedCompany]);

  const handleClick = fetchData;

  // Parse existing data or use default
  let pieChartData; try { pieChartData = widget.chartData ? JSON.parse(widget.chartData) : null; } catch { pieChartData = null; }
  const defaultPieData = { labels: ["A", "B", "C"], datasets: [{ data: [30, 40, 30], backgroundColor: ["rgba(59,130,246,0.8)", "rgba(16,185,129,0.8)", "rgba(234,179,8,0.8)"] }] };
  const pieData = pieChartData || defaultPieData;
  if (!pieData.labels || !Array.isArray(pieData.labels) || !pieData.datasets || !Array.isArray(pieData.datasets)) {
    pieData.labels = defaultPieData.labels;
    pieData.datasets = defaultPieData.datasets;
  }
  pieData.datasets = pieData.datasets.map((dataset, index) => ({
    ...dataset,
    backgroundColor: dataset.backgroundColor || ["rgba(59,130,246,0.8)", "rgba(16,185,129,0.8)", "rgba(234,179,8,0.8)", "rgba(239,68,68,0.8)", "rgba(139,92,246,0.8)"],
    borderColor: dataset.borderColor || ["#3B82F6", "#10B981", "#EAB308", "#EF4444", "#8B5CF6"],
    borderWidth: dataset.borderWidth || 2,
    hoverBorderWidth: 3,
    hoverOffset: 4,
    data: dataset.data || []
  }));

  const pieOptions = {
    responsive: true,
    plugins: { 
      legend: { 
        position: "top",
        labels: {
          usePointStyle: true,
          padding: 15,
          generateLabels: (chart) => {
            const data = chart.data;
            if (data.labels.length && data.datasets.length) {
              return data.labels.map((label, i) => {
                const dataset = data.datasets[0];
                const backgroundColor = Array.isArray(dataset.backgroundColor) 
                  ? dataset.backgroundColor[i] 
                  : dataset.backgroundColor;
                return {
                  text: label,
                  fillStyle: backgroundColor,
                  strokeStyle: backgroundColor,
                  lineWidth: 0,
                  pointStyle: 'circle',
                  hidden: false,
                  index: i
                };
              });
            }
            return [];
          }
        }
      }, 
      title: { 
        display: !!widget.chartTitle, 
        text: widget.chartTitle || "",
        font: { size: 16, weight: 'bold' },
        padding: 20
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: '#3B82F6',
        borderWidth: 1,
        cornerRadius: 8,
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    },
    maintainAspectRatio: false,
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1000
    }
  };

  // Show error state if there's an error
  if (widget.error) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-red-300 dark:border-red-600 p-4 w-full h-full flex flex-col items-center justify-center transition-colors duration-300">
        <div className="text-red-500 text-center mb-2">
          <svg className="w-8 h-8 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-sm font-medium">{widget.error}</p>
        </div>
        <button 
          onClick={handleClick}
          className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-2 w-full h-full flex items-center justify-center transition-colors duration-300 relative group" onClick={handleClick} title="Click to refresh data">
      {loading && <SpinnerOverlay />}
      <div style={{ width: "100%", height: "100%" }}>
        <Pie data={pieData} options={pieOptions} />
      </div>
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="p-1 bg-gray-100 dark:bg-gray-700 rounded hover:bg-gray-200 dark:hover:bg-gray-600">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      {widget.lastUpdated && (
        <div className="absolute bottom-1 left-1 text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
          Updated: {new Date(widget.lastUpdated).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}

function AreaRechartsWidget({ widget }) {
  // ... (rest of the code remains the same)
  const { dispatch } = useDashboard();
  const [loading, setLoading] = useState(false);
  const { state } = useDashboard();

  const fetchData = async () => {
    try {
      setLoading(true);
      const ds = await fetchCompanyDataset(state.selectedCompany || "Amazon");
      const areaChartData = ds.categoryPriceLabels.map((name, i) => ({ name, value: ds.categoryPriceSums[i] }));
      dispatch({ type: "UPDATE_WIDGET", payload: { id: widget.id, data: { chartData: JSON.stringify(areaChartData), title: widget.title || "Category Price Sum" } } });
    } catch (error) {
      console.error("Error fetching chart data:", error);
      dispatch({ 
        type: "UPDATE_WIDGET", 
        payload: { 
          id: widget.id, 
          data: { 
            error: "Failed to load data. Please try again.",
            lastError: error.message 
          } 
        } 
      });
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.selectedCompany]);

  const handleClick = fetchData;

  // Parse existing data to recharts format (existing code handles both array or labels/datasets)
  let areaChartData; try { areaChartData = widget.chartData ? JSON.parse(widget.chartData) : null; } catch { areaChartData = null; }
  const defaultAreaData = [ { name: "Jan", value: 100 }, { name: "Feb", value: 200 }, { name: "Mar", value: 150 } ];
  let areaData;
  if (Array.isArray(areaChartData)) {
    areaData = areaChartData;
  } else if (areaChartData && Array.isArray(areaChartData.labels) && Array.isArray(areaChartData.datasets)) {
    const dataset0 = areaChartData.datasets[0] || { data: [] };
    areaData = areaChartData.labels.map((label, idx) => ({ name: label, value: dataset0.data?.[idx] ?? 0 }));
  } else {
    areaData = defaultAreaData;
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 relative" onClick={handleClick} title="Click to fetch data">
      {loading && <SpinnerOverlay />}
      <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200">
        {widget.title || ""}
      </h3>
      <div style={{ width: "100%", height: "calc(100% - 40px)" }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={areaData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <RechartsTooltip />
            <Area type="monotone" dataKey="value" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// Separate component for image widget to handle state properly
function ImageWidget({ widget }) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  
  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
  };
  
  const handleImageError = () => {
    setImageLoading(false);
    setImageError(true);
  };

  const defaultImageUrl = import.meta.env.VITE_DEFAULT_IMAGE_URL || "https://via.placeholder.com/300x200/3B82F6/FFFFFF?text=Image+Widget";
  
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
      <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0">
        {widget.title || ""}
      </h3>
      <div className="flex-1 relative overflow-hidden rounded">
        {imageLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded">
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
        {imageError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 bg-gray-50 dark:bg-gray-700">
            <div className="text-4xl mb-2">🖼️</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {widget.altText || "Image not available"}
            </div>
            <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Check the image URL in properties
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Separate component for text widget to handle inline editing
function TextWidget({ widget }) {
  const [isEditing, setIsEditing] = useState(false);
  const [localContent, setLocalContent] = useState(widget.content || "");
  const { dispatch } = useDashboard();

  // Sync local content with widget content when it changes (e.g., after refresh)
  useEffect(() => {
    setLocalContent(widget.content || "");
  }, [widget.content]);

  const handleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    // Update the widget content (allow empty strings)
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
    // Allow Ctrl+A to select all text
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

// Separate component for heading widget to handle inline editing
function HeadingWidget({ widget }) {
  const [isEditing, setIsEditing] = useState(false);
  const [localHeading, setLocalHeading] = useState(widget.heading || "");
  const { dispatch } = useDashboard();

  // Sync local heading with widget heading when it changes
  useEffect(() => {
    setLocalHeading(widget.heading || "");
  }, [widget.heading]);

  const handleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    // Update the widget heading (allow empty strings)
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
    // Allow Ctrl+A to select all text
    if (e.key === "a" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      e.target.select();
    }
  };

  const getHeadingClass = (size) => {
    switch (size) {
      case "h1":
        return "text-3xl font-bold";
      case "h2":
        return "text-2xl font-bold";
      case "h3":
        return "text-xl font-bold";
      case "h4":
        return "text-lg font-bold";
      case "h5":
        return "text-base font-bold";
      case "h6":
        return "text-sm font-bold";
      default:
        return "text-xl font-bold";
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

// Separate component for toggle widget to maintain state
function ToggleWidget({ widget }) {
  const [toggleValue, setToggleValue] = useState(widget.value || false);
  const { dispatch } = useDashboard();
  
  // Sync with widget value when it changes
  useEffect(() => {
    setToggleValue(widget.value || false);
  }, [widget.value]);

  const handleToggle = () => {
    const newValue = !toggleValue;
    setToggleValue(newValue);
    // Update the widget value
    dispatch({
      type: "UPDATE_WIDGET",
      payload: { id: widget.id, data: { value: newValue } },
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full flex flex-col items-center justify-center transition-colors duration-300">
      <h3 className="font-bold text-lg mb-6 text-gray-800 dark:text-gray-200 text-center">
        {widget.title || ""}
      </h3>
      <div className="flex flex-col items-center space-y-4">
        <button
          onClick={handleToggle}
          className={`relative inline-flex h-12 w-20 items-center rounded-full transition-all duration-300 ease-in-out shadow-lg ${
            toggleValue 
              ? 'bg-gradient-to-r from-blue-500 to-blue-600 shadow-blue-500/50' 
              : 'bg-gradient-to-r from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700'
          }`}
        >
          <span
            className={`inline-block h-10 w-10 transform rounded-full bg-white shadow-md transition-all duration-300 ease-in-out ${
              toggleValue ? 'translate-x-8' : 'translate-x-1'
            }`}
          ></span>
        </button>
        <div className={`text-lg font-semibold transition-colors duration-300 ${
          toggleValue 
            ? 'text-blue-600 dark:text-blue-400' 
            : 'text-gray-500 dark:text-gray-400'
        }`}>
          {toggleValue ? "ON" : "OFF"}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
          Click to toggle
        </div>
      </div>
    </div>
  );
}

// Separate component for slider widget to maintain state
function SliderWidget({ widget }) {
  const [sliderValue, setSliderValue] = useState(widget.value !== null && widget.value !== undefined ? widget.value : 50);
  const { dispatch } = useDashboard();
  
  // Sync with widget value when it changes, but only if the widget value is not null/undefined
  useEffect(() => {
    if (widget.value !== null && widget.value !== undefined) {
      setSliderValue(widget.value);
    }
  }, [widget.value]);

  const handleSliderChange = (e) => {
    const newValue = parseInt(e.target.value);
    setSliderValue(newValue);
    // Update the widget value
    dispatch({
      type: "UPDATE_WIDGET",
      payload: { id: widget.id, data: { value: newValue } },
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full flex flex-col justify-center transition-colors duration-300">
      <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200 text-center">
        {widget.title || ""}
      </h3>
      <div className="px-4">
        <input
          type="range"
          min={widget.min || 0}
          max={widget.max || 100}
          value={sliderValue}
          onChange={handleSliderChange}
          className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
        />
        <div className="text-center mt-2 text-sm text-gray-600 dark:text-gray-400">
          Value: {sliderValue}
        </div>
      </div>
    </div>
  );
}


export default React.memo(function WidgetRenderer({ widget }) {
  return (
    <WidgetErrorBoundary>
      <WidgetContent widget={widget} />
    </WidgetErrorBoundary>
  );
});

function WidgetContent({ widget }) {
  switch (widget.type) {
    case "text":
      return <TextWidget widget={widget} />;
    case "chart":
      return <BarChartWidget widget={widget} />;
    case "lineChart":
      return <LineChartWidget widget={widget} />;
    case "pieChart":
      return <PieChartWidget widget={widget} />;
    case "areaChart":
      return <AreaRechartsWidget widget={widget} />;
    case "gauge":
      // Ensure value doesn't exceed maxValue and handle edge cases
      const gaugeValue = Math.min(Math.max(widget.value || 0, 0), widget.maxValue || 100);
      const gaugeMaxValue = Math.max(widget.maxValue || 100, 1); // Ensure maxValue is at least 1
      const gaugePercentage = Math.min((gaugeValue / gaugeMaxValue) * 100, 100);
      // Calculate stroke dasharray - when 100%, the circle should be completely filled
      const strokeLength = (gaugePercentage / 100) * 251.2; // 251.2 is the circumference of the circle (2 * π * 40)
      const strokeDasharray = `${strokeLength}, 251.2`;
      
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full flex flex-col items-center justify-center transition-colors duration-300">
          <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200 text-center">
            {widget.title || ""}
          </h3>
          <div className="relative w-24 h-24">
            <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#e5e7eb"
                strokeWidth="8"
                fill="none"
              />
              {/* Progress circle */}
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke={widget.color || "#3B82F6"}
                strokeWidth="8"
                fill="none"
                strokeDasharray={strokeDasharray}
                strokeLinecap="round"
                style={{
                  transition: "stroke-dasharray 0.5s ease-in-out",
                }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-bold text-gray-800 dark:text-gray-200">
                {Math.round(gaugePercentage)}%
              </span>
            </div>
          </div>
          <div className="mt-2 text-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {gaugeValue} / {gaugeMaxValue}
            </span>
          </div>
        </div>
      );
    case "image":
      return <ImageWidget widget={widget} />;
    case "counter":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full flex flex-col items-center justify-center transition-colors duration-300">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 text-center">
            {widget.title || ""}
          </h3>
          <div className="text-center">
            <div className="text-3xl font-bold" style={{ color: widget.color || "#10B981" }}>
              {widget.prefix || ""}{widget.value?.toLocaleString() || "0"}{widget.suffix || ""}
            </div>
          </div>
        </div>
      );

    case "calendar":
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
    case "table":
      // Parse table data from widget or use default
      let tableData;
      try {
        tableData = widget.tableData ? JSON.parse(widget.tableData) : null;
      } catch (error) {
        console.error("Invalid table data JSON:", error);
        tableData = null;
      }

      // Default table data if none provided or invalid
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
    case "button":
      return (
        <div className="w-full h-full flex items-center justify-center p-4">
          <button 
            className="text-white px-6 py-3 rounded-lg transition-all duration-200 font-medium shadow-md hover:shadow-lg active:scale-95 active:shadow-sm transform"
            style={{ 
              backgroundColor: widget.buttonColor || "#3B82F6",
              filter: widget.buttonColor ? `brightness(1.1)` : undefined
            }}
            onMouseEnter={(e) => {
              if (widget.buttonColor) {
                e.target.style.filter = 'brightness(0.9)';
              }
            }}
            onMouseLeave={(e) => {
              if (widget.buttonColor) {
                e.target.style.filter = 'brightness(1.1)';
              }
            }}
            onClick={(e) => {
              // Add click animation
              e.target.style.transform = 'scale(0.95)';
              setTimeout(() => {
                e.target.style.transform = 'scale(1)';
              }, 150);
            }}
          >
            {widget.content || ""}
          </button>
        </div>
      );
    case "heading":
      return <HeadingWidget widget={widget} />;
    case "progress":
      // Ensure value doesn't exceed maxValue and handle edge cases
      const progressValue = Math.min(Math.max(widget.value || 0, 0), widget.maxValue || 100);
      const progressMaxValue = Math.max(widget.maxValue || 100, 1); // Ensure maxValue is at least 1
      const progressPercentage = Math.min((progressValue / progressMaxValue) * 100, 100);
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full flex flex-col justify-center transition-colors duration-300">
          <h3 className="font-bold text-lg mb-3 text-gray-800 dark:text-gray-200 text-center">
            {widget.title || ""}
          </h3>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-2">
            <div
              className="h-4 rounded-full transition-all duration-300"
              style={{
                width: `${progressPercentage}%`,
                backgroundColor: widget.color || "#10B981",
              }}
            ></div>
          </div>
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            {progressValue} / {progressMaxValue} ({Math.round(progressPercentage)}%)
          </div>
        </div>
      );
    case "video":
      const cleanVideoUrl = (url) => {
        if (!url) return "";
        
        // Handle YouTube URLs
        if (url.includes('youtube.com/watch?v=')) {
          const videoId = url.split('v=')[1]?.split('&')[0];
          return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
        }
        
        // Handle YouTube short URLs
        if (url.includes('youtu.be/')) {
          const videoId = url.split('youtu.be/')[1]?.split('?')[0];
          return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
        }
        
        // Handle Vimeo URLs
        if (url.includes('vimeo.com/')) {
          const videoId = url.split('vimeo.com/')[1]?.split('/')[0];
          return videoId ? `https://player.vimeo.com/video/${videoId}` : url;
        }
        
        return url;
      };

      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0">
            {widget.title || ""}
          </h3>
          <div className="flex-1 relative overflow-hidden rounded min-h-0">
            <iframe
              src={cleanVideoUrl(widget.videoUrl || import.meta.env.VITE_DEFAULT_VIDEO_URL || "https://www.youtube.com/embed/dQw4w9WgXcQ")}
              title="Video Player"
              className="w-full h-full rounded"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              onError={(e) => {
                console.error('Video iframe error:', e);
              }}
            ></iframe>
          </div>
        </div>
      );
    case "iframe":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0">
            {widget.title || ""}
          </h3>
          <div className="flex-1 relative overflow-hidden rounded min-h-0">
            <iframe
              src={widget.iframeUrl || import.meta.env.VITE_DEFAULT_IFRAME_URL || "https://www.google.com"}
              title="Embedded Content"
              className="w-full h-full rounded"
              frameBorder="0"
            ></iframe>
          </div>
        </div>
      );
    case "clock":
      const [currentTime, setCurrentTime] = useState(new Date());
      
      useEffect(() => {
        const timer = setInterval(() => {
          setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
      }, []);

      const formatTime = (date, format) => {
        if (format === "24h") {
          return date.toLocaleTimeString('en-US', { 
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          });
        } else {
          return date.toLocaleTimeString('en-US', { 
            hour12: true,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          });
        }
      };

      const formatDate = (date) => {
        return date.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      };

      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full flex flex-col items-center justify-center transition-colors duration-300">
          <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200 text-center flex-shrink-0">
            {widget.title || ""}
          </h3>
          <div className="text-center space-y-3 flex-1 flex flex-col justify-center min-h-0">
            {/* Time */}
            <div className="text-3xl font-bold text-gray-800 dark:text-gray-200 font-mono truncate" title={formatTime(currentTime, widget.format || "12h")}>
              {formatTime(currentTime, widget.format || "12h")}
            </div>
            
            {/* Date */}
            <div className="text-xs text-gray-600 dark:text-gray-400 font-medium truncate" title={formatDate(currentTime)}>
              {formatDate(currentTime)}
            </div>
            
            {/* Timezone indicator */}
            <div className="text-xs text-gray-500 dark:text-gray-500 truncate">
              {widget.timezone === "local" ? "Local Time" : "UTC"}
            </div>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute top-4 right-4 text-xl">🕐</div>
          <div className="absolute bottom-4 left-4 text-sm">⏰</div>
        </div>
      );

    case "toggle":
      return <ToggleWidget widget={widget} />;
    case "slider":
      return <SliderWidget widget={widget} />;
    
    // Analytics & Metrics Widgets
    case "userMetrics":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "User Metrics"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-2">
                <div className="text-lg font-bold text-blue-600 dark:text-blue-400 truncate" title={widget.data?.totalUsers?.toLocaleString() || "15,420"}>
                  {widget.data?.totalUsers?.toLocaleString() || "15,420"}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400 truncate">Total Users</div>
              </div>
              <div className="text-center p-2">
                <div className="text-lg font-bold text-green-600 dark:text-green-400 truncate" title={widget.data?.activeUsers?.toLocaleString() || "8,920"}>
                  {widget.data?.activeUsers?.toLocaleString() || "8,920"}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400 truncate">Active Users</div>
              </div>
              <div className="text-center p-2">
                <div className="font-bold text-purple-600 dark:text-purple-400 truncate" title={widget.data?.newUsers?.toLocaleString() || "234"}>
                  {widget.data?.newUsers?.toLocaleString() || "234"}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400 truncate">New Users</div>
              </div>
              <div className="text-center p-2">
                <div className="font-bold text-orange-600 dark:text-orange-400 truncate" title={widget.data?.returningUsers?.toLocaleString() || "156"}>
                  {widget.data?.returningUsers?.toLocaleString() || "156"}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400 truncate">Returning</div>
              </div>
            </div>
          </div>
        </div>
      );

    case "revenueMetrics":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Revenue Metrics"}
          </h3>
          <div className="flex-1 space-y-2 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Total Revenue</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2" title={`$${widget.data?.totalRevenue?.toLocaleString() || "125,000"}`}>
                ${widget.data?.totalRevenue?.toLocaleString() || "125,000"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Monthly Growth</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 truncate ml-2" title={`+${widget.data?.monthlyGrowth || "12.5"}%`}>
                +{widget.data?.monthlyGrowth || "12.5"}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Avg Order</span>
              <span className="font-semibold text-purple-600 dark:text-purple-400 truncate ml-2" title={`$${widget.data?.averageOrder || "89.50"}`}>
                ${widget.data?.averageOrder || "89.50"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Top Product</span>
              <span className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate ml-2" title={widget.data?.topProduct || "Premium Plan"}>
                {widget.data?.topProduct || "Premium Plan"}
              </span>
            </div>
          </div>
        </div>
      );

    case "conversionRate":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Conversion Rate"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
                {widget.data?.rate || "3.2"}%
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Goal: {widget.data?.goal || "5.0"}%
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="font-bold text-gray-800 dark:text-gray-200 truncate" title={(widget.data?.visitors?.toLocaleString() || "45,000").toString()}>
                    {widget.data?.visitors?.toLocaleString() || "45,000"}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">Visitors</div>
                </div>
                <div>
                  <div className="font-bold text-gray-800 dark:text-gray-200 truncate" title={(widget.data?.conversions?.toLocaleString() || "1,440").toString()}>
                    {widget.data?.conversions?.toLocaleString() || "1,440"}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">Conversions</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case "trafficSources":
      // Parse pie chart data
      let trafficData;
      try {
        trafficData = widget.chartData ? JSON.parse(widget.chartData) : null;
      } catch (error) {
        console.error("Invalid traffic data JSON:", error);
        trafficData = null;
      }

      const defaultTrafficData = {
        labels: ["Organic", "Direct", "Social", "Referral", "Paid"],
        datasets: [
          {
            data: [45, 25, 15, 10, 5],
            backgroundColor: [
              "rgba(34, 197, 94, 0.8)",
              "rgba(59, 130, 246, 0.8)",
              "rgba(168, 85, 247, 0.8)",
              "rgba(251, 146, 60, 0.8)",
              "rgba(239, 68, 68, 0.8)",
            ],
            borderColor: [
              "rgba(34, 197, 94, 1)",
              "rgba(59, 130, 246, 1)",
              "rgba(168, 85, 247, 1)",
              "rgba(251, 146, 60, 1)",
              "rgba(239, 68, 68, 1)",
            ],
            borderWidth: 1,
          },
        ],
      };

      const trafficChartData = trafficData || defaultTrafficData;
      const trafficOptions = {
        responsive: true,
        plugins: {
          legend: { position: "top" },
          title: {
            display: widget.title ? true : false,
            text: widget.title || "Traffic Sources",
          },
        },
        maintainAspectRatio: false,
      };

      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-2 w-full h-full flex items-center justify-center transition-colors duration-300">
          <div style={{ width: "100%", height: "100%" }}>
            <Pie data={trafficChartData} options={trafficOptions} />
          </div>
        </div>
      );

    case "pageViews":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Page Views"}
          </h3>
          <div className="flex-1 space-y-2 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Total Views</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 truncate ml-2">
                {widget.data?.totalViews?.toLocaleString() || "125,000"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Unique Views</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">
                {widget.data?.uniqueViews?.toLocaleString() || "89,000"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Top Page</span>
              <span className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate ml-2">
                {widget.data?.topPage || "/dashboard"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Avg Time</span>
              <span className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate ml-2">
                {widget.data?.avgTimeOnPage || "2m 34s"}
              </span>
            </div>
          </div>
        </div>
      );

    case "bounceRate":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Bounce Rate"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600 dark:text-red-400 mb-1">
                {widget.data?.rate || "42.5"}%
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Goal: {widget.data?.goal || "35.0"}%
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-600 dark:text-gray-400">Trend</span>
                <span className={`font-bold ${widget.data?.trend < 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {widget.data?.trend > 0 ? '+' : ''}{widget.data?.trend || "-2.1"}%
                </span>
              </div>
              <div className="mt-2 text-[10px] text-gray-500 dark:text-gray-500">
                {widget.data?.improvement || "Good"}
              </div>
            </div>
          </div>
        </div>
      );

    case "sessionDuration":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Session Duration"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                {widget.data?.average || "4m 23s"}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Goal: {widget.data?.goal || "5m 0s"}
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Median</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200">
                    {widget.data?.median || "2m 45s"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Trend</span>
                  <span className="font-bold text-green-600 dark:text-green-400">
                    {widget.data?.trend || "+12%"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    // Business KPIs
    case "salesMetrics":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Sales Metrics"}
          </h3>
          <div className="flex-1 space-y-2 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Total Sales</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">
                ${widget.data?.totalSales?.toLocaleString() || "125,000"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Orders</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 truncate ml-2">
                {widget.data?.orders?.toLocaleString() || "1,395"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Avg Order</span>
              <span className="font-semibold text-purple-600 dark:text-purple-400 truncate ml-2">
                ${widget.data?.avgOrderValue || "89.60"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Growth</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">
                +{widget.data?.growth || "15.3"}%
              </span>
            </div>
          </div>
        </div>
      );

    case "profitMargin":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Profit Margin"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
                {widget.data?.margin || "23.5"}%
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Revenue</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200 truncate ml-2" title={`$${widget.data?.revenue?.toLocaleString() || "125,000"}`}>
                    ${widget.data?.revenue?.toLocaleString() || "125,000"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Costs</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200 truncate ml-2" title={`$${widget.data?.costs?.toLocaleString() || "95,625"}`}>
                    ${widget.data?.costs?.toLocaleString() || "95,625"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Profit</span>
                  <span className="font-bold text-green-600 dark:text-green-400 truncate ml-2" title={`$${widget.data?.profit?.toLocaleString() || "29,375"}`}>
                    ${widget.data?.profit?.toLocaleString() || "29,375"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case "customerSatisfaction":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Customer Satisfaction"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">
                {widget.data?.score || "4.6"}/5.0
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                {widget.data?.reviews?.toLocaleString() || "1,250"} reviews
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="font-bold text-green-600 dark:text-green-400">{widget.data?.positive || "89"}%</div>
                  <div className="text-gray-600 dark:text-gray-400">Positive</div>
                </div>
                <div>
                  <div className="font-bold text-red-600 dark:text-red-400">{widget.data?.negative || "11"}%</div>
                  <div className="text-gray-600 dark:text-gray-400">Negative</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case "orderValue":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Average Order Value"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">${widget.data?.value || "89.60"}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mb-3">Goal: ${widget.data?.goal || "95.00"}</div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-600 dark:text-gray-400">Trend</span>
                <span className="font-bold text-green-600 dark:text-green-400">{widget.data?.trend || "+8.5%"}</span>
              </div>
              <div className="mt-2 text-[10px] text-gray-500 dark:text-gray-500">{widget.data?.currency || "USD"}</div>
            </div>
          </div>
        </div>
      );

    case "customerRetention":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Customer Retention"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">{widget.data?.rate || "78.5"}%</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mb-3">{widget.data?.period || "30 days"}</div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="font-bold text-gray-800 dark:text-gray-200">
                    {widget.data?.returning?.toLocaleString() || "8,920"}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">Returning</div>
                </div>
                <div>
                  <div className="font-bold text-gray-800 dark:text-gray-200">
                    {widget.data?.total?.toLocaleString() || "11,350"}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">Total</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case "marketShare":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Market Share"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">{widget.data?.share || "12.5"}%</div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Market Size</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200 truncate ml-2" title={`$${widget.data?.totalMarket?.toLocaleString() || "1,000,000"}`}>
                    ${widget.data?.totalMarket?.toLocaleString() || "1,000,000"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Our Revenue</span>
                  <span className="font-bold text-green-600 dark:text-green-400 truncate ml-2" title={`$${widget.data?.ourRevenue?.toLocaleString() || "125,000"}`}>
                    ${widget.data?.ourRevenue?.toLocaleString() || "125,000"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Competitors</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200 truncate ml-2" title={(widget.data?.competitors || "8").toString()}>
                    {widget.data?.competitors || "8"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    // System Monitoring
    case "serverStatus":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200 flex-shrink-0">
            {widget.title || "Server Status"}
          </h3>
          <div className="flex-1 text-center min-h-0">
            <div className={`text-2xl font-bold mb-2 ${widget.data?.status === 'Online' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {widget.data?.status || "Online"}
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Uptime</span>
                <span className="font-bold text-green-600 dark:text-green-400 text-xs truncate ml-2" title={widget.data?.uptime || "99.9%"}>
                  {widget.data?.uptime || "99.9%"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Response</span>
                <span className="font-medium text-gray-800 dark:text-gray-200 text-xs truncate ml-2" title={widget.data?.responseTime || "45ms"}>
                  {widget.data?.responseTime || "45ms"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Last Check</span>
                <span className="font-medium text-gray-800 dark:text-gray-200 text-xs truncate ml-2" title={widget.data?.lastCheck || "2 min ago"}>
                  {widget.data?.lastCheck || "2 min ago"}
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    case "cpuUsage":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "CPU Usage"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar text-center">
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-1">
              {widget.data?.usage || "65"}%
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Cores</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">{widget.data?.cores || "8"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Temperature</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">{widget.data?.temperature || "45"}°C</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Load</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">{widget.data?.load || "Medium"}</span>
              </div>
            </div>
          </div>
        </div>
      );

    case "memoryUsage":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Memory Usage"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar text-center">
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
              {widget.data?.percentage || "53"}%
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Used</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">{widget.data?.used || "8.5"} GB</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Total</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">{widget.data?.total || "16"} GB</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Available</span>
                <span className="font-bold text-green-600 dark:text-green-400">{widget.data?.available || "7.5"} GB</span>
              </div>
            </div>
          </div>
        </div>
      );

    case "networkTraffic":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Network Traffic"}
          </h3>
          <div className="flex-1 space-y-2 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Incoming</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">{widget.data?.incoming || "125 Mbps"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Outgoing</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 truncate ml-2">{widget.data?.outgoing || "89 Mbps"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Connections</span>
              <span className="font-semibold text-purple-600 dark:text-purple-400 truncate ml-2">{widget.data?.connections?.toLocaleString() || "1,250"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Bandwidth</span>
              <span className="font-semibold text-orange-600 dark:text-orange-400 truncate ml-2">{widget.data?.bandwidth || "75%"}</span>
            </div>
          </div>
        </div>
      );

    case "diskSpace":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Disk Space"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar text-center">
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">{widget.data?.percentage || "45"}%</div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Used</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">{widget.data?.used || "450"} GB</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Total</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">{widget.data?.total || "1000"} GB</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Available</span>
                <span className="font-bold text-green-600 dark:text-green-400">{widget.data?.available || "550"} GB</span>
              </div>
            </div>
          </div>
        </div>
      );

    case "uptime":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "System Uptime"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar text-center">
            <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">{widget.data?.uptime || "99.9%"}</div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Last Restart</span>
                <span className="font-medium text-gray-800 dark:text-gray-200 truncate ml-2">{widget.data?.lastRestart || "45 days ago"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Total Uptime</span>
                <span className="font-medium text-gray-800 dark:text-gray-200 truncate ml-2">{widget.data?.totalUptime || "720 hours"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Status</span>
                <span className="font-bold text-green-600 dark:text-green-400 truncate ml-2">{widget.data?.status || "Stable"}</span>
              </div>
            </div>
          </div>
        </div>
      );

    // User Engagement
    case "activeUsers":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Active Users"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar text-center">
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
              {widget.data?.count?.toLocaleString() || "8,920"}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-3">
              {widget.data?.period || "Last 24 hours"}
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="font-bold text-green-600 dark:text-green-400">{widget.data?.growth || "+12.5"}%</div>
                <div className="text-gray-600 dark:text-gray-400">Growth</div>
              </div>
              <div>
                <div className="font-bold text-purple-600 dark:text-purple-400">{widget.data?.peak || "12,450"}</div>
                <div className="text-gray-600 dark:text-gray-400">Peak Today</div>
              </div>
            </div>
          </div>
        </div>
      );

    case "userActivity":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "User Activity"}
          </h3>
          <div className="flex-1 space-y-2 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Page Views</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 truncate ml-2">{widget.data?.pageViews?.toLocaleString() || "45,000"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Sessions</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">{widget.data?.sessions?.toLocaleString() || "12,500"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Avg Duration</span>
              <span className="font-semibold text-purple-600 dark:text-purple-400 truncate ml-2">{widget.data?.avgDuration || "4m 23s"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Engagement</span>
              <span className="font-semibold text-orange-600 dark:text-orange-400 truncate ml-2">{widget.data?.engagement || "78.5"}%</span>
            </div>
          </div>
        </div>
      );

    case "geographicData":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Geographic Data"}
          </h3>
          <div className="flex-1 space-y-2 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Top Country</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 truncate ml-2">{widget.data?.topCountry || "United States"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Users</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">{widget.data?.users?.toLocaleString() || "3,250"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Percentage</span>
              <span className="font-semibold text-purple-600 dark:text-purple-400 truncate ml-2">{widget.data?.percentage || "36.4"}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Countries</span>
              <span className="font-semibold text-orange-600 dark:text-orange-400 truncate ml-2">{widget.data?.countries || "45"}</span>
            </div>
          </div>
        </div>
      );

    case "deviceUsage":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Device Usage"}
          </h3>
          <div className="flex-1 space-y-2 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Desktop</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 truncate ml-2">{widget.data?.desktop || "52.3"}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Mobile</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">{widget.data?.mobile || "38.7"}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Tablet</span>
              <span className="font-semibold text-purple-600 dark:text-purple-400 truncate ml-2">{widget.data?.tablet || "9.0"}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Total Users</span>
              <span className="font-semibold text-orange-600 dark:text-orange-400 truncate ml-2">{widget.data?.totalUsers?.toLocaleString() || "8,920"}</span>
            </div>
          </div>
        </div>
      );

    case "referralSources":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Referral Sources"}
          </h3>
          <div className="flex-1 space-y-2 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Direct</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 truncate ml-2">{widget.data?.direct || "25.3"}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Organic</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">{widget.data?.organic || "45.2"}%</span>
            </div>
            <div className="flex justify_between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Social</span>
              <span className="font-semibold text-purple-600 dark:text-purple-400 truncate ml-2">{widget.data?.social || "15.8"}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Referral</span>
              <span className="font-semibold text-orange-600 dark:text-orange-400 truncate ml-2">{widget.data?.referral || "13.7"}%</span>
            </div>
          </div>
        </div>
      );

    case "emailMetrics":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Email Metrics"}
          </h3>
          <div className="flex-1 space-y-2 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Sent</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 truncate ml-2">{widget.data?.sent?.toLocaleString() || "25,000"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Delivered</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">{widget.data?.delivered || "98.5"}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Opened</span>
              <span className="font-semibold text-purple-600 dark:text-purple-400 truncate ml-2">{widget.data?.opened || "24.3"}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Clicked</span>
              <span className="font-semibold text-orange-600 dark:text-orange-400 truncate ml-2">{widget.data?.clicked || "3.8"}%</span>
            </div>
          </div>
        </div>
      );

    // Real-time Alerts
    case "systemAlerts":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "System Alerts"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">{widget.data?.status || "Secure"}</div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Threats</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">{widget.data?.threats || "0"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Blocked</span>
                <span className="font-bold text-green-600 dark:text-green-400">{widget.data?.blocked || "156"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Last Scan</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">{widget.data?.lastScan || "2 min ago"}</span>
              </div>
            </div>
          </div>
        </div>
      );

    case "securityAlerts":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Security Alerts"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">{widget.data?.status || "Secure"}</div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Threats</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">{widget.data?.threats || "0"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Blocked</span>
                <span className="font-bold text-green-600 dark:text-green-400">{widget.data?.blocked || "156"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Last Scan</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">{widget.data?.lastScan || "2 min ago"}</span>
              </div>
            </div>
          </div>
        </div>
      );

    case "performanceAlerts":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Performance Alerts"}
          </h3>
          <div className="flex-1 space-y-2 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Response Time</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">{widget.data?.responseTime || "45ms"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Error Rate</span>
              <span className="font-semibold text-red-600 dark:text-red-400 truncate ml-2">{widget.data?.errorRate || "0.2"}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Throughput</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 truncate ml-2">{widget.data?.throughput || "1,250"} req/s</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Status</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">{widget.data?.status || "Optimal"}</span>
            </div>
          </div>
        </div>
      );

    case "databaseAlerts":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Database Alerts"}
          </h3>
          <div className="flex-1 space-y-2 min-h-0 overflow-y-auto transparent-scrollbar">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Connections</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 truncate ml-2">{widget.data?.connections || "125"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Queries/s</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">{widget.data?.queriesPerSecond || "450"}</span>
            </div>
            <div className="flex justify_between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Slow Queries</span>
              <span className="font-semibold text-yellow-600 dark:text-yellow-400 truncate ml-2">{widget.data?.slowQueries || "3"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-xs truncate">Status</span>
              <span className="font-semibold text-green-600 dark:text-green-400 truncate ml-2">{widget.data?.status || "Healthy"}</span>
            </div>
          </div>
        </div>
      );

    case "backupStatus":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0 truncate">
            {widget.title || "Backup Status"}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto transparent-scrollbar text-center">
            <div className="text-xl font-bold text-green-600 dark:text-green-400 mb-1">{widget.data?.status || "Success"}</div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Last Backup</span>
                <span className="font-medium text-gray-800 dark:text-gray-200 truncate ml-2">{widget.data?.lastBackup || "2 hours ago"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Size</span>
                <span className="font-medium text-gray-800 dark:text-gray-200 truncate ml-2">{widget.data?.size || "2.5 GB"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Next Backup</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400 truncate ml-2">{widget.data?.nextBackup || "22 hours"}</span>
              </div>
            </div>
          </div>
        </div>
      );

    // Environmental Data
    case "weatherWidget":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
          <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200 flex-shrink-0">
            {widget.title || "Weather"}
          </h3>
          <div className="flex-1 text-center min-h-0">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2 truncate" title={`${widget.data?.temperature || "22"}°C`}>
              {widget.data?.temperature || "22"}°C
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-4 truncate" title={widget.data?.condition || "Partly Cloudy"}>
              {widget.data?.condition || "Partly Cloudy"}
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="font-bold text-gray-800 dark:text-gray-200 truncate" title={`${widget.data?.humidity || "65"}%`}>
                  {widget.data?.humidity || "65"}%
                </div>
                <div className="text-gray-600 dark:text-gray-400 truncate">Humidity</div>
              </div>
              <div>
                <div className="font-bold text-gray-800 dark:text-gray-200 truncate" title={`${widget.data?.windSpeed || "12"} km/h`}>
                  {widget.data?.windSpeed || "12"} km/h
                </div>
                <div className="text-gray-600 dark:text-gray-400 truncate">Wind</div>
              </div>
            </div>
          </div>
        </div>
      );

    case "temperature":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300">
          <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200">
            {widget.title || "Temperature"}
          </h3>
          <div className="text-center">
            <div className="text-4xl font-bold text-orange-600 dark:text-orange-400 mb-2">
              {widget.data?.current || "22.5"}°C
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Min</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {widget.data?.min || "18"}°C
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Max</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {widget.data?.max || "28"}°C
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Trend</span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  {widget.data?.trend || "+2.1"}°C
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    case "humidity":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300">
          <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200">
            {widget.title || "Humidity"}
          </h3>
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">
              {widget.data?.level || "65"}%
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Comfort</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {widget.data?.comfort || "Good"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Dew Point</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {widget.data?.dewPoint || "15.2"}°C
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Status</span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  {widget.data?.status || "Normal"}
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    case "airQuality":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300">
          <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200">
            {widget.title || "Air Quality"}
          </h3>
          <div className="text-center">
            <div className="text-4xl font-bold text-green-600 dark:text-green-400 mb-2">
              {widget.data?.index || "45"}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              {widget.data?.quality || "Good"}
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">PM2.5</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {widget.data?.pm25 || "12"} µg/m³
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">PM10</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {widget.data?.pm10 || "25"} µg/m³
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">CO2</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {widget.data?.co2 || "450"} ppm
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    case "energyConsumption":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300">
          <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200">
            {widget.title || "Energy Usage"}
          </h3>
          <div className="text-center">
            <div className="text-4xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">
              {widget.data?.current || "125"} kWh
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Daily</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {widget.data?.daily || "3,000"} kWh
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Monthly</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {widget.data?.monthly || "90,000"} kWh
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Efficiency</span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  {widget.data?.efficiency || "85"}%
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    case "carbonFootprint":
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300">
          <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200">
            {widget.title || "Carbon Footprint"}
          </h3>
          <div className="text-center">
            <div className="text-4xl font-bold text-emerald-600 dark:text-emerald-400 mb-2">
              {widget.data?.emissions || "1,250"} kg
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              CO2 {widget.data?.unit || "kg CO2"}
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Goal</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {widget.data?.goal || "1,000"} kg
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Offset</span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  {widget.data?.offset || "250"} kg
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Trend</span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  {widget.data?.trend || "-5%"}
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    case "divider":
      return (
        <div className="w-full h-full flex items-center">
          <div className="w-full border-t border-dashed border-gray-300 dark:border-gray-600" />
        </div>
      );

    case "spacer":
      return (
        <div className="w-full h-full">
          <div className="w-full h-full rounded-sm border-2 border-dashed border-gray-200 dark:border-gray-700 bg-transparent" />
        </div>
      );

    case "table":
      return <TableWidget widget={widget} />;
    
    case "dataCounter":
      return <CounterWidget widget={widget} />;
    
    case "dataGauge":
      return <GaugeWidget widget={widget} />;

    default:
      return null;
  }
}
