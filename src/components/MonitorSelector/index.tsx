import { Monitor, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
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
  return (
    <FieldGroup>
      <Field orientation="vertical" data-disabled={disabled}>
        <FieldLabel>
          <Monitor data-icon="inline-start" />
          显示位置
        </FieldLabel>
        <FieldContent>
          <Select
            value={selectedMonitor || "primary"}
            onValueChange={onMonitorChange}
            disabled={disabled}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="选择显示器" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {monitors.monitors.map((monitor, index) => (
                  <SelectItem
                    key={monitor.name || `monitor-${index}`}
                    value={monitor.name || "primary"}
                  >
                    {monitor.is_primary ? "主显示器" : `显示器 ${index + 1}`}(
                    {monitor.width}x{monitor.height})
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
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
