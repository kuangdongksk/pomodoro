import {
  MonitorListResult,
  MonitorsA,
  SelectedMonitorA,
} from "@/store/pomodoroStore";
import { invoke } from "@tauri-apps/api/core";
import { useSetAtom } from "jotai";
import { useEffect } from "react";

export const AppInitializer = () => {
  const setMonitors = useSetAtom(MonitorsA);
  const setSelectedMonitor = useSetAtom(SelectedMonitorA);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // 使用 Rust 后端获取所有显示器
        const result = await invoke<MonitorListResult>("get_monitors");

        if (result.monitors.length === 0) {
          console.warn("AppInitializer: 未获取到显示器信息");
          return;
        }

        setMonitors(result);

        // 设置默认显示器为主显示器
        if (result.primary_monitor) {
          setSelectedMonitor([result.primary_monitor]);
        } else if (result.monitors.length > 0 && result.monitors[0].name) {
          setSelectedMonitor([result.monitors[0].name]);
        }

        console.log("AppInitializer: 显示器信息已加载:", result);
      } catch (error) {
        console.error("AppInitializer: 从 Rust 加载显示器失败:", error);
      }
    };

    initializeApp();
  }, [setMonitors, setSelectedMonitor]);

  return null; // 这个组件不渲染任何内容
};
