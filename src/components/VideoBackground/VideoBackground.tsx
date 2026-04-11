import { VideoListA, VideoPlayModeA } from "@/store/settingsStore";
import { useAtomValue } from "jotai";
import { useEffect, useMemo, useRef, useState } from "react";

interface VideoBackgroundProps {
  children?: React.ReactNode;
  /** 默认视频路径（当没有视频列表时使用） */
  defaultVideo?: string;
  /** 遮罩层透明度（0-1），默认 0.4 */
  overlayOpacity?: number;
  /** 是否全屏显示，默认 true */
  fullscreen?: boolean;
  /** 自定义类名 */
  className?: string;
}

const VideoBackground = ({
  children,
  defaultVideo = "/forest-bg.mp4",
  overlayOpacity = 0.4,
  fullscreen = true,
  className = "",
}: VideoBackgroundProps) => {
  const videoList = useAtomValue(VideoListA);
  const videoPlayMode = useAtomValue(VideoPlayModeA);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  // 获取当前应该播放的视频
  const currentVideoSrc = useMemo(() => {
    if (videoList.length === 0) return defaultVideo;

    switch (videoPlayMode) {
      case "random":
        return videoList[Math.floor(Math.random() * videoList.length)];
      case "sequential":
        return videoList[currentVideoIndex % videoList.length];
      case "loop":
      default:
        return videoList[0];
    }
  }, [videoList, videoPlayMode, currentVideoIndex, defaultVideo]);

  // 更新视频索引（顺序播放时）
  useEffect(() => {
    if (videoPlayMode === "sequential" && videoList.length > 0) {
      setCurrentVideoIndex((prev) => (prev + 1) % videoList.length);
    }
  }, [videoPlayMode, videoList.length]);

  return (
    <div
      className={`absolute inset-0 z-0 ${fullscreen ? "fixed" : ""} ${className}`}
    >
      <video
        ref={videoRef}
        src={currentVideoSrc}
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-cover"
      />
      {/* 视频上的遮罩 */}
      <div
        className="absolute inset-0 bg-black w-full h-full flex items-center justify-center"
        style={{ opacity: overlayOpacity }}
      >
        {children}
      </div>
    </div>
  );
};

export default VideoBackground;
