import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { useDashboard } from '../../../../context/DashboardContext';
import { fetchCompanyDataset } from '../../../../services/sampleDataService';
import LoadingSpinner from '../../../../components/LoadingSpinner';

const SpinnerOverlay = () => (
  <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-black/30 rounded">
    <LoadingSpinner size="md" text="" />
  </div>
);

export default function BarChartWidget({ widget }) {
  const { dispatch } = useDashboard();
  const [loading, setLoading] = useState(false);
  const { state } = useDashboard();

  const fetchData = async () => {
    try {
      setLoading(true);
      const ds = await fetchCompanyDataset(state.selectedCompany || "Amazon");
      const newData = { 
        labels: ds.topPriceLabels, 
        datasets: [{ label: "Price", data: ds.topPrices }] 
      };
      dispatch({ 
        type: "UPDATE_WIDGET", 
        payload: { 
          id: widget.id, 
          data: { 
            chartData: JSON.stringify(newData), 
            chartTitle: widget.chartTitle || "Top by Price" 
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

  // Parse data as existing code expects
  let chartData;
  try { 
    chartData = widget.chartData ? JSON.parse(widget.chartData) : null; 
  } catch { 
    chartData = null; 
  }
  
  const defaultData = {
    labels: ["A", "B", "C"],
    datasets: [{ label: "Values", data: [10, 20, 30] }]
  };
  
  const baseData = chartData || defaultData;
  const data = {
    labels: baseData.labels,
    datasets: baseData.datasets.map(dataset => ({
      ...dataset,
      backgroundColor: dataset.backgroundColor || [
        "rgba(59,130,246,0.5)", 
        "rgba(16,185,129,0.5)", 
        "rgba(234,179,8,0.5)"
      ].slice(0, dataset.data.length),
      borderColor: dataset.borderColor || [
        "#3B82F6", 
        "#10B981", 
        "#EAB308"
      ].slice(0, dataset.data.length),
      borderWidth: dataset.borderWidth || 1
    }))
  };
  
  const options = {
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
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}
