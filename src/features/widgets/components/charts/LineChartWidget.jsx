import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { useDashboard } from '../../../../context/DashboardContext';
import { fetchCompanyDataset } from '../../../../services/sampleDataService';
import LoadingSpinner from '../../../../components/LoadingSpinner';

const SpinnerOverlay = () => (
  <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-black/30 rounded">
    <LoadingSpinner size="md" text="" />
  </div>
);

export default function LineChartWidget({ widget }) {
  const { dispatch } = useDashboard();
  const [loading, setLoading] = useState(false);
  const { state } = useDashboard();

  const fetchData = async () => {
    try {
      setLoading(true);
      const ds = await fetchCompanyDataset(state.selectedCompany || "Amazon");
      const newData = { 
        labels: ds.avgRatingLabels, 
        datasets: [{ label: "Avg Rating", data: ds.avgRatingValues }] 
      };
      dispatch({ 
        type: "UPDATE_WIDGET", 
        payload: { 
          id: widget.id, 
          data: { 
            chartData: JSON.stringify(newData), 
            chartTitle: widget.chartTitle || "Avg Rating by Category" 
          } 
        } 
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.selectedCompany]);

  const handleClick = fetchData;

  let lineChartData; 
  try { 
    lineChartData = widget.chartData ? JSON.parse(widget.chartData) : null; 
  } catch { 
    lineChartData = null; 
  }
  
  const defaultLineData = { 
    labels: ["Jan", "Feb", "Mar"], 
    datasets: [{ 
      label: "Values", 
      data: [10, 20, 30], 
      borderColor: "rgb(75, 192, 192)", 
      backgroundColor: "rgba(75, 192, 192, 0.2)", 
      tension: 0.1 
    }] 
  };
  
  const lineData = lineChartData || defaultLineData;
  const lineOptions = { 
    responsive: true, 
    plugins: { 
      legend: { position: "top" }, 
      title: { 
        display: !!widget.chartTitle, 
        text: widget.chartTitle || "" 
      } 
    }, 
    maintainAspectRatio: false 
  };

  return (
    <div 
      className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-2 w-full h-full flex items-center justify-center transition-colors duration-300 relative" 
      onClick={handleClick} 
      title="Click to fetch data"
    >
      {loading && <SpinnerOverlay />}
      <div style={{ width: "100%", height: "100%" }}>
        <Line data={lineData} options={lineOptions} />
      </div>
    </div>
  );
}
