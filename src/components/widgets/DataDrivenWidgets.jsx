import React, { useState, useEffect, useCallback } from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { fetchCompanyDataset } from '../../services/sampleDataService';
import LoadingSpinner from '../LoadingSpinner';

// Enhanced Table Widget with API data
export function TableWidget({ widget }) {
  const { dispatch } = useDashboard();
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [error, setError] = useState(null);
  const { state } = useDashboard();

  const fetchTableData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch("https://dummyjson.com/products?limit=20");
      if (!response.ok) throw new Error("Failed to fetch data");
      
      const json = await response.json();
      const products = json.products || [];
      
      // Transform products into table format
      const transformedData = products.map(product => ({
        id: product.id,
        title: product.title || 'N/A',
        category: product.category || 'Other',
        price: product.price ? `$${product.price}` : 'N/A',
        rating: product.rating ? product.rating.toFixed(1) : 'N/A',
        stock: product.stock || 0,
        brand: product.brand || 'Generic'
      }));
      
      setTableData(transformedData);
      
      // Update widget with data
      dispatch({
        type: "UPDATE_WIDGET",
        payload: {
          id: widget.id,
          data: {
            tableData: JSON.stringify(transformedData),
            lastUpdated: new Date().toISOString()
          }
        }
      });
      
    } catch (error) {
      console.error("Error fetching table data:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [widget.id, dispatch]);

  useEffect(() => {
    if (!widget.tableData) {
      fetchTableData();
    } else {
      try {
        setTableData(JSON.parse(widget.tableData));
      } catch (e) {
        fetchTableData();
      }
    }
  }, [widget.tableData, fetchTableData]);

  const handleRefresh = () => {
    fetchTableData();
  };

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-red-300 dark:border-red-600 p-4 w-full h-full flex flex-col items-center justify-center transition-colors duration-300">
        <div className="text-red-500 text-center mb-2">
          <svg className="w-8 h-8 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-sm font-medium">{error}</p>
        </div>
        <button 
          onClick={handleRefresh}
          className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-4 w-full h-full transition-colors duration-300 group relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 rounded z-10">
          <LoadingSpinner size="md" text="Loading products..." />
        </div>
      )}
      
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">
          {widget.title || "Product Inventory"}
        </h3>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="p-2 bg-gray-100 dark:bg-gray-700 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
          title="Refresh data"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      
      {/* Table */}
      <div className="overflow-auto flex-1">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-600">
              <th className="text-left py-2 px-3 font-medium text-gray-700 dark:text-gray-300">Product</th>
              <th className="text-left py-2 px-3 font-medium text-gray-700 dark:text-gray-300">Category</th>
              <th className="text-right py-2 px-3 font-medium text-gray-700 dark:text-gray-300">Price</th>
              <th className="text-right py-2 px-3 font-medium text-gray-700 dark:text-gray-300">Rating</th>
              <th className="text-right py-2 px-3 font-medium text-gray-700 dark:text-gray-300">Stock</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, index) => (
              <tr key={row.id || index} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="py-2 px-3">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-gray-100 truncate" title={row.title}>
                      {row.title.length > 25 ? `${row.title.substring(0, 25)}...` : row.title}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{row.brand}</div>
                  </div>
                </td>
                <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{row.category}</td>
                <td className="py-2 px-3 text-right font-medium text-green-600 dark:text-green-400">{row.price}</td>
                <td className="py-2 px-3 text-right">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    parseFloat(row.rating) >= 4.0 ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                    parseFloat(row.rating) >= 3.0 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' :
                    'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                  }`}>
                    ⭐ {row.rating}
                  </span>
                </td>
                <td className="py-2 px-3 text-right">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    row.stock > 50 ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                    row.stock > 10 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' :
                    'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                  }`}>
                    {row.stock}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {tableData.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No data available
          </div>
        )}
      </div>
      
      {/* Footer */}
      {widget.lastUpdated && (
        <div className="text-xs text-gray-400 mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
          Last updated: {new Date(widget.lastUpdated).toLocaleString()}
        </div>
      )}
    </div>
  );
}

