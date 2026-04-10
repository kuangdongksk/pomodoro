import { VideoBackground } from "@/components/VideoBackground";
import { Timer, TimerStatus } from "@/components/Timer";
import {
  FocusTimeA,
  CurrentLoopA,
} from "@/store/pomodoroStore";
import { useAtomValue } from "jotai";
import { useCallback } from "react";
import "./styles.css";

export type TFocusStatus = "专注中" | "暂停中";

interface FocusOverlayProps {
  onComplete?: () => void;
  onClose?: () => void;
}

const FocusOverlay = ({ onComplete, onClose }: FocusOverlayProps) => {
  const focusTime = useAtomValue(FocusTimeA);
  const currentLoop = useAtomValue(CurrentLoopA);

  const handleStatusChange = useCallback((status: TimerStatus) => {
    if (status === "ready" && onClose) {
      onClose();
    }
  }, [onClose]);

  const handleComplete = useCallback(() => {
    if (onComplete) {
      onComplete();
    }
  }, [onComplete]);

  const handleReset = useCallback(() => {
    if (onClose) {
      onClose();
    }
  }, [onClose]);

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* 视频背景 */}
      <VideoBackground overlayOpacity={0.5} />

      {/* 主内容 */}
      <div className="absolute inset-0 z-10 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl crystal-glass">
          <div className="crystal-glass-card">
            {/* 水滴风格高光点 */}
            <div className="highlight-point-1" />
            <div className="highlight-point-2" />
            <div className="highlight-point-3" />

            <div className="flex flex-col items-center">
              <Timer
                status="running"
                initialTime={focusTime * 60}
                progressColor="text-red-500"
                label="专注中"
                subLabel={`第 ${currentLoop} 轮`}
                onStatusChange={handleStatusChange}
                onComplete={handleComplete}
                onReset={handleReset}
                showControls={true}
                pauseButtonText="暂停"
                startButtonText="继续"
                resetButtonText="退出"
              />

              <p className="mt-6 text-white/60 text-sm drop-shadow-md">
                按 ESC 或点击重置退出
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FocusOverlay;
