import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { useDashboard } from '../../../../context/DashboardContext';
import { fetchCompanyDataset } from '../../../../services/sampleDataService';
import LoadingSpinner from '../../../../components/LoadingSpinner';

const SpinnerOverlay = () => (
  <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-black/30 rounded">
    <LoadingSpinner size="md" text="" />
  </div>
);

export default function AreaChartWidget({ widget }) {
  const { dispatch } = useDashboard();
  const [loading, setLoading] = useState(false);
  const { state } = useDashboard();

  const fetchData = async () => {
    try {
      setLoading(true);
      const ds = await fetchCompanyDataset(state.selectedCompany || "Amazon");
      const areaChartData = ds.categoryPriceLabels.map((name, i) => ({ 
        name, 
        value: ds.categoryPriceSums[i] 
      }));
      dispatch({ 
        type: "UPDATE_WIDGET", 
        payload: { 
          id: widget.id, 
          data: { 
            chartData: JSON.stringify(areaChartData), 
            title: widget.title || "Category Price Sum" 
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

  // Parse existing data to recharts format
  let areaChartData; 
  try { 
    areaChartData = widget.chartData ? JSON.parse(widget.chartData) : null; 
  } catch { 
    areaChartData = null; 
  }
  
  const defaultAreaData = [
    { name: "Jan", value: 100 }, 
    { name: "Feb", value: 200 }, 
    { name: "Mar", value: 150 }
  ];
  
  let areaData;
  if (Array.isArray(areaChartData)) {
    areaData = areaChartData;
  } else if (areaChartData && Array.isArray(areaChartData.labels) && Array.isArray(areaChartData.datasets)) {
    const dataset0 = areaChartData.datasets[0] || { data: [] };
    areaData = areaChartData.labels.map((label, idx) => ({ 
      name: label, 
      value: dataset0.data?.[idx] ?? 0 
    }));
  } else {
    areaData = defaultAreaData;
  }

  return (
    <div 
      className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 relative" 
      onClick={handleClick} 
      title="Click to fetch data"
    >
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
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke="#8884d8" 
              fill="#8884d8" 
              fillOpacity={0.3} 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
