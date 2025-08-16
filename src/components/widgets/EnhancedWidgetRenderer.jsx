import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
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
} from 'chart.js';
import { useDashboard } from '../../context/DashboardContext';
import { fetchCompanyDataset } from '../../services/sampleDataService';
import LoadingSpinner from '../LoadingSpinner';
import WidgetErrorBoundary from '../WidgetErrorBoundary';

// Register Chart.js components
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

// Enhanced Chart Widget with proper error handling and UX
function EnhancedChartWidget({ widget, ChartComponent, defaultTitle }) {
  const { dispatch } = useDashboard();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetch, setLastFetch] = useState(null);
  const { state } = useDashboard();

  const fetchData = useCallback(async () => {
    if (loading) return; // Prevent multiple simultaneous requests
    
    try {
      setLoading(true);
      setError(null);
      
      const ds = await fetchCompanyDataset(state.selectedCompany || "Amazon");
      let newData;
      
      // Different data mapping based on chart type
      switch (widget.type) {
        case 'chart':
          newData = { 
            labels: ds.topPriceLabels || [], 
            datasets: [{ 
              label: "Price", 
              data: ds.topPrices || [],
              backgroundColor: 'rgba(59, 130, 246, 0.6)',
              borderColor: '#3B82F6',
              borderWidth: 2
            }] 
          };
          break;
        case 'lineChart':
          newData = { 
            labels: ds.avgRatingLabels || [], 
            datasets: [{ 
              label: "Avg Rating", 
              data: ds.avgRatingValues || [],
              borderColor: '#10B981',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              tension: 0.4,
              fill: true
            }] 
          };
          break;
        case 'pieChart':
          newData = { 
            labels: ds.categoryLabels || [], 
            datasets: [{ 
              data: ds.categoryCounts || [],
              backgroundColor: [
                'rgba(59, 130, 246, 0.8)',
                'rgba(16, 185, 129, 0.8)',
                'rgba(234, 179, 8, 0.8)',
                'rgba(239, 68, 68, 0.8)',
                'rgba(139, 92, 246, 0.8)'
              ]
            }] 
          };
          break;
        case 'areaChart':
          newData = ds.categoryPriceLabels?.map((name, i) => ({ 
            name, 
            value: ds.categoryPriceSums?.[i] || 0 
          })) || [];
          break;
        default:
          throw new Error('Unknown chart type');
      }
      
      dispatch({ 
        type: "UPDATE_WIDGET", 
        payload: { 
          id: widget.id, 
          data: { 
            chartData: JSON.stringify(newData), 
            chartTitle: widget.chartTitle || defaultTitle,
            lastUpdated: new Date().toISOString()
          } 
        } 
      });
      
      setLastFetch(new Date());
    } catch (error) {
      console.error("Error fetching chart data:", error);
      setError(error.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [widget.id, widget.type, widget.chartTitle, state.selectedCompany, dispatch, defaultTitle, loading]);

  useEffect(() => {
    if (!widget.chartData || !lastFetch) {
      fetchData();
    }
  }, [fetchData, widget.chartData, lastFetch]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      if (!loading) {
        fetchData();
      }
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [fetchData, loading]);

  const chartData = useMemo(() => {
    try {
      return widget.chartData ? JSON.parse(widget.chartData) : null;
    } catch (error) {
      console.error("Invalid chart data JSON:", error);
      return null;
    }
  }, [widget.chartData]);

  const defaultData = useMemo(() => ({
    labels: ["Sample A", "Sample B", "Sample C"],
    datasets: [{ 
      label: "Sample Data", 
      data: [10, 20, 30],
      backgroundColor: 'rgba(59, 130, 246, 0.6)',
      borderColor: '#3B82F6'
    }]
  }), []);

  const processedData = useMemo(() => {
    const baseData = chartData || defaultData;
    
    if (widget.type === 'areaChart') {
      return Array.isArray(baseData) ? baseData : [
        { name: "Jan", value: 100 },
        { name: "Feb", value: 200 },
        { name: "Mar", value: 150 }
      ];
    }

    if (!baseData.labels || !Array.isArray(baseData.labels) || 
        !baseData.datasets || !Array.isArray(baseData.datasets)) {
      return defaultData;
    }

    return {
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
        data: dataset.data || []
      }))
    };
  }, [chartData, defaultData, widget.type]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    plugins: {
      legend: {
        position: "top",
        labels: {
          usePointStyle: true,
          padding: 15,
          font: { size: 12 }
        }
      },
      title: {
        display: !!widget.chartTitle,
        text: widget.chartTitle || defaultTitle,
        font: { size: 16, weight: 'bold' },
        padding: 20
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: '#3B82F6',
        borderWidth: 1,
        cornerRadius: 8
      }
    },
    maintainAspectRatio: false,
    scales: widget.type !== 'pieChart' ? {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0, 0, 0, 0.1)' },
        ticks: { font: { size: 11 } }
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 } }
      }
    } : undefined,
    animation: {
      duration: 750,
      easing: 'easeInOutQuart'
    }
  }), [widget.chartTitle, widget.type, defaultTitle]);

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-red-300 dark:border-red-600 p-4 w-full h-full flex flex-col items-center justify-center transition-colors duration-300">
        <div className="text-red-500 text-center mb-4">
          <svg className="w-12 h-12 mx-auto mb-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-sm font-medium mb-1">Chart Error</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">{error}</p>
        </div>
        <button 
          onClick={fetchData}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 transition-colors disabled:opacity-50"
        >
          {loading ? 'Retrying...' : 'Retry'}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-3 w-full h-full transition-colors duration-300 relative group">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 rounded z-10">
          <LoadingSpinner size="md" text="Loading chart..." />
        </div>
      )}
      
      {/* Chart Container */}
      <div className="w-full h-full">
        {widget.type === 'areaChart' ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={processedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
              <XAxis dataKey="name" fontSize={11} />
              <YAxis fontSize={11} />
              <RechartsTooltip 
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.8)',
                  border: '1px solid #3B82F6',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#3B82F6" 
                fill="rgba(59, 130, 246, 0.3)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ChartComponent data={processedData} options={chartOptions} />
        )}
      </div>

      {/* Control Buttons */}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
        <button 
          onClick={fetchData}
          disabled={loading}
          className="p-1.5 bg-white dark:bg-gray-700 rounded shadow-md hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
          title="Refresh data"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      {/* Last Updated Indicator */}
      {widget.lastUpdated && (
        <div className="absolute bottom-1 left-1 text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
          Updated: {new Date(widget.lastUpdated).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}

// Specific chart widget components
export const BarChartWidget = (props) => (
  <EnhancedChartWidget {...props} ChartComponent={Bar} defaultTitle="Bar Chart" />
);

export const LineChartWidget = (props) => (
  <EnhancedChartWidget {...props} ChartComponent={Line} defaultTitle="Line Chart" />
);

export const PieChartWidget = (props) => (
  <EnhancedChartWidget {...props} ChartComponent={Pie} defaultTitle="Pie Chart" />
);

export const AreaChartWidget = (props) => (
  <EnhancedChartWidget {...props} ChartComponent={null} defaultTitle="Area Chart" />
);

// Enhanced Widget Renderer with error boundaries
export default function EnhancedWidgetRenderer({ widget }) {
  return (
    <WidgetErrorBoundary>
      <WidgetContent widget={widget} />
    </WidgetErrorBoundary>
  );
}

function WidgetContent({ widget }) {
  switch (widget.type) {
    case "chart":
      return <BarChartWidget widget={widget} />;
    case "lineChart":
      return <LineChartWidget widget={widget} />;
    case "pieChart":
      return <PieChartWidget widget={widget} />;
    case "areaChart":
      return <AreaChartWidget widget={widget} />;
    default:
      return (
        <div className="bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-600 p-4 h-full flex items-center justify-center">
          <span className="text-red-600 dark:text-red-300">
            Unknown widget type: {widget.type}
          </span>
        </div>
      );
  }
}
