import { Timer } from "@/components/Timer";
import { ITimerRef, TimerStatus } from "@/components/Timer/types";
import { NumberAdjuster } from "@/components/NumberAdjuster";
import { MonitorSelector } from "@/components/MonitorSelector";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  BreakTimeA,
  CurrentLoopA,
  CurrentTimeLeftA,
  FocusTimeA,
  LoopTimesA,
  MonitorListResult,
  MonitorsA,
  PomodoroStatusA,
  SelectedMonitorA,
  StatsA,
  todayStatsAtom,
} from "@/store/pomodoroStore";
import { invoke } from "@tauri-apps/api/core";
import { emit } from "@tauri-apps/api/event";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { Settings } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

// 检测是否在 Tauri 环境中运行
const isTauri = () => typeof window !== "undefined" && window.__TAURI__;

export type TPomodoroStatus = "准备就绪" | "专注中" | "暂停中" | "休息中";

const Pomodoro = () => {
  const navigate = useNavigate();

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
    if (!isTauri()) return;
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
    if (!isTauri()) return;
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
      if (!isTauri()) return;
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
    if (isTauri()) {
      try {
        await invoke("show_notification", {
          title: "专注时间结束",
          body: `已完成一个番茄钟，开始休息 ${breakTime} 分钟吧！`,
        });
      } catch (error) {
        console.error("显示通知失败:", error);
      }
      try {
        await emit("showBreakOverlay", { breakTime });
      } catch (error) {
        console.error("发送事件失败:", error);
      }
    }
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
        return "text-rose-500 dark:text-rose-400";
      case "休息中":
        return "text-emerald-500 dark:text-emerald-400";
      default:
        return "text-sky-500 dark:text-sky-400";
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

  return (
    <Card className="w-1/2">
      <CardHeader>
        <div className="relative z-[5] flex items-center justify-between">
          <div className="text-2xl">专注</div>
          <Button className="flex" onClick={() => navigate("/settings")}>
            <Settings className="w-4 h-4 mr-1" />
            设置
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex gap-4">
        {/* 左侧：配置 */}
        <Card className="flex-1">
          <CardContent className="space-y-6">
            <NumberAdjuster
              label="专注时间"
              value={focusTime}
              onChange={setFocusTime}
              min={1}
              max={120}
              step={5}
              unit="分钟"
              disabled={isConfigDisabled}
            />
            <NumberAdjuster
              label="休息时间"
              value={breakTime}
              onChange={setBreakTime}
              min={1}
              max={60}
              step={1}
              unit="分钟"
              disabled={isConfigDisabled}
            />
            <NumberAdjuster
              label="循环次数"
              value={loopTimes}
              onChange={setLoopTimes}
              min={1}
              max={100}
              step={5}
              unit="次"
              disabled={isConfigDisabled}
            />
            <MonitorSelector
              monitors={monitors}
              selectedMonitor={selectedMonitor}
              onMonitorChange={handleMonitorChange}
              onRefresh={loadMonitors}
              disabled={isConfigDisabled}
            />
          </CardContent>
        </Card>

        {/* 右侧：计时器 */}
        <Card className="flex-1">
          <CardContent>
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
                <p className="text-yellow-500 dark:text-yellow-400">* 已暂停</p>
              )}
            </div>
          </CardContent>
        </Card>
      </CardContent>

      <CardFooter>
        <div>* 提示：休息时会自动置顶显示</div>
      </CardFooter>
    </Card>
  );
};

export default Pomodoro;
