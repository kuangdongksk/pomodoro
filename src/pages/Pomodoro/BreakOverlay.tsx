import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BreakTimeA,
  LoopTimesA,
  CurrentLoopA,
  CurrentTimeLeftA,
  PomodoroStatusA,
} from "@/store/pomodoroStore";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useInterval } from "ahooks";
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { useAtom, useSetAtom } from "jotai";
import { useEffect, useState, useCallback } from "react";
import { Coffee, Play, SkipForward, Minus, Plus } from "lucide-react";
import videoSrc from "/assets/videos/forest-stream.mp4";

dayjs.extend(duration);

interface BreakOverlayProps {
  defaultBreakTime?: number;
  defaultLoopTimes?: number;
}

const BreakOverlay = ({ defaultBreakTime = 5, defaultLoopTimes = 25 }: BreakOverlayProps) => {
  const [breakTime, setBreakTime] = useAtom(BreakTimeA);
  const [loopTimes] = useAtom(LoopTimesA);
  const setCurrentLoop = useSetAtom(CurrentLoopA);
  const setCurrentTimeLeft = useSetAtom(CurrentTimeLeftA);
  const setPomodoroStatus = useSetAtom(PomodoroStatusA);

  const [remainingTime, setRemainingTime] = useState(breakTime * 60);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);

  // 确保窗口置顶
  useEffect(() => {
    const setAlwaysOnTop = async () => {
      try {
        await invoke("set_always_on_top", { alwaysOnTop: true });
      } catch (error) {
        console.error("设置置顶失败:", error);
      }
    };
    setAlwaysOnTop();
  }, []);

  // 监听番茄钟页面发送的事件
  useEffect(() => {
    const unlisten = listen<{ breakTime: number }>("showBreakOverlay", (event) => {
      console.log("休息时间设置:", event.payload.breakTime);
      setBreakTime(event.payload.breakTime);
      setRemainingTime(event.payload.breakTime * 60);
    });

    return () => {
      unlisten.then((fn) => fn());
    };
  }, [setBreakTime]);

  // 当 breakTime 变化时更新剩余时间
  useEffect(() => {
    setRemainingTime(breakTime * 60);
  }, [breakTime]);

  // 倒计时
  useInterval(() => {
    if (remainingTime > 0) {
      setRemainingTime((prev) => prev - 1);
    }
  }, 1000);

  // 调整休息时间
  const adjustBreakTime = useCallback(
    (delta: number) => {
      const newTime = Math.max(1, Math.min(60, breakTime + delta));
      setBreakTime(newTime);
      setRemainingTime(newTime * 60);
    },
    [breakTime, setBreakTime]
  );

  // 结束休息
  const endBreak = async () => {
    setPomodoroStatus("专注中");
    setCurrentLoop((prev) => prev + 1);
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
  const progress =
    breakTime > 0
      ? Math.max(0, Math.min(100, ((breakTime * 60 - remainingTime) / (breakTime * 60)) * 100))
      : 0;

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* 视频背景 */}
      <div className="absolute inset-0 z-0">
        <video
          src={videoSrc}
          autoPlay
          loop
          muted
          playsInline
          onLoadedData={() => setIsVideoLoaded(true)}
          className={`w-full h-full object-cover transition-opacity duration-1000 ${
            isVideoLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
        {/* 视频遮罩 - 增加暗度以突出前景内容 */}
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* 主内容区域 */}
      <div className="relative z-10 flex items-center justify-center min-h-screen p-6">
        {/* 玻璃态卡片 */}
        <div className="w-full max-w-lg">
          <div
            className="
              backdrop-blur-xl
              bg-white/[0.08]
              border border-white/[0.15]
              rounded-[2rem]
              p-8
              shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]
            "
          >
            {/* 休息图标 */}
            <div className="flex justify-center mb-6">
              <div
                className="
                  w-20 h-20
                  bg-white/[0.12]
                  backdrop-blur-md
                  rounded-full
                  flex items-center justify-center
                  border border-white/[0.1]
                  shadow-lg
                "
              >
                <Coffee className="w-10 h-10 text-white/90" />
              </div>
            </div>

            {/* 标题 */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white tracking-tight mb-2">
                休息时间
              </h2>
              <p className="text-white/60 text-sm">站起来动一动，让眼睛休息一下</p>
            </div>

            {/* 大号计时器 */}
            <div className="text-center mb-8">
              <div
                className="
                  inline-flex items-baseline
                  text-8xl md:text-9xl
                  font-bold
                  text-white
                  tracking-tighter
                  drop-shadow-lg
                "
              >
                {formatTime(remainingTime)}
              </div>

              {/* 进度条 */}
              <div className="mt-6 relative h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-400/80 to-teal-400/80 rounded-full transition-all duration-1000 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* 配置区域 - 数字输入框 */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {/* 休息分钟数 */}
              <div className="space-y-2">
                <label className="text-xs text-white/50 uppercase tracking-wider text-center block">
                  休息分钟
                </label>
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => adjustBreakTime(-1)}
                    className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white border-0"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <div className="w-16 h-11 bg-white/[0.1] backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/[0.1]">
                    <Input
                      type="number"
                      min={1}
                      max={60}
                      value={breakTime}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 1;
                        const clamped = Math.max(1, Math.min(60, val));
                        setBreakTime(clamped);
                        setRemainingTime(clamped * 60);
                      }}
                      className="
                        w-12 h-8
                        text-center text-lg font-semibold
                        bg-transparent border-0
                        text-white placeholder:text-white/40
                        focus-visible:ring-0 focus-visible:ring-offset-0
                        [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
                      "
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => adjustBreakTime(1)}
                    className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white border-0"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* 循环次数 */}
              <div className="space-y-2">
                <label className="text-xs text-white/50 uppercase tracking-wider text-center block">
                  循环次数
                </label>
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled
                    className="h-9 w-9 rounded-full bg-white/5 text-white/30 border-0 cursor-not-allowed"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <div className="w-16 h-11 bg-white/[0.1] backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/[0.1]">
                    <span className="text-lg font-semibold text-white">{loopTimes}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled
                    className="h-9 w-9 rounded-full bg-white/5 text-white/30 border-0 cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={postponeBreak}
                variant="ghost"
                className="
                  flex-1 h-12
                  bg-white/[0.08] hover:bg-white/[0.15]
                  text-white/90 hover:text-white
                  border border-white/[0.1]
                  backdrop-blur-md
                  rounded-xl
                  font-medium
                  transition-all duration-200
                "
              >
                <Play className="w-4 h-4 mr-2" />
                稍后继续
              </Button>
              <Button
                onClick={endBreak}
                className="
                  flex-1 h-12
                  bg-white/95 hover:bg-white
                  text-emerald-700
                  font-semibold
                  rounded-xl
                  shadow-lg shadow-black/20
                  transition-all duration-200
                  hover:scale-[1.02] active:scale-[0.98]
                "
              >
                <SkipForward className="w-4 h-4 mr-2" />
                继续专注
              </Button>
            </div>

            {/* 底部提示 */}
            <div className="mt-6 text-center">
              <p className="text-xs text-white/40">
                建议：起身活动一下，眺望远方
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BreakOverlay;
