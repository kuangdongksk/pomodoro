import { Monitor, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { MonitorListResult, MonitorInfo } from "@/store/pomodoroStore";
import { useEffect } from "react";

interface MonitorSelectorProps {
  monitors: MonitorListResult;
  selectedMonitor: string[];
  onMonitorChange: (monitorNames: string[]) => void;
  onRefresh: () => void;
  disabled?: boolean;
  refreshDisabled?: boolean;
}

export const MonitorSelector = ({
  monitors,
  selectedMonitor,
  onMonitorChange,
  onRefresh,
  disabled = false,
  refreshDisabled = false,
}: MonitorSelectorProps) => {
  // 初始化：默认选中第一个显示器
  useEffect(() => {
    if (monitors.monitors.length > 0 && selectedMonitor.length === 0) {
      const firstMonitorName = monitors.monitors[0].name || "primary";
      onMonitorChange([firstMonitorName]);
    }
  }, [monitors.monitors, selectedMonitor.length, onMonitorChange]);

  const handleCheckboxChange = (monitorName: string, checked: boolean) => {
    let newSelected: string[];
    if (checked) {
      newSelected = [...selectedMonitor, monitorName];
    } else {
      // 至少保留一个选中
      if (selectedMonitor.length <= 1) {
        return;
      }
      newSelected = selectedMonitor.filter((name) => name !== monitorName);
    }
    onMonitorChange(newSelected);
  };

  const isChecked = (monitorName: string) => {
    return selectedMonitor.includes(monitorName);
  };

  const getMonitorLabel = (monitor: MonitorInfo, index: number) => {
    return monitor.is_primary
      ? "主显示器"
      : `显示器 ${index + 1}`;
  };

  return (
    <FieldGroup>
      <Field orientation="vertical" data-disabled={disabled}>
        <FieldLabel>
          <Monitor data-icon="inline-start" />
          显示位置（可多选）
        </FieldLabel>
        <FieldContent className="space-y-2">
          {monitors.monitors.map((monitor, index) => {
            const monitorName = monitor.name || `monitor-${index}`;
            return (
              <div key={monitorName} className="flex items-center space-x-2">
                <Checkbox
                  id={monitorName}
                  checked={isChecked(monitorName)}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange(monitorName, checked === true)
                  }
                  disabled={disabled}
                />
                <label
                  htmlFor={monitorName}
                  className="text-sm cursor-pointer select-none"
                >
                  {getMonitorLabel(monitor, index)} ({monitor.width}x{monitor.height})
                </label>
              </div>
            );
          })}
        </FieldContent>
      </Field>
      <Button
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={refreshDisabled}
        className="w-full"
      >
        <RotateCw data-icon="inline-start" />
        刷新显示器列表
      </Button>
    </FieldGroup>
  );
};
