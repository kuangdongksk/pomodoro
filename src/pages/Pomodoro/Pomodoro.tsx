import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Timer, TimerStatus, ITimerRef } from "@/components/Timer";
import {
  FocusTimeA,
  BreakTimeA,
  LoopTimesA,
  CurrentLoopA,
  CurrentTimeLeftA,
  PomodoroStatusA,
  SelectedMonitorA,
  MonitorsA,
  todayStatsAtom,
  StatsA,
  MonitorListResult,
} from "@/store/pomodoroStore";
import { invoke } from "@tauri-apps/api/core";
import { emit } from "@tauri-apps/api/event";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";
import { Monitor, BarChart3, Minus, Plus, Settings } from "lucide-react";
import { Link } from "react-router-dom";

export type TPomodoroStatus = "准备就绪" | "专注中" | "暂停中" | "休息中";

const Pomodoro = () => {
  // 状态
  const focusTime = useAtomValue(FocusTimeA);
  const breakTime = useAtomValue(BreakTimeA);
  const loopTimes = useAtomValue(LoopTimesA);
  const [, setCurrentTimeLeft] = useAtom(CurrentTimeLeftA);
  const [currentLoop, setCurrentLoop] = useAtom(CurrentLoopA);
  const [pomodoroStatus, setPomodoroStatus] =
    useAtom<TPomodoroStatus>(PomodoroStatusA);
  const [selectedMonitor, setSelectedMonitor] = useAtom(SelectedMonitorA);
  const [monitors, setMonitors] = useAtom(MonitorsA);
  const todayStats = useAtomValue(todayStatsAtom);
  const setStats = useSetAtom(StatsA);

  // 设置函数
  const setFocusTime = useSetAtom(FocusTimeA);
  const setBreakTime = useSetAtom(BreakTimeA);
  const setLoopTimes = useSetAtom(LoopTimesA);

  // 计时器引用
  const timerRef = useRef<ITimerRef | null>(null);
  const preStateRef = useRef(pomodoroStatus);

  // 加载显示器列表
  const loadMonitors = useCallback(async () => {
    try {
      const result = await invoke<MonitorListResult>("get_monitors");
      setMonitors(result);
      if (!selectedMonitor && result.primary_monitor) {
        setSelectedMonitor(result.primary_monitor);
      }
    } catch (error) {
      console.error("加载显示器失败:", error);
    }
  }, [setMonitors, setSelectedMonitor, selectedMonitor]);

  useEffect(() => {
    loadMonitors();
  }, [loadMonitors]);

  // 确保计时器页面不置顶
  useEffect(() => {
    const disableAlwaysOnTop = async () => {
      try {
        await invoke("set_always_on_top", { alwaysOnTop: false });
      } catch (error) {
        console.error("关闭置顶失败:", error);
      }
    };
    disableAlwaysOnTop();
  }, []);

  // 移动到指定显示器
  const handleMonitorChange = useCallback(
    async (monitorName: string) => {
      setSelectedMonitor(monitorName);
      try {
        await invoke("center_window_on_monitor", {
          monitorName,
          window: null,
        });
        toast.success("已切换到目标显示器");
      } catch (error) {
        console.error("切换显示器失败:", error);
        toast.error("切换显示器失败");
      }
    },
    [setSelectedMonitor],
  );

  // 更新今日统计
  const updateTodayStats = useCallback(() => {
    setStats((prev) => {
      const today = new Date().toISOString().split("T")[0];
      const existing = prev.find((s) => s.date === today);
      if (existing) {
        return prev.map((s) =>
          s.date === today
            ? {
                ...s,
                completedPomodoros: s.completedPomodoros + 1,
                totalFocusMinutes: s.totalFocusMinutes + focusTime,
              }
            : s,
        );
      }
      return [
        ...prev,
        {
          date: today,
          completedPomodoros: 1,
          totalFocusMinutes: focusTime,
        },
      ];
    });
  }, [setStats, focusTime]);

  // 显示休息提醒
  const showBreakOverlay = async () => {
    try {
      await invoke("show_notification", {
        title: "专注时间结束",
        body: `已完成一个番茄钟，开始休息 ${breakTime} 分钟吧！`,
      });
    } catch (error) {
      console.error("显示通知失败:", error);
    }
    await emit("showBreakOverlay", { breakTime });
  };

  // 开始番茄钟
  const startTimer = () => {
    if (pomodoroStatus === "准备就绪") {
      setPomodoroStatus("专注中");
      setCurrentLoop(1);
    } else if (pomodoroStatus === "暂停中") {
      setPomodoroStatus(preStateRef.current === "休息中" ? "休息中" : "专注中");
    }
  };

  // 暂停番茄钟
  const pauseTimer = () => {
    if (["专注中", "休息中"].includes(pomodoroStatus)) {
      preStateRef.current = pomodoroStatus;
      setPomodoroStatus("暂停中");
    }
  };

  // 重置番茄钟
  const resetTimer = () => {
    setPomodoroStatus("准备就绪");
    setCurrentLoop(0);
    setCurrentTimeLeft(0);
  };

  // 处理完成事件
  const onComplete = () => {
    if (pomodoroStatus === "专注中") {
      updateTodayStats();
      showBreakOverlay();
      setPomodoroStatus("休息中");
    } else if (pomodoroStatus === "休息中") {
      if (currentLoop < loopTimes) {
        setCurrentLoop((prev) => prev + 1);
        setPomodoroStatus("专注中");
      } else {
        toast.success("所有番茄钟已完成！", {
          description: `今天已完成 ${todayStats.completedPomodoros + 1} 个番茄钟`,
        });
        resetTimer();
      }
    }
  };

  // 映射状态
  const mapPomodoroStatusToTimerStatus = (
    status: TPomodoroStatus,
  ): TimerStatus => {
    switch (status) {
      case "准备就绪":
        return "ready";
      case "专注中":
      case "休息中":
        return "running";
      case "暂停中":
        return "paused";
      default:
        return "ready";
    }
  };

  // 获取当前阶段时间
  const getCurrentPhaseTime = () => {
    return pomodoroStatus === "休息中" ? breakTime * 60 : focusTime * 60;
  };

  // 获取进度颜色
  const getProgressColor = () => {
    switch (pomodoroStatus) {
      case "专注中":
        return "text-red-500 dark:text-red-400";
      case "休息中":
        return "text-green-500 dark:text-green-400";
      default:
        return "text-blue-500 dark:text-blue-400";
    }
  };

  // 处理状态变化
  const handleStatusChange = (status: TimerStatus) => {
    switch (status) {
      case "running":
        startTimer();
        break;
      case "paused":
        pauseTimer();
        break;
      case "ready":
        resetTimer();
        break;
    }
  };

  const isConfigDisabled = pomodoroStatus !== "准备就绪";

  // 数字调整函数
  const adjustFocusTime = (delta: number) => {
    const newTime = Math.max(1, Math.min(120, focusTime + delta));
    setFocusTime(newTime);
  };

  const adjustBreakTime = (delta: number) => {
    const newTime = Math.max(1, Math.min(60, breakTime + delta));
    setBreakTime(newTime);
  };

  const adjustLoopTimes = (delta: number) => {
    const newTime = Math.max(1, Math.min(100, loopTimes + delta));
    setLoopTimes(newTime);
  };

  return (
    <div className="p-6">
      <div className="max-w-5xl mx-auto space-y-6">
          {/* 顶部：统计数据 - 液态玻璃卡片 */}
          <div className="liquid-glass-wrapper liquid-glass-medium rounded-[2.5rem] p-6">
            <div className="liquid-glass-outer" />
            <div className="liquid-glass-highlight" />
            <div className="liquid-glass-sharp" />
            <div className="liquid-glass-reflect" />
            <div className="relative z-[5] flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-foreground/70" />
                  <span className="text-sm text-foreground/70">今日完成</span>
                </div>
                <div className="flex gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-500">
                      {todayStats.completedPomodoros}
                    </div>
                    <div className="text-xs text-foreground/50">番茄钟</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-500">
                      {todayStats.totalFocusMinutes}
                    </div>
                    <div className="text-xs text-foreground/50">专注分钟</div>
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                asChild
                className="liquid-glass-button"
              >
                <Link to="/settings">
                  <Settings className="w-4 h-4 mr-1" />
                  设置
                </Link>
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 左侧：配置 - 液态玻璃卡片 */}
            <div className="liquid-glass-wrapper liquid-glass-medium rounded-[2.5rem] p-6">
              <div className="liquid-glass-outer" />
              <div className="liquid-glass-highlight" />
              <div className="liquid-glass-sharp" />
              <div className="liquid-glass-reflect" />
              <div className="relative z-[5] space-y-6">
                {/* 专注时间 */}
                <div className="space-y-2">
                  <Label className="flex items-center justify-between">
                    <span>专注时间</span>
                    <span className="text-sm text-muted-foreground">分钟</span>
                  </Label>
                  <div className="flex items-center justify-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => adjustFocusTime(-5)}
                      disabled={isConfigDisabled || focusTime <= 5}
                      className="h-10 w-10 rounded-full"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <div className="w-20 h-12 bg-muted/50 rounded-xl flex items-center justify-center border">
                      <Input
                        type="number"
                        min={1}
                        max={120}
                        value={focusTime}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          const clamped = Math.max(1, Math.min(120, val));
                          setFocusTime(clamped);
                        }}
                        disabled={isConfigDisabled}
                        className="
                        w-14 h-8
                        text-center text-lg font-semibold
                        bg-transparent border-0
                        focus-visible:ring-0 focus-visible:ring-offset-0
                        [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
                      "
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => adjustFocusTime(5)}
                      disabled={isConfigDisabled || focusTime >= 120}
                      className="h-10 w-10 rounded-full"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* 休息时间 */}
                <div className="space-y-2">
                  <Label className="flex items-center justify-between">
                    <span>休息时间</span>
                    <span className="text-sm text-muted-foreground">分钟</span>
                  </Label>
                  <div className="flex items-center justify-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => adjustBreakTime(-1)}
                      disabled={isConfigDisabled || breakTime <= 1}
                      className="h-10 w-10 rounded-full"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <div className="w-20 h-12 bg-muted/50 rounded-xl flex items-center justify-center border">
                      <Input
                        type="number"
                        min={1}
                        max={60}
                        value={breakTime}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          const clamped = Math.max(1, Math.min(60, val));
                          setBreakTime(clamped);
                        }}
                        disabled={isConfigDisabled}
                        className="
                        w-14 h-8
                        text-center text-lg font-semibold
                        bg-transparent border-0
                        focus-visible:ring-0 focus-visible:ring-offset-0
                        [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
                      "
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => adjustBreakTime(1)}
                      disabled={isConfigDisabled || breakTime >= 60}
                      className="h-10 w-10 rounded-full"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* 循环次数 */}
                <div className="space-y-2">
                  <Label className="flex items-center justify-between">
                    <span>循环次数</span>
                    <span className="text-sm text-muted-foreground">次</span>
                  </Label>
                  <div className="flex items-center justify-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => adjustLoopTimes(-5)}
                      disabled={isConfigDisabled || loopTimes <= 5}
                      className="h-10 w-10 rounded-full"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <div className="w-20 h-12 bg-muted/50 rounded-xl flex items-center justify-center border">
                      <Input
                        type="number"
                        min={1}
                        max={100}
                        value={loopTimes}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          const clamped = Math.max(1, Math.min(100, val));
                          setLoopTimes(clamped);
                        }}
                        disabled={isConfigDisabled}
                        className="
                        w-14 h-8
                        text-center text-lg font-semibold
                        bg-transparent border-0
                        focus-visible:ring-0 focus-visible:ring-offset-0
                        [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
                      "
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => adjustLoopTimes(5)}
                      disabled={isConfigDisabled || loopTimes >= 100}
                      className="h-10 w-10 rounded-full"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* 显示器选择 */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Monitor className="w-4 h-4" />
                    显示位置
                  </Label>
                  <Select
                    value={selectedMonitor || "primary"}
                    onValueChange={handleMonitorChange}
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
                </div>

                {/* 重新加载显示器按钮 */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadMonitors}
                  className="w-full liquid-glass-button"
                >
                  刷新显示器列表
                </Button>
              </div>
            </div>

            {/* 右侧：计时器 - 液态玻璃卡片 */}
            <div className="liquid-glass-wrapper liquid-glass-medium rounded-[2.5rem] p-6 flex flex-col items-center justify-center min-h-[320px] lg:min-h-0">
              <div className="liquid-glass-outer" />
              <div className="liquid-glass-highlight" />
              <div className="liquid-glass-sharp" />
              <div className="liquid-glass-reflect" />
              <div className="relative z-[5] w-full flex flex-col items-center">
                <Timer
                  status={mapPomodoroStatusToTimerStatus(pomodoroStatus)}
                  initialTime={getCurrentPhaseTime()}
                  progressColor={getProgressColor()}
                  label={pomodoroStatus}
                  subLabel={
                    pomodoroStatus !== "准备就绪"
                      ? `第 ${currentLoop} / ${loopTimes} 轮`
                      : undefined
                  }
                  timerRef={timerRef}
                  onStatusChange={handleStatusChange}
                  onComplete={onComplete}
                  onReset={resetTimer}
                  className="mb-6"
                />

                {/* 状态信息 */}
                <div className="text-center space-y-1">
                  {pomodoroStatus === "专注中" && (
                    <p className="text-red-500 dark:text-red-400">
                      * 专注中 - 请远离手机！
                    </p>
                  )}
                  {pomodoroStatus === "休息中" && (
                    <p className="text-green-500 dark:text-green-400">
                      * 休息中 - 站起来动一动！
                    </p>
                  )}
                  {pomodoroStatus === "暂停中" && (
                    <p className="text-yellow-500 dark:text-yellow-400">
                      * 已暂停
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 底部提示 */}
            <div className="liquid-glass-wrapper liquid-glass-subtle rounded-2xl p-4 text-center">
              <div className="liquid-glass-outer" />
              <div className="liquid-glass-highlight" />
              <div className="relative z-[5] text-sm text-foreground/60">
                <p>* 提示：休息时会自动置顶显示</p>
              </div>
            </div>
          </div>
        </div>
    </div>
  );
};

export default Pomodoro;
