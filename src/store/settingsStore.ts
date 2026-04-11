import { atomWithStorage } from 'jotai/utils';

// 视频播放模式
export type VideoPlayMode = 'loop' | 'sequential' | 'random';

// 休息文案配置
export interface BreakMessage {
  title: string;
  subtitle: string;
  tip: string;
}

// 默认休息文案
const defaultBreakMessage: BreakMessage = {
  title: '休息时间',
  subtitle: '站起来动一动，让眼睛休息一下',
  tip: '建议：起身活动一下，眺望远方',
};

// ============ 视频设置 ============

// 视频列表 (存储视频文件路径)
export const VideoListA = atomWithStorage<string[]>('VideoListA', []);

// 视频播放模式
export const VideoPlayModeA = atomWithStorage<VideoPlayMode>('VideoPlayModeA', 'loop');

// 当前播放的视频索引 (用于顺序播放)
export const CurrentVideoIndexA = atomWithStorage('CurrentVideoIndexA', 0);

// 是否使用视频背景
export const UseVideoBackgroundA = atomWithStorage('UseVideoBackgroundA', false);

// ============ 休息文案设置 ============

export const BreakMessageA = atomWithStorage<BreakMessage>('BreakMessageA', defaultBreakMessage);

// ============ 导入导出 ============

// 导出设置 JSON
export const exportSettings = () => {
  const settings = {
    videos: localStorage.getItem('VideoListA'),
    playMode: localStorage.getItem('VideoPlayModeA'),
    breakMessage: localStorage.getItem('BreakMessageA'),
    useVideo: localStorage.getItem('UseVideoBackgroundA'),
  };
  return JSON.stringify(settings, null, 2);
};

// 导入设置 JSON
export const importSettings = (jsonString: string) => {
  try {
    const settings = JSON.parse(jsonString);
    if (settings.videos) localStorage.setItem('VideoListA', settings.videos);
    if (settings.playMode) localStorage.setItem('VideoPlayModeA', settings.playMode);
    if (settings.breakMessage) localStorage.setItem('BreakMessageA', settings.breakMessage);
    if (settings.useVideo !== undefined) localStorage.setItem('UseVideoBackgroundA', settings.useVideo);
    return true;
  } catch {
    return false;
  }
};
