import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BreakTimeA,
  CurrentLoopA,
  CurrentTimeLeftA,
  LoopTimesA,
  PomodoroStatusA,
} from "@/store/pomodoroStore";
import {
  BreakMessageA,
  CurrentVideoIndexA,
  VideoListA,
  VideoPlayModeA,
} from "@/store/settingsStore";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useInterval } from "ahooks";
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { useAtom, useSetAtom } from "jotai";
import LiquidGlass from "liquid-glass-react";
import { Coffee, Minus, Play, Plus, SkipForward } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

dayjs.extend(duration);

interface BreakOverlayProps {
  defaultBreakTime?: number;
  defaultLoopTimes?: number;
}

const BreakOverlay = (_props?: BreakOverlayProps) => {
  const [breakTime, setBreakTime] = useAtom(BreakTimeA);
  const [loopTimes] = useAtom(LoopTimesA);
  const setCurrentLoop = useSetAtom(CurrentLoopA);
  const setCurrentTimeLeft = useSetAtom(CurrentTimeLeftA);
  const setPomodoroStatus = useSetAtom(PomodoroStatusA);

  // 设置相关
  const [videoList] = useAtom(VideoListA);
  const [videoPlayMode] = useAtom(VideoPlayModeA);
  const [breakMessage] = useAtom(BreakMessageA);
  const [currentVideoIndex, setCurrentVideoIndex] = useAtom(CurrentVideoIndexA);

  const [remainingTime, setRemainingTime] = useState(breakTime * 60);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 获取当前应该播放的视频
  const getCurrentVideo = useCallback(() => {
    if (videoList.length === 0) return null;

    switch (videoPlayMode) {
      case "random":
        return videoList[Math.floor(Math.random() * videoList.length)];
      case "sequential":
        return videoList[currentVideoIndex % videoList.length];
      case "loop":
      default:
        return videoList[0];
    }
  }, [videoList, videoPlayMode, currentVideoIndex]);

  // 更新视频索引（顺序播放时）
  useEffect(() => {
    if (videoPlayMode === "sequential" && videoList.length > 0) {
      setCurrentVideoIndex((prev) => (prev + 1) % videoList.length);
    }
  }, [videoPlayMode, videoList.length, setCurrentVideoIndex]);

  const currentVideoSrc = getCurrentVideo();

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
    const unlisten = listen<{ breakTime: number }>(
      "showBreakOverlay",
      (event) => {
        console.log("休息时间设置:", event.payload.breakTime);
        setBreakTime(event.payload.breakTime);
        setRemainingTime(event.payload.breakTime * 60);
      },
    );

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
    [breakTime, setBreakTime],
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
      ? Math.max(
          0,
          Math.min(
            100,
            ((breakTime * 60 - remainingTime) / (breakTime * 60)) * 100,
          ),
        )
      : 0;

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden "
    >
      {/* 背景 - 视频或森林视频 */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          src={currentVideoSrc || "/forest-bg.mp4"}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        />
        {/* 视频上的遮罩 */}
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* 主内容区域 - 使用 LiquidGlass 组件 */}
      <div className="absolute inset-0 z-10 flex items-center justify-center p-6">
        <div className=" w-2/3 md:w-1/2 lg:w-1/3" style={{ translate: "50%" }}>
          <LiquidGlass
            displacementScale={64}
            blurAmount={0.08}
            saturation={130}
            aberrationIntensity={2}
            elasticity={0.35}
            cornerRadius={48}
            padding="2rem"
            className="w-full max-w-lg"
            mouseContainer={containerRef}
          >
            <div className="flex flex-col items-center">
              {/* 休息图标 */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  {/* 外圈光晕 */}
                  <div className="absolute inset-0 bg-white/30 rounded-full blur-xl" />
                  <div className="relative w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30">
                    <Coffee className="w-10 h-10 text-white drop-shadow-lg" />
                  </div>
                </div>
              </div>

              {/* 标题 */}
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white tracking-tight mb-2 drop-shadow-lg">
                  {breakMessage.title}
                </h2>
                <p className="text-white/80 text-sm drop-shadow-md">
                  {breakMessage.subtitle}
                </p>
              </div>

              {/* 大号计时器 */}
              <div className="text-center mb-8">
                <div className="inline-flex items-baseline text-8xl md:text-9xl font-bold text-white tracking-tighter drop-shadow-xl font-mono">
                  {formatTime(remainingTime)}
                </div>

                {/* 进度条 */}
                <div className="mt-6 relative h-1.5 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
                  <div
                    className="absolute left-0 top-0 h-full bg-white/80 rounded-full transition-all duration-1000 ease-linear backdrop-blur-sm"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* 配置区域 */}
              <div className="grid grid-cols-2 gap-4 mb-8 w-full max-w-xs">
                {/* 休息分钟数 */}
                <div className="space-y-2">
                  <label className="text-xs text-white/70 uppercase tracking-wider text-center block">
                    休息分钟
                  </label>
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => adjustBreakTime(-1)}
                      className="h-9 w-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 backdrop-blur-sm"
                    >
                      <Minus className="w-4 h-4 text-white" />
                    </Button>
                    <div className="w-16 h-11 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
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
                        bg-transparent border-0 text-white
                        focus-visible:ring-0 focus-visible:ring-offset-0
                        placeholder:text-white/50
                        [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
                      "
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => adjustBreakTime(1)}
                      className="h-9 w-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 backdrop-blur-sm"
                    >
                      <Plus className="w-4 h-4 text-white" />
                    </Button>
                  </div>
                </div>

                {/* 循环次数 */}
                <div className="space-y-2">
                  <label className="text-xs text-white/70 uppercase tracking-wider text-center block">
                    循环次数
                  </label>
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled
                      className="h-9 w-9 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm opacity-50"
                    >
                      <Minus className="w-4 h-4 text-white/50" />
                    </Button>
                    <div className="w-16 h-11 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
                      <span className="text-lg font-semibold text-white">
                        {loopTimes}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled
                      className="h-9 w-9 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm opacity-50"
                    >
                      <Plus className="w-4 h-4 text-white/50" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
                <Button
                  onClick={postponeBreak}
                  className="flex-1 h-12 font-medium bg-white/20 hover:bg-white/30 border border-white/30 backdrop-blur-sm text-white rounded-2xl"
                >
                  <Play className="w-4 h-4 mr-2" />
                  稍后继续
                </Button>
                <Button
                  onClick={endBreak}
                  className="flex-1 h-12 font-semibold bg-white/25 hover:bg-white/35 border border-white/30 backdrop-blur-sm text-white rounded-2xl"
                >
                  <SkipForward className="w-4 h-4 mr-2" />
                  继续专注
                </Button>
              </div>

              {/* 底部提示 */}
              <div className="mt-6 text-center">
                <p className="text-xs text-white/60 drop-shadow-md">
                  {breakMessage.tip}
                </p>
              </div>
            </div>
          </LiquidGlass>
        </div>
      </div>
    </div>
  );
};

export default BreakOverlay;