// Enhanced Counter Widget with API metrics
export function CounterWidget({ widget }) {
  const { dispatch } = useDashboard();
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState({ value: 0, change: 0, trend: 'neutral' });
  const [error, setError] = useState(null);
  const { state } = useDashboard();

  const fetchCounterData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const ds = await fetchCompanyDataset(state.selectedCompany || "Amazon");
      
      // Different metrics based on counter type
      let value = 0;
      let change = 0;
      let trend = 'neutral';
      let suffix = '';
      let prefix = '';
      
      switch (widget.counterType || 'products') {
        case 'products':
          value = ds.metrics.totalProducts;
          change = Math.floor(Math.random() * 20) - 10; // Simulated change
          suffix = ' Products';
          break;
        case 'avgPrice':
          value = ds.metrics.avgPrice;
          change = (Math.random() * 10 - 5).toFixed(2);
          prefix = '$';
          suffix = ' Avg';
          break;
        case 'avgRating':
          value = ds.metrics.avgRating;
          change = (Math.random() * 0.5 - 0.25).toFixed(2);
          suffix = ' ⭐';
          break;
        case 'revenue':
          value = Math.floor(ds.metrics.avgPrice * ds.metrics.totalProducts);
          change = Math.floor(Math.random() * 1000) - 500;
          prefix = '$';
          suffix = 'K';
          value = Math.floor(value / 1000);
          break;
        default:
          value = ds.metrics.totalProducts;
          suffix = ' Items';
      }
      
      trend = change > 0 ? 'up' : change < 0 ? 'down' : 'neutral';
      
      const newMetrics = { value, change, trend, prefix, suffix };
      setMetrics(newMetrics);
      
      // Update widget
      dispatch({
        type: "UPDATE_WIDGET",
        payload: {
          id: widget.id,
          data: {
            ...newMetrics,
            lastUpdated: new Date().toISOString()
          }
        }
      });
      
    } catch (error) {
      console.error("Error fetching counter data:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [widget.id, widget.counterType, state.selectedCompany, dispatch]);

  useEffect(() => {
    fetchCounterData();
  }, [fetchCounterData]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(fetchCounterData, 30000);
    return () => clearInterval(interval);
  }, [fetchCounterData]);

  const handleRefresh = () => {
    fetchCounterData();
  };

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-red-300 dark:border-red-600 p-4 w-full h-full flex flex-col items-center justify-center transition-colors duration-300">
        <div className="text-red-500 text-center mb-2">
          <svg className="w-8 h-8 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-sm font-medium">{error}</p>
        </div>
        <button 
          onClick={handleRefresh}
          className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-6 w-full h-full transition-colors duration-300 flex flex-col justify-center items-center group relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 rounded z-10">
          <LoadingSpinner size="sm" />
        </div>
      )}
      
      {/* Title */}
      <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200 mb-2 text-center">
        {widget.title || "Metric Counter"}
      </h3>
      
      {/* Main Value */}
      <div className="text-center mb-4">
        <div className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          {metrics.prefix}{typeof metrics.value === 'number' ? metrics.value.toLocaleString() : metrics.value}{metrics.suffix}
        </div>
        
        {/* Change Indicator */}
        {metrics.change !== 0 && (
          <div className={`flex items-center justify-center text-sm ${
            metrics.trend === 'up' ? 'text-green-600 dark:text-green-400' :
            metrics.trend === 'down' ? 'text-red-600 dark:text-red-400' :
            'text-gray-500 dark:text-gray-400'
          }`}>
            {metrics.trend === 'up' && (
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            )}
            {metrics.trend === 'down' && (
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 10.293a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-6-6a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l4.293-4.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
            {metrics.change > 0 ? '+' : ''}{metrics.change}
          </div>
        )}
      </div>
      
      {/* Refresh Button */}
      <button
        onClick={handleRefresh}
        disabled={loading}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-2 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50"
        title="Refresh data"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
        </svg>
      </button>
      
      {/* Footer */}
      {widget.lastUpdated && (
        <div className="text-xs text-gray-400 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
          Updated: {new Date(widget.lastUpdated).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}

// Gauge Widget with performance metrics
export function GaugeWidget({ widget }) {
  const { dispatch } = useDashboard();
  const [loading, setLoading] = useState(false);
  const [gaugeData, setGaugeData] = useState({ value: 0, max: 100, label: 'Performance' });
  const [error, setError] = useState(null);
  const { state } = useDashboard();

  const fetchGaugeData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const ds = await fetchCompanyDataset(state.selectedCompany || "Amazon");
      
      let value = 0;
      let max = 100;
      let label = 'Performance';
      let color = '#10B981';
      
      switch (widget.gaugeType || 'rating') {
        case 'rating':
          value = (ds.metrics.avgRating / 5) * 100;
          max = 100;
          label = 'Avg Rating Score';
          color = value > 80 ? '#10B981' : value > 60 ? '#F59E0B' : '#EF4444';
          break;
        case 'inventory':
          value = Math.min((ds.metrics.totalProducts / 30) * 100, 100);
          max = 100;
          label = 'Inventory Level';
          color = value > 70 ? '#10B981' : value > 40 ? '#F59E0B' : '#EF4444';
          break;
        case 'price':
          const priceScore = Math.min((ds.metrics.avgPrice / 200) * 100, 100);
          value = priceScore;
          max = 100;
          label = 'Price Index';
          color = value > 60 ? '#EF4444' : value > 30 ? '#F59E0B' : '#10B981';
          break;
        case 'performance':
          // Composite performance score
          const ratingScore = (ds.metrics.avgRating / 5) * 40;
          const inventoryScore = Math.min((ds.metrics.totalProducts / 30) * 30, 30);
          const priceScore2 = Math.max(30 - (ds.metrics.avgPrice / 200) * 30, 0);
          value = ratingScore + inventoryScore + priceScore2;
          max = 100;
          label = 'Overall Performance';
          color = value > 75 ? '#10B981' : value > 50 ? '#F59E0B' : '#EF4444';
          break;
      }
      
      const newGaugeData = { value: Math.round(value), max, label, color };
      setGaugeData(newGaugeData);
      
      // Update widget
      dispatch({
        type: "UPDATE_WIDGET",
        payload: {
          id: widget.id,
          data: {
            ...newGaugeData,
            lastUpdated: new Date().toISOString()
          }
        }
      });
      
    } catch (error) {
      console.error("Error fetching gauge data:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [widget.id, widget.gaugeType, state.selectedCompany, dispatch]);

  useEffect(() => {
    fetchGaugeData();
  }, [fetchGaugeData]);

  // Auto-refresh every 45 seconds
  useEffect(() => {
    const interval = setInterval(fetchGaugeData, 45000);
    return () => clearInterval(interval);
  }, [fetchGaugeData]);

  const handleRefresh = () => {
    fetchGaugeData();
  };

  // Calculate gauge angle
  const percentage = (gaugeData.value / gaugeData.max) * 100;
  const angle = (percentage / 100) * 180 - 90; // -90 to 90 degrees

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-red-300 dark:border-red-600 p-4 w-full h-full flex flex-col items-center justify-center transition-colors duration-300">
        <div className="text-red-500 text-center mb-2">
          <svg className="w-8 h-8 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-sm font-medium">{error}</p>
        </div>
        <button 
          onClick={handleRefresh}
          className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-6 w-full h-full transition-colors duration-300 flex flex-col justify-center items-center group relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 rounded z-10">
          <LoadingSpinner size="sm" />
        </div>
      )}
      
      {/* Title */}
      <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200 mb-4 text-center">
        {widget.title || gaugeData.label}
      </h3>
      
      {/* Gauge SVG */}
      <div className="relative mb-4">
        <svg width="120" height="80" viewBox="0 0 120 80" className="overflow-visible">
          {/* Background arc */}
          <path
            d="M 20 70 A 40 40 0 0 1 100 70"
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="8"
            strokeLinecap="round"
          />
          
          {/* Progress arc */}
          <path
            d="M 20 70 A 40 40 0 0 1 100 70"
            fill="none"
            stroke={gaugeData.color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(percentage / 100) * 125.66} 125.66`}
            className="transition-all duration-1000 ease-out"
          />
          
          {/* Needle */}
          <line
            x1="60"
            y1="70"
            x2="60"
            y2="35"
            stroke={gaugeData.color}
            strokeWidth="2"
            strokeLinecap="round"
            transform={`rotate(${angle} 60 70)`}
            className="transition-transform duration-1000 ease-out"
          />
          
          {/* Center dot */}
          <circle cx="60" cy="70" r="3" fill={gaugeData.color} />
        </svg>
        
        {/* Value display */}
        <div className="absolute inset-0 flex items-end justify-center pb-2">
          <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {gaugeData.value}%
          </span>
        </div>
      </div>
      
      {/* Labels */}
      <div className="flex justify-between w-full text-xs text-gray-500 dark:text-gray-400 mb-4">
        <span>0</span>
        <span className="font-medium text-gray-700 dark:text-gray-300">{gaugeData.label}</span>
        <span>{gaugeData.max}</span>
      </div>
      
      {/* Refresh Button */}
      <button
        onClick={handleRefresh}
        disabled={loading}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-2 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50"
        title="Refresh data"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
        </svg>
      </button>
      
      {/* Footer */}
      {widget.lastUpdated && (
        <div className="text-xs text-gray-400 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
          Updated: {new Date(widget.lastUpdated).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}
