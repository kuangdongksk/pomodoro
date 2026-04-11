import { Timer } from "@/components/Timer";
import { ITimerRef, TimerStatus } from "@/components/Timer/types";
import { NumberAdjuster } from "@/components/NumberAdjuster";
import { MonitorSelector } from "@/components/MonitorSelector";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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

export type TPomodoroStatus = "准备就绪" | "专注中" | "暂停中" | "休息中";

// const invoke = window.__TAURI__.core.invoke;
invoke<MonitorListResult>("get_monitors");
console.log(`🚀 ~ invoke<MonitorListResult>("get_monitors"):`, invoke<MonitorListResult>("get_monitors"))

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

  // 刷新显示器列表
  const refreshMonitors = useCallback(async () => {
    console.log("refreshMonitors 被调用");

    // 检查是否在 Tauri 环境中
    // if (!window.__TAURI__) {
    //   toast.info("当前环境不支持显示器管理");
    //   return;
    // }

    try {
      console.log("开始获取显示器列表...");

      // 使用 Rust 后端获取所有显示器
      const result = await invoke<MonitorListResult>("get_monitors");

      console.log("refreshMonitors: 从 Rust 获取到的显示器列表:", result);

      if (result.monitors.length === 0) {
        toast.error("未找到任何显示器");
        return;
      }

      setMonitors(result);
      toast.success(`显示器列表已刷新，共 ${result.monitors.length} 个显示器`);
    } catch (error) {
      console.error("刷新显示器失败:", error);
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      console.error("刷新显示器失败详情:", errorMessage);
      toast.error(`刷新显示器失败: ${errorMessage}`);
    }
  }, [setMonitors]);

  // 确保计时器页面不置顶
  useEffect(() => {
    if (!window.__TAURI__) return;
    const disableAlwaysOnTop = async () => {
      try {
        const { getCurrentWindow } = await import("@tauri-apps/api/window");
        const window = getCurrentWindow();
        await window.setAlwaysOnTop(false);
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
      if (!window.__TAURI__) return;

      try {
        // 使用 Tauri API 获取窗口并居中
        const { getCurrentWindow } = await import("@tauri-apps/api/window");
        const window = getCurrentWindow();

        // 先居中窗口
        await window.center();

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
    if (window.__TAURI__) {
      try {
        // 使用 Tauri 通知插件
        const { isPermissionGranted, requestPermission } =
          await import("@tauri-apps/plugin-notification");
        let permission = await isPermissionGranted();
        if (!permission) {
          const result = await requestPermission();
          permission = result === "granted";
        }
        if (permission) {
          const { sendNotification } =
            await import("@tauri-apps/plugin-notification");
          sendNotification({
            title: "专注时间结束",
            body: `已完成一个番茄钟，开始休息 ${breakTime} 分钟吧！`,
          });
        }
      } catch (error) {
        console.error("显示通知失败:", error);
      }

      try {
        // 动态导入 WebviewWindow
        const { WebviewWindow } = await import("@tauri-apps/api/webviewWindow");

        // 获取或创建休息窗口
        const breakWindow = await WebviewWindow.getByLabel("break_overlay");

        if (breakWindow) {
          // 窗口已存在，显示并聚焦
          await breakWindow.show();
          await breakWindow.setFocus();
        } else {
          // 创建新的休息窗口
          const newWindow = new WebviewWindow("break_overlay", {
            url: "/break",
            width: 600,
            height: 500,
            resizable: false,
            decorations: false,
            alwaysOnTop: true,
            skipTaskbar: true,
            center: true,
          });

          // 等待窗口创建完成
          await new Promise((resolve) => setTimeout(resolve, 200));

          // 显示窗口
          await newWindow.show();
          await newWindow.setFocus();
        }

        // 发送休息时间数据
        await emit("showBreakOverlay", { breakTime });

        // 如果用户选择了特定显示器，移动窗口到该显示器
        if (selectedMonitor) {
          try {
            // 简单地居中窗口
            const { getCurrentWindow } = await import("@tauri-apps/api/window");
            const window = getCurrentWindow();
            await window.center();
          } catch (error) {
            console.error("移动窗口到显示器失败:", error);
          }
        }

        // 确保窗口置顶
        try {
          const { getCurrentWindow } = await import("@tauri-apps/api/window");
          const window = getCurrentWindow();
          await window.setAlwaysOnTop(true);
        } catch (error) {
          console.error("设置置顶失败:", error);
        }
      } catch (error) {
        console.error("打开休息窗口失败:", error);
        toast.error("打开休息窗口失败");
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
        return "text-fuchsia-400/80 dark:text-fuchsia-300/75";
      case "休息中":
        return "text-cyan-400/80 dark:text-cyan-300/75";
      default:
        return "text-violet-400/80 dark:text-violet-300/75";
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
          <span>提示：休息时会自动置顶显示</span>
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
              onRefresh={refreshMonitors}
              disabled={isConfigDisabled}
              refreshDisabled={false}
            />
          </CardContent>
        </Card>

        {/* 右侧：计时器 */}
        <Timer
          className="flex-1"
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
        />
      </CardContent>
    </Card>
  );
};

export default Pomodoro;
