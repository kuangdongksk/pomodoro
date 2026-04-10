use serde::{Deserialize, Serialize};
use tauri::{Emitter, Manager, WebviewWindow, PhysicalPosition, PhysicalSize};

/// 获取所有显示器信息
#[derive(Debug, Serialize, Deserialize)]
pub struct MonitorInfo {
    pub name: Option<String>,
    pub width: u32,
    pub height: u32,
    pub x: i32,
    pub y: i32,
    pub scale_factor: f64,
    pub is_primary: bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct MonitorListResult {
    pub monitors: Vec<MonitorInfo>,
    pub primary_monitor: Option<String>,
}

/// 获取所有显示器列表
#[tauri::command]
pub fn get_monitors(app: tauri::AppHandle) -> Result<MonitorListResult, String> {
    let primary_monitor = app.primary_monitor()
        .map_err(|e| e.to_string())?
        .and_then(|m| m.name().cloned());

    let monitors: Vec<MonitorInfo> = app
        .available_monitors()
        .map_err(|e| e.to_string())?
        .into_iter()
        .map(|m| {
            MonitorInfo {
                name: m.name().cloned(),
                width: m.size().width,
                height: m.size().height,
                x: m.position().x,
                y: m.position().y,
                scale_factor: m.scale_factor(),
                is_primary: false, // 暂时设为 false，后面通过 primary_monitor 比较
            }
        })
        .collect();

    let monitors: Vec<MonitorInfo> = monitors
        .into_iter()
        .map(|mut m| {
            if m.name == primary_monitor {
                m.is_primary = true;
            }
            m
        })
        .collect();

    Ok(MonitorListResult {
        monitors,
        primary_monitor,
    })
}

/// 获取主窗口的当前位置
#[tauri::command]
pub fn get_window_position(window: WebviewWindow) -> Result<(i32, i32), String> {
    let position = window.outer_position().map_err(|e| e.to_string())?;
    Ok((position.x, position.y))
}

/// 将窗口移动到指定显示器
#[tauri::command]
pub fn move_window_to_monitor(
    window: WebviewWindow,
    monitor_name: Option<String>,
    app: tauri::AppHandle,
) -> Result<(), String> {
    let monitors = app.available_monitors().map_err(|e| e.to_string())?;

    let target_monitor = if let Some(name) = monitor_name {
        monitors
            .into_iter()
            .find(|m| m.name().as_ref() == Some(&&name))
    } else {
        // 如果没有指定显示器，使用主显示器
        if let Ok(Some(primary)) = app.primary_monitor() {
            Some(primary)
        } else {
            None
        }
    };

    match target_monitor {
        Some(monitor) => {
            let position = PhysicalPosition::new(monitor.position().x, monitor.position().y);
            let size = PhysicalSize::new(monitor.size().width, monitor.size().height);

            // 设置窗口位置和大小
            window.set_position(tauri::Position::Physical(position))
                .map_err(|e| e.to_string())?;
            window.set_size(tauri::Size::Physical(size))
                .map_err(|e| e.to_string())?;
            Ok(())
        }
        None => Err("未找到指定的显示器".to_string()),
    }
}

/// 将窗口居中到指定显示器
#[tauri::command]
pub fn center_window_on_monitor(
    window: WebviewWindow,
    monitor_name: Option<String>,
    app: tauri::AppHandle,
) -> Result<(), String> {
    let monitors = app.available_monitors().map_err(|e| e.to_string())?;

    let target_monitor = if let Some(name) = monitor_name {
        monitors
            .into_iter()
            .find(|m| m.name().as_ref() == Some(&&name))
    } else {
        // 如果没有指定显示器，使用主显示器
        if let Ok(Some(primary)) = app.primary_monitor() {
            Some(primary)
        } else {
            None
        }
    };

    match target_monitor {
        Some(monitor) => {
            let window_size = window.outer_size().map_err(|e| e.to_string())?;

            // 计算居中位置
            let center_x = monitor.position().x + (monitor.size().width as i32 - window_size.width as i32) / 2;
            let center_y = monitor.position().y + (monitor.size().height as i32 - window_size.height as i32) / 2;

            let position = PhysicalPosition::new(center_x, center_y);
            window.set_position(tauri::Position::Physical(position))
                .map_err(|e| e.to_string())
        }
        None => Err("未找到指定的显示器".to_string()),
    }
}

/// 设置窗口置顶
#[tauri::command]
pub fn set_always_on_top(window: WebviewWindow, always_on_top: bool) -> Result<(), String> {
    window.set_always_on_top(always_on_top).map_err(|e| e.to_string())
}

/// 获取窗口是否置顶
#[tauri::command]
pub fn is_always_on_top(window: WebviewWindow) -> Result<bool, String> {
    window.is_always_on_top().map_err(|e| e.to_string())
}

/// 显示系统通知
#[tauri::command]
pub fn show_notification(
    app: tauri::AppHandle,
    title: String,
    body: String,
) -> Result<(), String> {
    use tauri_plugin_notification::NotificationExt;
    app.notification()
        .builder()
        .title(&title)
        .body(&body)
        .show()
        .map_err(|e| e.to_string())
}

/// BreakState 用于管理休息状态
pub struct BreakState(pub std::sync::Mutex<Option<BreakStateData>>);

#[derive(Debug, Clone)]
pub struct BreakStateData {
    pub remaining_seconds: u64,
    pub is_postponed: bool,
}

/// 显示休息覆盖层
#[tauri::command]
pub fn pomodoro_show_break_overlay(
    app: tauri::AppHandle,
    break_duration: u64,
    state: tauri::State<BreakState>,
) -> Result<(), String> {
    let mut break_state = state.0.lock().map_err(|e| e.to_string())?;
    *break_state = Some(BreakStateData {
        remaining_seconds: break_duration,
        is_postponed: false,
    });

    // 通知前端显示休息界面
    if let Some(window) = app.get_webview_window("main") {
        window.emit("show-break-overlay", break_duration).map_err(|e: tauri::Error| e.to_string())?;
    }
    Ok(())
}

/// 结束休息
#[tauri::command]
pub fn pomodoro_end_break(
    state: tauri::State<BreakState>,
) -> Result<(), String> {
    let mut break_state = state.0.lock().map_err(|e| e.to_string())?;
    *break_state = None;
    Ok(())
}

/// 推迟休息
#[tauri::command]
pub fn pomodoro_postpone_break(
    postpone_seconds: u64,
    state: tauri::State<BreakState>,
) -> Result<(), String> {
    let mut break_state = state.0.lock().map_err(|e| e.to_string())?;
    if let Some(ref mut data) = *break_state {
        data.remaining_seconds += postpone_seconds;
        data.is_postponed = true;
    }
    Ok(())
}
