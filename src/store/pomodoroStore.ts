import { TPomodoroStatus } from '@/pages/Pomodoro/Pomodoro';
import { atom } from 'jotai';
import { atomWithStorage } from "jotai/utils";

// ============ 基础配置 ============
export const FocusTimeA = atomWithStorage('FocusTimeA', 25);
export const BreakTimeA = atomWithStorage('BreakTimeA', 5);
export const LoopTimesA = atomWithStorage('LoopTimesA', 25);

// ============ 当前状态 ============
export const CurrentTimeLeftA = atomWithStorage('CurrentTimeLeftA', 0);
export const CurrentLoopA = atomWithStorage('CurrentLoopA', 0);
export const PomodoroStatusA = atomWithStorage<TPomodoroStatus>('PomodoroStatusA', '准备就绪');

// ============ 窗口状态 ============
export const AlwaysOnTopA = atomWithStorage('AlwaysOnTopA', false);
export const SelectedMonitorA = atomWithStorage<string | null>('SelectedMonitorA', null);

// ============ 统计数据 ============
export interface DailyStats {
  date: string; // YYYY-MM-DD
  completedPomodoros: number;
  totalFocusMinutes: number;
}

export const StatsA = atomWithStorage<DailyStats[]>('PomodoroStatsA', []);

// 计算今日统计
export const todayStatsAtom = atom((get) => {
  const stats = get(StatsA);
  const today = new Date().toISOString().split('T')[0];
  return stats.find(s => s.date === today) || {
    date: today,
    completedPomodoros: 0,
    totalFocusMinutes: 0,
  };
});

// ============ 显示器信息 ============
export interface MonitorInfo {
  name: string | null;
  width: number;
  height: number;
  x: number;
  y: number;
  scale_factor: number;
  is_primary: boolean;
}

export interface MonitorListResult {
  monitors: MonitorInfo[];
  primary_monitor: string | null;
}

export const MonitorsA = atom<MonitorListResult>({
  monitors: [],
  primary_monitor: null,
});
