import { Timer, TimerStatus } from "@/components/Timer";
import {
  FocusTimeA,
  CurrentLoopA,
  PomodoroStatusA,
} from "@/store/pomodoroStore";
import { useAtomValue } from "jotai";
import { useCallback } from "react";
import { RotateCcw } from "lucide-react";

export type TFocusStatus = "专注中" | "暂停中";

interface FocusOverlayProps {
  onComplete?: () => void;
  onClose?: () => void;
}

const FocusOverlay = ({ onComplete, onClose }: FocusOverlayProps) => {
  const focusTime = useAtomValue(FocusTimeA);
  const currentLoop = useAtomValue(CurrentLoopA);
  const pomodoroStatus = useAtomValue(PomodoroStatusA);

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
    <div className="w-full h-screen bg-black/90 flex items-center justify-center">
      <div className="text-center">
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
        
        <p className="mt-4 text-white/60 text-sm">
          按 ESC 或点击重置退出
        </p>
      </div>
    </div>
  );
};

export default FocusOverlay;
