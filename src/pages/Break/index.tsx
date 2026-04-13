import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { VideoBackground } from "@/components/VideoBackground";
import {
  BreakTimeA,
  CurrentLoopA,
  CurrentTimeLeftA,
  LoopTimesA,
  PomodoroStatusA,
} from "@/store/pomodoroStore";
import { BreakMessageA } from "@/store/settingsStore";
import { listen } from "@tauri-apps/api/event";
import { useInterval } from "ahooks";
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { useAtom, useSetAtom } from "jotai";
import { Coffee, Minus, Play, Plus, SkipForward } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

// 检测是否在 Tauri 环境中运行
const isTauri = () => typeof window !== "undefined" && window.__TAURI__;

dayjs.extend(duration);

interface BreakOverlayProps {
  defaultBreakTime?: number;
  defaultLoopTimes?: number;
}

const BreakOverlay = (_props?: BreakOverlayProps) => {
  const [globalBreakTime] = useAtom(BreakTimeA); // 只读取，不修改
  const [loopTimes] = useAtom(LoopTimesA);
  const setCurrentLoop = useSetAtom(CurrentLoopA);
  const setCurrentTimeLeft = useSetAtom(CurrentTimeLeftA);
  const setPomodoroStatus = useSetAtom(PomodoroStatusA);

  // 设置相关
  const [breakMessage] = useAtom(BreakMessageA);

  // 使用本地状态，不修改全局状态
  const [breakTime, setBreakTime] = useState(globalBreakTime);
  const [remainingTime, setRemainingTime] = useState(breakTime * 60);

  // 确保窗口置顶
  useEffect(() => {
    if (!isTauri()) return;
    const setAlwaysOnTop = async () => {
      try {
        // 获取当前窗口（break_overlay 窗口）
        const { getCurrentWindow } = await import("@tauri-apps/api/window");
        const window = getCurrentWindow();

        // 设置窗口置顶
        await window.setAlwaysOnTop(true);

        // 显示窗口并聚焦
        await window.show();
        await window.setFocus();

        // 确保窗口在最前面
        await window.setIgnoreCursorEvents(false);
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
        const receivedBreakTime = event.payload.breakTime;
        // 确保接收到的是分钟数
        const breakTimeInMinutes =
          receivedBreakTime > 100
            ? Math.round(receivedBreakTime / 60)
            : receivedBreakTime;
        setBreakTime(breakTimeInMinutes);
        setRemainingTime(breakTimeInMinutes * 60);
      },
    );

    return () => {
      unlisten.then((fn) => fn());
    };
  }, []);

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

  // 调整休息时间（仅本地状态）
  const adjustBreakTime = useCallback(
    (delta: number) => {
      const newTime = Math.max(1, Math.min(60, breakTime + delta));
      setBreakTime(newTime);
      setRemainingTime(newTime * 60);
    },
    [breakTime],
  );

  // 结束休息
  const endBreak = async () => {
    setPomodoroStatus("专注中");
    setCurrentLoop((prev) => prev + 1);
    try {
      const { getCurrentWindow } = await import("@tauri-apps/api/window");
      const window = getCurrentWindow();

      // 关闭置顶
      await window.setAlwaysOnTop(false);

      // 关闭窗口
      await window.close();
    } catch (error) {
      console.error("关闭窗口失败:", error);
    }
  };

  // 推迟5分钟后继续专注
  const postponeBreak = async () => {
    setPomodoroStatus("专注中");
    setCurrentTimeLeft(5);
    try {
      const { getCurrentWindow } = await import("@tauri-apps/api/window");
      const window = getCurrentWindow();

      // 关闭置顶
      await window.setAlwaysOnTop(false);

      // 关闭窗口
      await window.close();
    } catch (error) {
      console.error("关闭窗口失败:", error);
    }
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
    <VideoBackground overlayOpacity={0.4}>
      <Card className=" w-1/3 text-center">
        <CardHeader>
          <Coffee className="w-10 h-10  drop-shadow-lg" />
          <CardTitle>{breakMessage.title}</CardTitle>
          <CardDescription>{breakMessage.subtitle}</CardDescription>
        </CardHeader>

        <CardContent>
          <section>{formatTime(remainingTime)}</section>
          <section style={{ width: `${progress}%` }} />
          <section>
            <label>休息分钟</label>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => adjustBreakTime(-1)}
            >
              <Minus className="w-4 h-4 " />
            </Button>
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
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => adjustBreakTime(1)}
            >
              <Plus className="w-4 h-4 text-white" />
            </Button>
          </section>
          <section>
            <label>循环次数</label>
            <Button variant="ghost" size="icon" disabled>
              <Minus className="w-4 h-4 text-white/50" />
            </Button>
            <span>{loopTimes}</span>
            <Button variant="ghost" size="icon" disabled>
              <Plus className="w-4 h-4 text-white/50" />
            </Button>
          </section>
        </CardContent>

        <CardFooter className=" justify-around">
          <Button onClick={postponeBreak}>
            <Play className="w-4 h-4 mr-2" />
            稍后继续
          </Button>
          <Button onClick={endBreak}>
            <SkipForward className="w-4 h-4 mr-2" />
            继续专注
          </Button>
        </CardFooter>

        <CardFooter>
          <div className="w-full">{breakMessage.tip}</div>
        </CardFooter>
      </Card>
    </VideoBackground>
  );
};

export default BreakOverlay;
