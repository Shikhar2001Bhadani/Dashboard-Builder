import React, { useMemo, useState, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import { useDashboard } from "../../context/DashboardContext";
import { getCurrentThemeColors } from "../../utils/themeUtils.js";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { 
  BarChart3,
  PieChart,
  LineChart,
  AreaChart,
  Table,
  Gauge,
  TrendingUp,
  FileText,
  Type,
  Image,
  Minus,
  Square,
  Trash2,
  Search,
  Star,
  Activity
} from "lucide-react";

export default React.memo(function WidgetSidebar() {
  const { state, dispatch } = useDashboard();
  const themeColors = getCurrentThemeColors(state.seasonalTheme, state.theme === "dark");
  const [searchTerm, setSearchTerm] = useState("");

  // Function to check if two rectangles overlap
  const isOverlapping = (rect1, rect2) => {
    return !(
      rect1.x + rect1.width <= rect2.x ||
      rect2.x + rect2.width <= rect1.x ||
      rect1.y + rect1.height <= rect2.y ||
      rect2.y + rect2.height <= rect1.y
    );
  };

  // Function to find a non-overlapping position for a new widget
  const findNonOverlappingPosition = (x, y, width, height) => {
    // Remove canvas bounds constraints - allow placement anywhere
    const newWidget = { x, y, width, height };
    let attempts = 0;
    let currentX = x;
    let currentY = y;
    const maxAttempts = 100;

    while (attempts < maxAttempts) {
      let hasOverlap = false;
      
      for (const widget of state.widgets) {
        if (isOverlapping(newWidget, widget)) {
          hasOverlap = true;
          break;
        }
      }

      if (!hasOverlap) {
        return { x: currentX, y: currentY };
      }

      // Try different positions
      attempts++;
      if (attempts % 10 === 0) {
        // Every 10 attempts, move to a new row
        currentX = 50;
        currentY += 50;
      } else {
        // Move horizontally
        currentX += 50;
      }

      newWidget.x = currentX;
      newWidget.y = currentY;
    }

    // If we can't find a non-overlapping position, return the original position
    return { x, y };
  };

  const clearCanvas = () => {
    if (window.confirm("Are you sure you want to clear the canvas? This action cannot be undone.")) {
      dispatch({ type: "CLEAR_CANVAS" });
    }
  };

  const addWidget = (type) => {
    // Default widget dimensions
    let defaultWidth = 300;
    let defaultHeight = 200;
    let defaultX = 50;
    let defaultY = 50;

    // Set specific dimensions for different widget types
    if (type === "text") {
      defaultWidth = 300;
      defaultHeight = 150;
    } else if (type === "heading") {
      defaultWidth = 400;
      defaultHeight = 80;
    } else if (type === "chart" || type === "lineChart" || type === "areaChart") {
      defaultWidth = 400;
      defaultHeight = 300;
    } else if (type === "pieChart") {
      defaultWidth = 350;
      defaultHeight = 300;
    } else if (type === "table") {
      defaultWidth = 500;
      defaultHeight = 300;
    } else if (type === "counter") {
      defaultWidth = 200;
      defaultHeight = 150;
    } else if (type === "gauge") {
      defaultWidth = 200;
      defaultHeight = 200;
    } else if (type === "progress") {
      defaultWidth = 300;
      defaultHeight = 100;
    } else if (type === "image") {
      defaultWidth = 300;
      defaultHeight = 200;
    } else if (type === "video" || type === "iframe") {
      defaultWidth = 400;
      defaultHeight = 250;
    } else if (type === "calendar") {
      defaultWidth = 300;
      defaultHeight = 250;
    } else if (type === "clock") {
      defaultWidth = 200;
      defaultHeight = 100;
    } else if (type === "button") {
      defaultWidth = 200;
      defaultHeight = 100;
    } else if (type === "toggle") {
      defaultWidth = 150;
      defaultHeight = 80;
    } else if (type === "slider") {
      defaultWidth = 250;
      defaultHeight = 100;
    } else if (type === "divider") {
      defaultWidth = 400;
      defaultHeight = 20;
    } else if (type === "spacer") {
      defaultWidth = 100;
      defaultHeight = 50;
    }

    const position = findNonOverlappingPosition(defaultX, defaultY, defaultWidth, defaultHeight);

    if (type === "text") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          heading: "New Heading",
          content: "",
          data: {},
        },
      });
    } else if (type === "heading") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          heading: "New Heading",
          headingSize: "h2",
          data: {},
        },
      });
    } else if (type === "chart") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          chartTitle: "Sales Overview",
          chartData: JSON.stringify({
            labels: ["Jan", "Feb", "Mar", "Apr"],
              datasets: [
              { label: "Sales", data: [10, 20, 15, 25] }
            ]
          })
        },
      });
    } else if (type === "lineChart") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          chartTitle: "Trend Line",
          chartData: JSON.stringify({
            labels: ["Q1", "Q2", "Q3", "Q4"],
              datasets: [
              { label: "Visitors", data: [100, 150, 130, 180] }
            ]
          })
        },
      });
    } else if (type === "pieChart") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          chartTitle: "Market Share",
          chartData: JSON.stringify({
            labels: ["A", "B", "C"],
              datasets: [
                {
                data: [40, 35, 25],
                  backgroundColor: [
                    "rgba(255, 99, 132, 0.8)",
                    "rgba(54, 162, 235, 0.8)",
                    "rgba(255, 206, 86, 0.8)",
                  ],
                  borderColor: [
                    "rgba(255, 99, 132, 1)",
                    "rgba(54, 162, 235, 1)",
                    "rgba(255, 206, 86, 1)",
                  ],
                  borderWidth: 1,
              }
            ]
          })
        },
      });
    } else if (type === "areaChart") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          chartTitle: "Area Chart",
          chartData: JSON.stringify([
            { name: "Jan", value: 100 },
            { name: "Feb", value: 200 },
            { name: "Mar", value: 150 },
            { name: "Apr", value: 250 }
          ])
        },
      });
    } else if (type === "table") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          columns: ["Name", "Email", "Role"],
              rows: [
            ["John Doe", "john@example.com", "Admin"],
            ["Jane Smith", "jane@example.com", "User"],
            ["Mike Johnson", "mike@example.com", "Editor"]
          ]
        },
      });
    } else if (type === "counter") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          count: 1234,
          label: "Total Users"
        },
      });
    } else if (type === "gauge") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          value: 65,
          max: 100
        },
      });
    } else if (type === "table") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: 500,
          height: 350,
          title: "Product Inventory",
          counterType: "products"
        },
      });
    } else if (type === "dataCounter") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: 250,
          height: 180,
          title: "Live Metrics",
          counterType: "products"
        },
      });
    } else if (type === "dataGauge") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: 250,
          height: 250,
          title: "Performance Score",
          gaugeType: "rating"
        },
      });
    } else if (type === "progress") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          value: 45,
          label: "Project Completion"
        },
      });
    } else if (type === "image") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          src: "https://via.placeholder.com/300x200?text=Image",
          alt: "Placeholder Image"
        },
      });
    } else if (type === "video") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          src: "https://www.youtube.com/embed/dQw4w9WgXcQ"
        },
      });
    } else if (type === "iframe") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          src: "https://example.com"
        },
      });
    } else if (type === "calendar") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          month: "January",
          year: 2025
        },
      });
    } else if (type === "clock") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          timezone: "UTC"
        },
      });
    } else if (type === "button") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          label: "Click Me",
          action: "none"
        },
      });
    } else if (type === "toggle") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          label: "Enable Feature",
          value: false
        },
      });
    } else if (type === "slider") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          min: 0,
          max: 100,
          value: 50
        },
      });
    } else if (type === "divider") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight
        },
      });
    } else if (type === "spacer") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight
        },
      });
    } else if (type === "userMetrics") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "User Metrics",
          data: {
            totalUsers: 15420,
            activeUsers: 8920,
            newUsers: 234,
            returningUsers: 156
          }
        },
      });
    } else if (type === "revenueMetrics") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Revenue Metrics",
          data: {
            totalRevenue: 125000,
            monthlyGrowth: 12.5,
            averageOrder: 89.50,
            topProduct: "Premium Plan"
          }
        },
      });
    } else if (type === "conversionRate") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Conversion Rate",
          data: {
            rate: 3.2,
            visitors: 45000,
            conversions: 1440,
            goal: 5.0
          }
        },
      });
    } else if (type === "trafficSources") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Traffic Sources",
          chartData: JSON.stringify({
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
                ]
              }
            ]
          })
        },
      });
    } else if (type === "pageViews") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Page Views",
          data: {
            totalViews: 125000,
            uniqueViews: 89000,
            topPage: "/dashboard",
            avgTimeOnPage: "2m 34s"
          }
        },
      });
    } else if (type === "bounceRate") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Bounce Rate",
          data: {
            rate: 42.5,
            trend: -2.1,
            goal: 35.0,
            improvement: "Good"
          }
        },
      });
    } else if (type === "sessionDuration") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Session Duration",
          data: {
            average: "4m 23s",
            median: "2m 45s",
            trend: "+12%",
            goal: "5m 0s"
          }
        },
      });
    } else if (type === "salesMetrics") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Sales Metrics",
          data: {
            totalSales: 125000,
            orders: 1395,
            avgOrderValue: 89.60,
            growth: 15.3
          }
        },
      });
    } else if (type === "profitMargin") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Profit Margin",
          data: {
            margin: 23.5,
            revenue: 125000,
            costs: 95625,
            profit: 29375
          }
        },
      });
    } else if (type === "customerSatisfaction") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Customer Satisfaction",
          data: {
            score: 4.6,
            reviews: 1250,
            positive: 89,
            negative: 11
          }
        },
      });
    } else if (type === "orderValue") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Average Order Value",
          data: {
            value: 89.60,
            trend: "+8.5%",
            goal: 95.00,
            currency: "USD"
          }
        },
      });
    } else if (type === "customerRetention") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Customer Retention",
          data: {
            rate: 78.5,
            period: "30 days",
            returning: 8920,
            total: 11350
          }
        },
      });
    } else if (type === "marketShare") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Market Share",
          data: {
            share: 12.5,
            totalMarket: 1000000,
            ourRevenue: 125000,
            competitors: 8
          }
        },
      });
    } else if (type === "serverStatus") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Server Status",
          data: {
            status: "Online",
            uptime: "99.9%",
            responseTime: "45ms",
            lastCheck: "2 min ago"
          }
        },
      });
    } else if (type === "cpuUsage") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "CPU Usage",
          data: {
            usage: 65,
            cores: 8,
            temperature: 45,
            load: "Medium"
          }
        },
      });
    } else if (type === "memoryUsage") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Memory Usage",
          data: {
            used: 8.5,
            total: 16,
            percentage: 53,
            available: 7.5
          }
        },
      });
    } else if (type === "networkTraffic") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Network Traffic",
          data: {
            incoming: "125 Mbps",
            outgoing: "89 Mbps",
            connections: 1250,
            bandwidth: "75%"
          }
        },
      });
    } else if (type === "diskSpace") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Disk Space",
          data: {
            used: 450,
            total: 1000,
            percentage: 45,
            available: 550
          }
        },
      });
    } else if (type === "uptime") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "System Uptime",
          data: {
            uptime: "99.9%",
            lastRestart: "45 days ago",
            totalUptime: "720 hours",
            status: "Stable"
          }
        },
      });
    } else if (type === "activeUsers") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Active Users",
          data: {
            current: 8920,
            peak: 12500,
            trend: "+15%",
            period: "Last 24h"
          }
        },
      });
    } else if (type === "userActivity") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "User Activity",
          data: {
            total: 15600,
            unique: 8920,
            avgDuration: "4m 23s",
            pagesPerSession: 3.2
          }
        },
      });
    } else if (type === "deviceUsage") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Device Usage",
          chartData: JSON.stringify({
            labels: ["Desktop", "Mobile", "Tablet"],
            datasets: [
              {
                data: [55, 35, 10],
                backgroundColor: [
                  "rgba(59, 130, 246, 0.8)",
                  "rgba(34, 197, 94, 0.8)",
                  "rgba(168, 85, 247, 0.8)",
                ]
              }
            ]
          })
        },
      });
    } else if (type === "geographicData") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Geographic Data",
          data: {
            topCountry: "United States",
            topCity: "New York",
            countries: 45,
            languages: 12
          }
        },
      });
    } else if (type === "referralSources") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Referral Sources",
          data: {
            likes: 12500,
            shares: 3200,
            comments: 890,
            reach: 45000
          }
        },
      });
    } else if (type === "emailMetrics") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Email Metrics",
          data: {
            sent: 25000,
            opened: 18750,
            clicked: 3750,
            openRate: 75
          }
        },
      });
    } else if (type === "errorRate") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Error Rate",
          data: {
            rate: 0.5,
            errors: 125,
            requests: 25000,
            status: "Good"
          }
        },
      });
    } else if (type === "performanceMetrics") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Performance",
          data: {
            loadTime: "1.2s",
            responseTime: "45ms",
            throughput: "1250 req/s",
            status: "Optimal"
          }
        },
      });
    } else if (type === "weatherWidget") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Weather",
          data: {
            temperature: 22,
            condition: "Sunny",
            humidity: 65,
            location: "New York"
          }
        },
      });
    } else if (type === "temperature") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Temperature",
          data: {
            current: 22,
            min: 15,
            max: 28,
            unit: "°C"
          }
        },
      });
    } else if (type === "humidity") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Humidity",
          data: {
            level: 65,
            comfort: "Comfortable",
            trend: "Stable",
            unit: "%"
          }
        },
      });
    } else if (type === "airQuality") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Air Quality",
          data: {
            index: 45,
            quality: "Good",
            pm25: 12,
            pm10: 25
          }
        },
      });
    } else if (type === "energyConsumption") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Energy Usage",
          data: {
            current: 125,
            daily: 3000,
            monthly: 90000,
            unit: "kWh"
          }
        },
      });
    } else if (type === "carbonFootprint") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Carbon Footprint",
          data: {
            emissions: 1250,
            unit: "kg CO2",
            trend: "-5%",
            goal: 1000,
            offset: 250
          }
        },
      });
    } else if (type === "systemAlerts") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "System Alerts",
          data: {
            critical: 2,
            warning: 5,
            info: 12,
            status: "Stable"
          }
        },
      });
    } else if (type === "securityAlerts") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Security Alerts",
          data: {
            status: "Secure",
            threats: 0,
            blocked: 156,
            lastScan: "2 min ago"
          }
        },
      });
    } else if (type === "performanceAlerts") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Performance Alerts",
          data: {
            responseTime: "45ms",
            errorRate: "0.2%",
            throughput: "1,250 req/s",
            status: "Optimal"
          }
        },
      });
    } else if (type === "databaseAlerts") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Database Alerts",
          data: {
            connections: 125,
            queriesPerSecond: 450,
            slowQueries: 3,
            status: "Healthy"
          }
        },
      });
    } else if (type === "backupStatus") {
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "Backup Status",
          data: {
            status: "Success",
            lastBackup: "2 hours ago",
            size: "2.5 GB",
            nextBackup: "22 hours"
          }
        },
      });
    } else {
      // Generic fallback for any other widget type
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: uuidv4(),
          type,
          x: position.x,
          y: position.y,
          width: defaultWidth,
          height: defaultHeight,
          title: "",
          data: {}
        }
      });
    }
  };

  const handleDragStart = (e, type) => {
    e.dataTransfer.setData("application/json", JSON.stringify({ type }));
    e.dataTransfer.effectAllowed = "copy";
  };

  const widgetCategories = [
    {
      title: "Text & Content",
      widgets: [
        { type: "text", label: "Text Widget", icon: FileText, color: "bg-blue-500" },
        { type: "heading", label: "Heading", icon: Type, color: "bg-blue-600" },
      ]
    },
    {
      title: "Charts & Data",
      widgets: [
        { type: "chart", label: "Bar Chart", icon: BarChart3, color: "bg-green-500" },
        { type: "lineChart", label: "Line Chart", icon: LineChart, color: "bg-green-600" },
        { type: "pieChart", label: "Pie Chart", icon: PieChart, color: "bg-green-700" },
        { type: "areaChart", label: "Area Chart", icon: AreaChart, color: "bg-green-800" },
        { type: "table", label: "API Data Table", icon: Table, color: "bg-purple-500" },
        { type: "dataCounter", label: "Live Counter", icon: TrendingUp, color: "bg-orange-500" },
        { type: "dataGauge", label: "Performance Gauge", icon: Gauge, color: "bg-red-500" },
        { type: "counter", label: "Static Counter", icon: TrendingUp, color: "bg-orange-400" },
        { type: "gauge", label: "Static Gauge", icon: Gauge, color: "bg-red-400" },
        { type: "progress", label: "Progress", icon: Activity, color: "bg-cyan-600" },
      ]
    },
    {
      title: "Media",
      widgets: [
        { type: "image", label: "Image / Logo", icon: Image, color: "bg-indigo-500" },
      ]
    },
    {
      title: "Layout",
      widgets: [
        { type: "divider", label: "Divider", icon: Minus, color: "bg-gray-400" },
        { type: "spacer", label: "Spacer", icon: Square, color: "bg-gray-300" },
      ]
    }
  ];

  const displayedCategories = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return widgetCategories;
    const filtered = widgetCategories
      .map((category) => ({
        ...category,
        widgets: category.widgets.filter((w) =>
          (w.label || "").toLowerCase().includes(query) || (w.type || "").toLowerCase().includes(query)
        ),
      }))
      .filter((c) => c.widgets.length > 0);
    return filtered;
  }, [widgetCategories, searchTerm]);

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col h-full min-h-0">
      <Card className="border-0 shadow-none rounded-none h-full flex flex-col min-h-0">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">Widgets</CardTitle>
            {state.widgets.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearCanvas}
                className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                title="Clear all widgets"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
        </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search widgets..."
              className="pl-9 h-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        </CardHeader>
        
        <CardContent className="flex-1 min-h-0 overflow-y-auto space-y-4 sidebar-scrollbar">
          {displayedCategories.length === 0 ? (
            <div className="text-sm text-muted-foreground">No widgets found</div>
          ) : (
            displayedCategories.map((category) => (
              <div key={category.title} className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  {category.title}
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {category.widgets.map((widget) => {
                    const IconComponent = widget.icon;
                    return (
                      <Button
                        key={widget.type}
                        variant="outline"
                        size="sm"
                        className="justify-start h-auto p-3 cursor-grab active:cursor-grabbing group hover:bg-accent"
            draggable
                        onDragStart={(e) => handleDragStart(e, widget.type)}
                        onClick={() => addWidget(widget.type)}
                      >
                        <div className="flex items-center gap-3 w-full min-w-0">
                          <div className={`p-2 rounded-md ${widget.color} text-white flex-shrink-0`}>
                            <IconComponent className="h-4 w-4" />
        </div>
                          <div className="flex-1 text-left min-w-0">
                            <div className="font-medium text-sm truncate">{widget.label}</div>
                            <div className="text-xs text-muted-foreground truncate">
                              Drag to canvas or click to add
        </div>
        </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                            <Star className="h-3 w-3 text-muted-foreground hover:text-yellow-500" />
      </div>
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
});
