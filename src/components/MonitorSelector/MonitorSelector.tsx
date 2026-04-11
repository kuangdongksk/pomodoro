import { Monitor, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MonitorListResult } from "@/store/pomodoroStore";

interface MonitorSelectorProps {
  monitors: MonitorListResult;
  selectedMonitor: string | null;
  onMonitorChange: (monitorName: string) => void;
  onRefresh: () => void;
  disabled?: boolean;
}

export const MonitorSelector = ({
  monitors,
  selectedMonitor,
  onMonitorChange,
  onRefresh,
  disabled = false,
}: MonitorSelectorProps) => {
  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2">
        <Monitor className="w-4 h-4" />
        显示位置
      </Label>
      <Select
        value={selectedMonitor || "primary"}
        onValueChange={onMonitorChange}
        disabled={disabled}
      >
        <SelectTrigger>
          <SelectValue placeholder="选择显示器" />
        </SelectTrigger>
        <SelectContent>
          {monitors.monitors.map((monitor, index) => (
            <SelectItem
              key={monitor.name || `monitor-${index}`}
              value={monitor.name || "primary"}
            >
              {monitor.is_primary
                ? "主显示器"
                : `显示器 ${index + 1}`}
              ({monitor.width}x{monitor.height})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={disabled}
        className="w-full"
      >
        <RotateCw className="w-4 h-4 mr-1" />
        刷新显示器列表
      </Button>
    </div>
  );
};