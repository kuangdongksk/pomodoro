import { useEffect } from "react";
import { useSetAtom } from "jotai";
import { invoke } from "@tauri-apps/api/core";
import { MonitorListResult, MonitorsA, SelectedMonitorA } from "@/store/pomodoroStore";

export const AppInitializer = () => {
  const setMonitors = useSetAtom(MonitorsA);
  const setSelectedMonitor = useSetAtom(SelectedMonitorA);

  useEffect(() => {
    const initializeApp = async () => {
      // 检查是否在 Tauri 环境中
      if (!window.__TAURI__) {
        console.log("AppInitializer: 不在 Tauri 环境中，使用浏览器 API");

        // 使用浏览器 API 获取当前显示器
        const screenInfo = {
          width: window.screen.width,
          height: window.screen.height,
        };

        const monitorList: MonitorListResult = {
          monitors: [{
            name: "主显示器",
            width: screenInfo.width,
            height: screenInfo.height,
            x: 0,
            y: 0,
            scale_factor: window.devicePixelRatio,
            is_primary: true
          }],
          primary_monitor: "主显示器"
        };

        setMonitors(monitorList);
        setSelectedMonitor("主显示器");
        return;
      }

      try {
        console.log("AppInitializer: 使用 Rust 后端加载显示器信息...");

        // 使用 Rust 后端获取所有显示器
        const result = await invoke<MonitorListResult>("get_monitors");

        console.log("AppInitializer: 从 Rust 获取到的显示器列表:", result);

        if (result.monitors.length === 0) {
          console.warn("AppInitializer: 未获取到显示器信息");
          return;
        }

        setMonitors(result);

        // 设置默认显示器为主显示器
        if (result.primary_monitor) {
          setSelectedMonitor(result.primary_monitor);
        } else if (result.monitors.length > 0 && result.monitors[0].name) {
          setSelectedMonitor(result.monitors[0].name);
        }

        console.log("AppInitializer: 显示器信息已加载:", result);
      } catch (error) {
        console.error("AppInitializer: 从 Rust 加载显示器失败:", error);

        // 回退到浏览器 API
        const screenInfo = {
          width: window.screen.width,
          height: window.screen.height,
        };

        const monitorList: MonitorListResult = {
          monitors: [{
            name: "主显示器",
            width: screenInfo.width,
            height: screenInfo.height,
            x: 0,
            y: 0,
            scale_factor: window.devicePixelRatio,
            is_primary: true
          }],
          primary_monitor: "主显示器"
        };

        setMonitors(monitorList);
        setSelectedMonitor("主显示器");
      }
    };

    initializeApp();
  }, [setMonitors, setSelectedMonitor]);

  return null; // 这个组件不渲染任何内容
};
