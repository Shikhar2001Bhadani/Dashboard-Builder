import { useDashboard } from "../context/DashboardContext";
import { getCurrentThemeColors } from "../utils/themeUtils.js";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { saveDashboardAsImage } from "../lib/utils.js";
import { 
  Sun, 
  Moon, 
  Palette, 
  Settings, 
  Download, 
  Upload, 
  Share2, 
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  RotateCcw,
  Save,
  Undo,
  Redo,
  Image
} from "lucide-react";
import { useActiveUsers } from "../context/ActiveUsersContext";
import { fetchSampleCompanyData, fetchCompanyDataset, getCompanyInfo } from "../services/sampleDataService.js";

export default function Header() {
  const { state, dispatch } = useDashboard();
  const { activeUsersCount } = useActiveUsers();
  const themeColors = getCurrentThemeColors(state.seasonalTheme, state.theme === "dark");

  const toggleTheme = () => {
    dispatch({
      type: "SET_THEME",
      payload: state.theme === "dark" ? "light" : "dark",
    });
  };

  const toggleSeasonalTheme = () => {
    dispatch({
      type: "SET_SEASONAL_THEME",
      payload: !state.seasonalTheme,
    });
  };

  const handleCompanyChange = async (e) => {
    const company = e.target.value;
    dispatch({ type: "SET_COMPANY", payload: company });
    try {
      // Build an auto layout with non-overlapping default positions
      const ds = await fetchCompanyDataset(company);
      const info = getCompanyInfo(company);
      const widgets = [
        {
          id: `heading-${company}`,
          type: "heading",
          x: 40,
          y: 40,
          width: 500,
          height: 80,
          heading: `${info.name} Dashboard`,
          headingSize: "h2"
        },
        {
          id: `text-${company}`,
          type: "text",
          x: 40,
          y: 140,
          width: 520,
          height: 140,
          heading: "About",
          content: `${info.description}\n${info.website}`
        },
        {
          id: `pie-${company}`,
          type: "pieChart",
          x: 600,
          y: 40,
          width: 380,
          height: 280,
          chartTitle: "Products by Category",
          chartData: JSON.stringify({ labels: ds.categoryLabels, datasets: [{ data: ds.categoryCounts }] })
        },
        {
          id: `bar-${company}`,
          type: "chart",
          x: 40,
          y: 320,
          width: 520,
          height: 320,
          chartTitle: "Top by Price",
          chartData: JSON.stringify({ labels: ds.topPriceLabels, datasets: [{ label: "Price", data: ds.topPrices }] })
        },
        {
          id: `line-${company}`,
          type: "lineChart",
          x: 600,
          y: 340,
          width: 380,
          height: 300,
          chartTitle: "Avg Rating by Category",
          chartData: JSON.stringify({ labels: ds.avgRatingLabels, datasets: [{ label: "Avg Rating", data: ds.avgRatingValues }] })
        },
        {
          id: `area-${company}`,
          type: "areaChart",
          x: 1000,
          y: 40,
          width: 420,
          height: 300,
          title: "Category Price Sum",
          chartData: JSON.stringify(ds.categoryPriceLabels.map((name, i) => ({ name, value: ds.categoryPriceSums[i] })))
        },
        {
          id: `kpi-${company}`,
          type: "counter",
          x: 1000,
          y: 360,
          width: 220,
          height: 160,
          label: "Products",
          count: ds.metrics.totalProducts
        },
        {
          id: `gauge-${company}`,
          type: "gauge",
          x: 1240,
          y: 360,
          width: 180,
          height: 160,
          value: Math.round(ds.metrics.avgRating * 20),
          max: 100
        },
        {
          id: `table-${company}`,
          type: "table",
          x: 40,
          y: 660,
          width: 1380,
          height: 320,
          columns: ["Metric", "Value"],
          rows: [
            ["Average Price", `$${ds.metrics.avgPrice}`],
            ["Average Rating", `${ds.metrics.avgRating}`],
            ["Categories", `${ds.categoryLabels.length}`]
          ]
        }
      ];
      dispatch({ type: "SET_LAYOUT", payload: widgets });
    } catch (err) {
      console.error(err);
    }
  };

  const exportDashboard = () => {
    const dashboardData = {
      widgets: state.widgets,
      theme: state.theme,
      seasonalTheme: state.seasonalTheme,
    };
    const dataStr = JSON.stringify(dashboardData);
    const encodedData = btoa(dataStr);
    const shareUrl = `${window.location.origin}${window.location.pathname}?data=${encodedData}`;
    
    if (navigator.share) {
      navigator.share({
        title: "Dashboard",
        text: "Check out this dashboard!",
        url: shareUrl,
      });
    } else {
      navigator.clipboard.writeText(shareUrl);
      alert("Dashboard URL copied to clipboard!");
    }
  };

  const importDashboard = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target.result);
            dispatch({ type: "IMPORT_DASHBOARD", payload: data });
          } catch (error) {
            console.error("Error importing dashboard:", error);
            alert("Error importing dashboard. Please check the file format.");
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const shareDashboard = () => {
    const dashboardData = {
      widgets: state.widgets,
      theme: state.theme,
      seasonalTheme: state.seasonalTheme,
    };
    const dataStr = JSON.stringify(dashboardData);
    const encodedData = btoa(dataStr);
    const shareUrl = `${window.location.origin}${window.location.pathname}?data=${encodedData}`;
    
    if (navigator.share) {
      navigator.share({
        title: "Dashboard",
        text: "Check out this dashboard!",
        url: shareUrl,
      });
    } else {
      navigator.clipboard.writeText(shareUrl);
      alert("Dashboard URL copied to clipboard!");
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const resetDashboard = () => {
    if (window.confirm("Are you sure you want to reset the dashboard? This will clear all widgets.")) {
      dispatch({ type: "CLEAR_CANVAS" });
    }
  };

  const saveDashboard = () => {
    const dashboardData = {
      widgets: state.widgets,
      theme: state.theme,
      seasonalTheme: state.seasonalTheme,
    };
    localStorage.setItem("dashboard-save", JSON.stringify(dashboardData));
    alert("Dashboard saved locally!");
  };

  const loadSavedDashboard = () => {
    const saved = localStorage.getItem("dashboard-save");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        dispatch({ type: "IMPORT_DASHBOARD", payload: data });
        alert("Dashboard loaded from local storage!");
      } catch (error) {
        console.error("Error loading saved dashboard:", error);
        alert("Error loading saved dashboard.");
      }
    } else {
      alert("No saved dashboard found.");
    }
  };

  const loadSampleData = async () => {
    try {
      const data = await fetchSampleCompanyData();
      // Create or update a few widgets with this data
      const idSuffix = Math.random().toString(36).slice(2, 7);
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: `pie-${idSuffix}`,
          type: "pieChart",
          x: 80,
          y: 80,
          width: 360,
          height: 280,
          chartTitle: "Products by Category",
          chartData: JSON.stringify({
            labels: data.categoryLabels,
            datasets: [{ data: data.categoryCounts }]
          })
        }
      });
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: `bar-${idSuffix}`,
          type: "chart",
          x: 480,
          y: 80,
          width: 420,
          height: 300,
          chartTitle: "Top 5 by Price",
          chartData: JSON.stringify({
            labels: data.topPriceLabels,
            datasets: [{ label: "Price", data: data.topPrices }]
          })
        }
      });
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: `line-${idSuffix}`,
          type: "lineChart",
          x: 80,
          y: 420,
          width: 420,
          height: 300,
          chartTitle: "Avg Rating by Category",
          chartData: JSON.stringify({
            labels: data.avgRatingLabels,
            datasets: [{ label: "Rating", data: data.avgRatingValues }]
          })
        }
      });
      dispatch({
        type: "ADD_WIDGET",
        payload: {
          id: `metric-${idSuffix}`,
          type: "userMetrics",
          x: 540,
          y: 420,
          width: 360,
          height: 220,
          title: "Catalog Metrics",
          data: {
            totalUsers: data.metrics.totalProducts,
            activeUsers: Math.round(data.metrics.totalProducts * 0.6),
            newUsers: Math.round(data.metrics.totalProducts * 0.05),
            returningUsers: Math.round(data.metrics.totalProducts * 0.4)
          }
        }
      });
    } catch (e) {
      console.error(e);
      alert("Failed to load sample data. Check your network.");
    }
  };

  const saveDashboardAsImageHandler = async () => {
    try {
      await saveDashboardAsImage('png');
    } catch (error) {
      console.error('Error saving dashboard as image:', error);
      alert('Error saving dashboard as image. Please try again.');
    }
  };

  return (
    <Card className="border-b border-border rounded-none">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-foreground">Dashboard Builder</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>{state.widgets.length} widgets</span>
              <span>•</span>
              <span>{state.theme === "dark" ? "Dark" : "Light"} mode</span>
              {state.seasonalTheme && (
                <>
                  <span>•</span>
                  <span>Seasonal theme</span>
                </>
              )}
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
                <span className="font-medium">{activeUsersCount}</span>
                <span className="hidden sm:inline">online</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Controls */}
            <div className="flex items-center gap-1 border border-border rounded-md p-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                title="Toggle fullscreen"
                onClick={toggleFullscreen}
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
            </div>

            {/* Company Selector */}
            <div className="hidden sm:flex items-center gap-2 border border-border rounded-md p-1">
              <span className="text-xs text-muted-foreground px-2">Company</span>
              <select
                value={state.selectedCompany}
                onChange={handleCompanyChange}
                className="h-8 text-sm bg-transparent outline-none px-2"
                title="Select data source company"
              >
                <option>Amazon</option>
                <option>Flipkart</option>
                <option>Meesho</option>
                <option>Alibaba</option>
              </select>
            </div>

            {/* Save/Load Controls */}
            <div className="flex items-center gap-1 border border-border rounded-md p-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                title="Save dashboard"
                onClick={saveDashboard}
              >
                <Save className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                title="Load saved dashboard"
                onClick={loadSavedDashboard}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                title="Save dashboard as image"
                onClick={saveDashboardAsImageHandler}
              >
                <Image className="h-4 w-4" />
              </Button>
            </div>

            {/* Import/Export Controls */}
            <div className="flex items-center gap-1 border border-border rounded-md p-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                title="Import dashboard"
                onClick={importDashboard}
              >
                <Download className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                title="Export dashboard"
                onClick={exportDashboard}
              >
                <Upload className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                title="Load sample data"
                onClick={loadSampleData}
              >
                <Eye className="h-4 w-4" />
              </Button>
            </div>

            {/* Share Control */}
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              title="Share"
              onClick={shareDashboard}
            >
              <Share2 className="h-4 w-4" />
            </Button>

            {/* Theme Toggle */}
            <div className="flex items-center gap-1 border border-border rounded-md p-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                title="Toggle theme"
                onClick={toggleTheme}
              >
                {state.theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
