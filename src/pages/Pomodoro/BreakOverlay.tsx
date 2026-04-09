import { Button } from "@/components/ui/button";
import {
  BreakTimeA,
  CurrentLoopA,
  CurrentTimeLeftA,
  PomodoroStatusA,
} from "@/store/breakStore";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useInterval } from "ahooks";
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { useAtom, useSetAtom } from "jotai";
import { useEffect, useState } from "react";
import { Coffee, Play } from "lucide-react";
import { Progress } from "@/components/ui/progress";

dayjs.extend(duration);

const BreakOverlay = () => {
  const [breakTime, setBreakTime] = useAtom(BreakTimeA);
  const setCurrentLoop = useSetAtom(CurrentLoopA);
  const setCurrentTimeLeft = useSetAtom(CurrentTimeLeftA);
  const setPomodoroStatus = useSetAtom(PomodoroStatusA);

  const [remainingTime, setRemainingTime] = useState(breakTime * 60);

  // 监听番茄钟页面发送的事件
  useEffect(() => {
    const unlisten = listen<{ breakTime: number }>("showBreakOverlay", (event) => {
      console.log("休息时间设置:", event.payload.breakTime);
      setBreakTime(event.payload.breakTime);
      setRemainingTime(event.payload.breakTime * 60);
    });

    return () => {
      unlisten.then(fn => fn());
    };
  }, [setBreakTime]);

  // 当 breakTime 变化时更新剩余时间
  useEffect(() => {
    setRemainingTime(breakTime * 60);
  }, [breakTime]);

  // 倒计时
  useInterval(() => {
    if (remainingTime > 0) {
      setRemainingTime(prev => prev - 1);
    }
  }, 1000);

  // 结束休息
  const endBreak = async () => {
    setPomodoroStatus("专注中");
    setCurrentLoop(prev => prev + 1);
    try {
      await invoke("set_always_on_top", { alwaysOnTop: false });
    } catch (error) {
      console.error("关闭置顶失败:", error);
    }
    // 关闭当前窗口
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow().close();
  };

  // 推迟5分钟后继续专注
  const postponeBreak = async () => {
    setPomodoroStatus("专注中");
    setCurrentTimeLeft(5);
    try {
      await invoke("set_always_on_top", { alwaysOnTop: false });
    } catch (error) {
      console.error("关闭置顶失败:", error);
    }
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow().close();
  };

  // 计算进度
  const progress = breakTime > 0
    ? Math.max(0, Math.min(100, ((breakTime * 60 - remainingTime) / (breakTime * 60)) * 100))
    : 0;

  return (
    <div className="w-full h-screen bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
      <div className="max-w-md w-full mx-4 rounded-2xl p-8 text-center text-white">
        {/* 休息图标 */}
        <div className="mb-6">
          <div className="w-20 h-20 mx-auto bg-white/20 rounded-full flex items-center justify-center">
            <Coffee className="w-10 h-10" />
          </div>
        </div>

        {/* 标题 */}
        <h2 className="text-3xl font-bold mb-2">休息时间</h2>
        <p className="text-white/80 mb-8">站起来动一动，让眼睛休息一下</p>

        {/* 进度条 */}
        <div className="relative h-3 bg-white/30 rounded-full mb-8 overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full bg-white rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* 时间显示 */}
        <div className="text-6xl font-bold mb-8">
          {dayjs.duration(remainingTime, "seconds").format("mm:ss")}
        </div>

        {/* 操作按钮 */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            onClick={postponeBreak}
            variant="secondary"
            className="flex-1 min-w-[140px] bg-white/20 hover:bg-white/30 text-white border-0"
          >
            <Play className="w-4 h-4 mr-2" />
            5分钟后继续
          </Button>
          <Button
            onClick={endBreak}
            className="flex-1 min-w-[140px] bg-white text-green-600 hover:bg-white/90"
          >
            继续专注
          </Button>
        </div>

        {/* 底部提示 */}
        <p className="mt-8 text-sm text-white/60">
          💡 建议：看看窗外，让眼睛放松一下
        </p>
      </div>
    </div>
  );
};

export default BreakOverlay;
