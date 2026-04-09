import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BreakTimeA,
  LoopTimesA,
  CurrentLoopA,
  CurrentTimeLeftA,
  PomodoroStatusA,
} from "@/store/pomodoroStore";
import {
  VideoListA,
  VideoPlayModeA,
  UseVideoBackgroundA,
  BreakMessageA,
  CurrentVideoIndexA,
} from "@/store/settingsStore";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useInterval } from "ahooks";
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { useAtom, useSetAtom } from "jotai";
import { useEffect, useState, useCallback, useRef } from "react";
import { Coffee, Play, SkipForward, Minus, Plus } from "lucide-react";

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
  const [useVideoBackground] = useAtom(UseVideoBackgroundA);
  const [breakMessage] = useAtom(BreakMessageA);
  const [currentVideoIndex, setCurrentVideoIndex] = useAtom(CurrentVideoIndexA);

  const [remainingTime, setRemainingTime] = useState(breakTime * 60);
  const videoRef = useRef<HTMLVideoElement>(null);

  // 获取当前应该播放的视频
  const getCurrentVideo = useCallback(() => {
    if (videoList.length === 0) return null;
    
    switch (videoPlayMode) {
      case 'random':
        return videoList[Math.floor(Math.random() * videoList.length)];
      case 'sequential':
        return videoList[currentVideoIndex % videoList.length];
      case 'loop':
      default:
        return videoList[0];
    }
  }, [videoList, videoPlayMode, currentVideoIndex]);

  // 更新视频索引（顺序播放时）
  useEffect(() => {
    if (videoPlayMode === 'sequential' && videoList.length > 0) {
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
      {/* 背景 - 视频或动画 */}
      <div className="absolute inset-0 z-0">
        {/* 视频背景 */}
        {useVideoBackground && currentVideoSrc ? (
          <video
            ref={videoRef}
            src={currentVideoSrc}
            autoPlay
            loop={videoPlayMode === 'loop'}
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          /* 动画背景 - 森林溪流主题 */
          <div className="w-full h-full relative overflow-hidden">
            {/* 多层渐变叠加 */}
            <div className="absolute inset-0 bg-gradient-to-b from-emerald-900/90 via-teal-800/80 to-cyan-900/90" />
            
            {/* 动态光斑效果 */}
            <div className="absolute inset-0">
              <div className="absolute w-96 h-96 rounded-full bg-emerald-400/20 blur-3xl animate-float-slow top-10 left-20" />
              <div className="absolute w-80 h-80 rounded-full bg-teal-300/15 blur-3xl animate-float-slower bottom-20 right-10" />
              <div className="absolute w-64 h-64 rounded-full bg-cyan-300/10 blur-3xl animate-float-medium top-1/2 left-1/2 -translate-x-1/2" />
            </div>
            
            {/* 水波纹效果 */}
            <div className="absolute bottom-0 left-0 right-0 h-32">
              <div className="absolute bottom-0 w-full h-16 bg-gradient-to-t from-emerald-900/60 to-transparent" />
              <div className="absolute bottom-0 w-full h-8 bg-gradient-to-t from-teal-800/40 to-transparent animate-wave" />
            </div>
            
            {/* 树叶飘落效果 */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute w-4 h-4 rounded-full bg-emerald-200/30 animate-fall-1" style={{ left: '10%', animationDelay: '0s' }} />
              <div className="absolute w-3 h-3 rounded-full bg-teal-200/20 animate-fall-2" style={{ left: '25%', animationDelay: '2s' }} />
              <div className="absolute w-5 h-5 rounded-full bg-green-200/25 animate-fall-3" style={{ left: '45%', animationDelay: '1s' }} />
              <div className="absolute w-3 h-3 rounded-full bg-lime-200/20 animate-fall-1" style={{ left: '65%', animationDelay: '3s' }} />
              <div className="absolute w-4 h-4 rounded-full bg-emerald-200/30 animate-fall-2" style={{ left: '80%', animationDelay: '0.5s' }} />
              <div className="absolute w-3 h-3 rounded-full bg-cyan-200/25 animate-fall-3" style={{ left: '90%', animationDelay: '2.5s' }} />
            </div>
          </div>
        )}
        
        {/* 遮罩 */}
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* 主内容区域 */}
      <div className="relative z-10 flex items-center justify-center min-h-screen p-6">
        {/* 使用 shadcn Card 组件 */}
        <div className="w-full max-w-lg">
          <div
            className="
              bg-card/80 backdrop-blur-xl
              border-border/50
              rounded-3xl
              p-8
              shadow-xl
            "
          >
            {/* 休息图标 */}
            <div className="flex justify-center mb-6">
              <div
                className="
                  w-20 h-20
                  bg-primary/10
                  backdrop-blur-md
                  rounded-full
                  flex items-center justify-center
                  border border-border/50
                  shadow-lg
                  animate-pulse-subtle
                "
              >
                <Coffee className="w-10 h-10 text-primary" />
              </div>
            </div>

            {/* 标题 */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground tracking-tight mb-2">
                {breakMessage.title}
              </h2>
              <p className="text-muted-foreground text-sm">{breakMessage.subtitle}</p>
            </div>

            {/* 大号计时器 */}
            <div className="text-center mb-8">
              <div
                className="
                  inline-flex items-baseline
                  text-8xl md:text-9xl
                  font-bold
                  text-foreground
                  tracking-tighter
                  drop-shadow-lg
                  font-mono
                "
              >
                {formatTime(remainingTime)}
              </div>

              {/* 进度条 */}
              <div className="mt-6 relative h-1.5 bg-muted/50 rounded-full overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-full bg-primary rounded-full transition-all duration-1000 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* 配置区域 - 数字输入框 */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {/* 休息分钟数 */}
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground uppercase tracking-wider text-center block">
                  休息分钟
                </label>
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => adjustBreakTime(-1)}
                    className="h-9 w-9 rounded-full"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <div className="w-16 h-11 bg-muted/50 rounded-xl flex items-center justify-center border border-input">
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
                        focus-visible:ring-0 focus-visible:ring-offset-0
                        [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
                      "
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => adjustBreakTime(1)}
                    className="h-9 w-9 rounded-full"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* 循环次数 */}
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground uppercase tracking-wider text-center block">
                  循环次数
                </label>
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    disabled
                    className="h-9 w-9 rounded-full"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <div className="w-16 h-11 bg-muted/50 rounded-xl flex items-center justify-center border border-input">
                    <span className="text-lg font-semibold text-foreground">{loopTimes}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    disabled
                    className="h-9 w-9 rounded-full"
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
                variant="secondary"
                className="flex-1 h-12 font-medium"
              >
                <Play className="w-4 h-4 mr-2" />
                稍后继续
              </Button>
              <Button
                onClick={endBreak}
                className="flex-1 h-12 font-semibold"
              >
                <SkipForward className="w-4 h-4 mr-2" />
                继续专注
              </Button>
            </div>

            {/* 底部提示 */}
            <div className="mt-6 text-center">
              <p className="text-xs text-muted-foreground">
                {breakMessage.tip}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CSS 动画样式 */}
      <style>{`
        @keyframes float-slow {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-20px) scale(1.05); }
        }
        @keyframes float-slower {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-15px) scale(1.03); }
        }
        @keyframes float-medium {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -55%) scale(1.02); }
        }
        @keyframes wave {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(10px); }
        }
        @keyframes fall-1 {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
        }
        @keyframes fall-2 {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(110vh) rotate(-360deg); opacity: 0; }
        }
        @keyframes fall-3 {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(110vh) rotate(180deg); opacity: 0; }
        }
        @keyframes pulse-subtle {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.02); }
        }
        .animate-float-slow { animation: float-slow 8s ease-in-out infinite; }
        .animate-float-slower { animation: float-slower 10s ease-in-out infinite; }
        .animate-float-medium { animation: float-medium 6s ease-in-out infinite; }
        .animate-wave { animation: wave 3s ease-in-out infinite; }
        .animate-fall-1 { animation: fall-1 12s linear infinite; }
        .animate-fall-2 { animation: fall-2 15s linear infinite; }
        .animate-fall-3 { animation: fall-3 18s linear infinite; }
        .animate-pulse-subtle { animation: pulse-subtle 3s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default BreakOverlay;
