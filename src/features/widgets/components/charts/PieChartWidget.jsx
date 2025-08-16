import React, { useState, useEffect } from 'react';
import { Pie } from 'react-chartjs-2';
import { useDashboard } from '../../../../context/DashboardContext';
import { fetchCompanyDataset } from '../../../../services/sampleDataService';
import LoadingSpinner from '../../../../components/LoadingSpinner';

const SpinnerOverlay = () => (
  <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-black/30 rounded">
    <LoadingSpinner size="md" text="" />
  </div>
);

export default function PieChartWidget({ widget }) {
  const { dispatch } = useDashboard();
  const [loading, setLoading] = useState(false);
  const { state } = useDashboard();

  const fetchData = async () => {
    try {
      setLoading(true);
      const ds = await fetchCompanyDataset(state.selectedCompany || "Amazon");
      const newData = { 
        labels: ds.categoryLabels, 
        datasets: [{ data: ds.categoryCounts }] 
      };
      dispatch({ 
        type: "UPDATE_WIDGET", 
        payload: { 
          id: widget.id, 
          data: { 
            chartData: JSON.stringify(newData), 
            chartTitle: widget.chartTitle || "Products by Category" 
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

  let pieChartData; 
  try { 
    pieChartData = widget.chartData ? JSON.parse(widget.chartData) : null; 
  } catch { 
    pieChartData = null; 
  }
  
  const defaultPieData = { 
    labels: ["Category 1", "Category 2", "Category 3"], 
    datasets: [{ 
      data: [30, 40, 30], 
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
  };
  
  const pieData = pieChartData || defaultPieData;
  const pieOptions = { 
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
        <Pie data={pieData} options={pieOptions} />
      </div>
    </div>
  );
}
