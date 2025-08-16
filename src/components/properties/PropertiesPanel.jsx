import React from "react";
import { useDashboard } from "../../context/DashboardContext";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { 
  Trash2, 
  Copy, 
  Settings, 
  Palette, 
  Type, 
  BarChart3, 
  Image, 
  Video, 
  Calendar, 
  Clock, 
  ToggleLeft, 
  Sliders, 
  Minus, 
  Square,
  FileText,
  TrendingUp,
  Gauge,
  Table,
  PieChart,
  LineChart,
  AreaChart
} from "lucide-react";

export default React.memo(function PropertiesPanel() {
  const { state, dispatch } = useDashboard();
  const selectedWidget = state.widgets.find(widget => widget.id === state.selectedWidgetId);

  const updateWidget = (updates) => {
      dispatch({
        type: "UPDATE_WIDGET",
      payload: { id: state.selectedWidgetId, data: updates },
      });
  };

  const deleteWidget = () => {
    if (window.confirm("Are you sure you want to delete this widget?")) {
      dispatch({
        type: "DELETE_WIDGET",
        payload: state.selectedWidgetId,
      });
    }
  };

  const duplicateWidget = () => {
    if (selectedWidget) {
      const newWidget = {
        ...selectedWidget,
        id: crypto.randomUUID(),
        x: selectedWidget.x + 20,
        y: selectedWidget.y + 20,
      };
      dispatch({
        type: "ADD_WIDGET",
        payload: newWidget,
      });
    }
  };

  const getWidgetIcon = (type) => {
    const iconMap = {
      text: FileText,
      heading: Type,
      chart: BarChart3,
      lineChart: LineChart,
      pieChart: PieChart,
      areaChart: AreaChart,
      table: Table,
      counter: TrendingUp,
      gauge: Gauge,
      image: Image,
      video: Video,
      calendar: Calendar,
      clock: Clock,
      toggle: ToggleLeft,
      slider: Sliders,
      divider: Minus,
      spacer: Square,
    };
    return iconMap[type] || Settings;
  };

  const getWidgetTypeLabel = (type) => {
    const labelMap = {
      text: "Text Widget",
      heading: "Heading",
      chart: "Bar Chart",
      lineChart: "Line Chart",
      pieChart: "Pie Chart",
      areaChart: "Area Chart",
      table: "Table",
      counter: "Counter",
      gauge: "Gauge",
      image: "Image",
      video: "Video",
      calendar: "Calendar",
      clock: "Clock",
      toggle: "Toggle",
      slider: "Slider",
      divider: "Divider",
      spacer: "Spacer",
    };
    return labelMap[type] || "Widget";
  };

  if (!selectedWidget) {
    return (
      <div className="w-80 bg-card border-l border-border flex flex-col h-full">
        <Card className="border-0 shadow-none rounded-none h-full">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold">Properties</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">Select a widget to edit its properties</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const IconComponent = getWidgetIcon(selectedWidget.type);

  return (
    <div className="w-80 bg-card border-l border-border flex flex-col h-full">
      <Card className="border-0 shadow-none rounded-none h-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">Properties</CardTitle>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                title="Duplicate widget"
                onClick={duplicateWidget}
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                title="Delete widget"
          onClick={deleteWidget}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
      </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <IconComponent className="h-4 w-4" />
            <span>{getWidgetTypeLabel(selectedWidget.type)}</span>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-y-auto space-y-4">
          {/* Position & Size */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-foreground">Position & Size</h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-muted-foreground">X Position</label>
                <Input
                  type="number"
                  value={selectedWidget.x}
                  onChange={(e) => updateWidget({ x: parseInt(e.target.value) || 0 })}
                  className="h-8 text-sm"
                />
          </div>
              <div>
                <label className="text-xs text-muted-foreground">Y Position</label>
                <Input
                  type="number"
                  value={selectedWidget.y}
                  onChange={(e) => updateWidget({ y: parseInt(e.target.value) || 0 })}
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Width</label>
                <Input
            type="number"
                  value={selectedWidget.width}
                  onChange={(e) => updateWidget({ width: parseInt(e.target.value) || 100 })}
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Height</label>
                <Input
            type="number"
                  value={selectedWidget.height}
                  onChange={(e) => updateWidget({ height: parseInt(e.target.value) || 100 })}
                  className="h-8 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Widget-specific properties */}
          {selectedWidget.type === "text" && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">Content</h3>
              <div>
                <label className="text-xs text-muted-foreground">Text</label>
                <textarea
                  value={selectedWidget.content || ""}
                  onChange={(e) => updateWidget({ content: e.target.value })}
                  className="w-full h-20 p-2 text-sm border border-input rounded-md bg-background resize-none"
                  placeholder="Enter text content..."
                />
              </div>
            </div>
          )}

          {selectedWidget.type === "heading" && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">Heading</h3>
              <div>
                <label className="text-xs text-muted-foreground">Text</label>
                <Input
                  value={selectedWidget.heading || ""}
                  onChange={(e) => updateWidget({ heading: e.target.value })}
                  placeholder="Enter heading text..."
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Size</label>
                <select
                  value={selectedWidget.headingSize || "h2"}
                  onChange={(e) => updateWidget({ headingSize: e.target.value })}
                  className="w-full h-8 text-sm border border-input rounded-md bg-background px-2"
                >
                  <option value="h1">H1 (Large)</option>
                  <option value="h2">H2 (Medium)</option>
                  <option value="h3">H3 (Small)</option>
                </select>
              </div>
            </div>
          )}

          {(selectedWidget.type === "chart" || selectedWidget.type === "lineChart" || selectedWidget.type === "pieChart" || selectedWidget.type === "areaChart") && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">Chart Settings</h3>
              <div>
                <label className="text-xs text-muted-foreground">Title</label>
                <Input
                  value={selectedWidget.chartTitle || ""}
                  onChange={(e) => updateWidget({ chartTitle: e.target.value })}
                  placeholder="Chart title..."
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Data (JSON)</label>
          <textarea
                  value={selectedWidget.chartData || ""}
                  onChange={(e) => updateWidget({ chartData: e.target.value })}
                  className="w-full h-24 p-2 border border-input rounded-md bg-background resize-none font-mono text-xs"
                  placeholder="Enter chart data in JSON format..."
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {selectedWidget.type === "pieChart" && `Format: {"labels": ["Category1", "Category2"], "datasets": [{"data": [30, 70]}]}`}
                  {selectedWidget.type !== "pieChart" && `Format: {"labels": ["Jan", "Feb"], "datasets": [{"label": "Sales", "data": [10, 20]}]}`}
                </p>
              </div>
            </div>
          )}

          {selectedWidget.type === "table" && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">Table Settings</h3>
              <div>
                <label className="text-xs text-muted-foreground">Columns (comma-separated)</label>
                <Input
                  value={selectedWidget.columns?.join(", ") || ""}
                  onChange={(e) => updateWidget({ columns: e.target.value.split(", ").filter(col => col.trim()) })}
                  placeholder="Name, Email, Role"
                  className="h-8 text-sm"
                />
              </div>
            </div>
          )}

          {selectedWidget.type === "counter" && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">Counter Settings</h3>
              <div>
                <label className="text-xs text-muted-foreground">Value</label>
                <Input
                  type="number"
                  value={selectedWidget.count || 0}
                  onChange={(e) => updateWidget({ count: parseInt(e.target.value) || 0 })}
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Label</label>
                <Input
                  value={selectedWidget.label || ""}
                  onChange={(e) => updateWidget({ label: e.target.value })}
                  placeholder="Counter label..."
                  className="h-8 text-sm"
                />
          </div>
          </div>
          )}

          {selectedWidget.type === "gauge" && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">Gauge Settings</h3>
              <div>
                <label className="text-xs text-muted-foreground">Value</label>
                <Input
            type="number"
                  value={selectedWidget.value || 0}
                  onChange={(e) => updateWidget({ value: parseInt(e.target.value) || 0 })}
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Max Value</label>
                <Input
            type="number"
                  value={selectedWidget.max || 100}
                  onChange={(e) => updateWidget({ max: parseInt(e.target.value) || 100 })}
                  className="h-8 text-sm"
                />
              </div>
            </div>
          )}

          {selectedWidget.type === "image" && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">Image Settings</h3>
              <div>
                <label className="text-xs text-muted-foreground">Image URL</label>
                <Input
                  value={selectedWidget.src || ""}
                  onChange={(e) => updateWidget({ src: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Alt Text</label>
                <Input
                  value={selectedWidget.alt || ""}
                  onChange={(e) => updateWidget({ alt: e.target.value })}
                  placeholder="Image description..."
                  className="h-8 text-sm"
                />
              </div>
          </div>
          )}

          {selectedWidget.type === "video" && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">Video Settings</h3>
              <div>
                <label className="text-xs text-muted-foreground">Video URL</label>
                <Input
                  value={selectedWidget.src || ""}
                  onChange={(e) => updateWidget({ src: e.target.value })}
                  placeholder="https://www.youtube.com/embed/..."
                  className="h-8 text-sm"
                />
              </div>
          </div>
          )}

          {selectedWidget.type === "button" && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">Button Settings</h3>
              <div>
                <label className="text-xs text-muted-foreground">Label</label>
                <Input
                  value={selectedWidget.label || ""}
                  onChange={(e) => updateWidget({ label: e.target.value })}
                  placeholder="Button text..."
                  className="h-8 text-sm"
                />
              </div>
            </div>
          )}

          {selectedWidget.type === "toggle" && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">Toggle Settings</h3>
              <div>
                <label className="text-xs text-muted-foreground">Label</label>
                <Input
                  value={selectedWidget.label || ""}
                  onChange={(e) => updateWidget({ label: e.target.value })}
                  placeholder="Toggle label..."
                  className="h-8 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-muted-foreground">Default State</label>
          <input
                  type="checkbox"
                  checked={selectedWidget.value || false}
                  onChange={(e) => updateWidget({ value: e.target.checked })}
                  className="rounded border-input"
                />
              </div>
          </div>
          )}

          {selectedWidget.type === "slider" && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">Slider Settings</h3>
              <div>
                <label className="text-xs text-muted-foreground">Min Value</label>
                <Input
            type="number"
                  value={selectedWidget.min || 0}
                  onChange={(e) => updateWidget({ min: parseInt(e.target.value) || 0 })}
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Max Value</label>
                <Input
            type="number"
                  value={selectedWidget.max || 100}
                  onChange={(e) => updateWidget({ max: parseInt(e.target.value) || 100 })}
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Default Value</label>
                <Input
            type="number"
                  value={selectedWidget.value || 50}
                  onChange={(e) => updateWidget({ value: parseInt(e.target.value) || 50 })}
                  className="h-8 text-sm"
        />
      </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
});
