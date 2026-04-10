use serde::{Deserialize, Serialize};
use tauri::{Manager, WebviewWindow, PhysicalPosition, PhysicalSize};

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
    let monitors: Vec<MonitorInfo> = app
        .available_monitors()
        .map_err(|e| e.to_string())?
        .into_iter()
        .map(|m| {
            let info = m.info();
            MonitorInfo {
                name: info.name.clone(),
                width: info.width,
                height: info.height,
                x: info.position.x,
                y: info.position.y,
                scale_factor: info.scale_factor,
                is_primary: info.is_primary,
            }
        })
        .collect();

    let primary = monitors
        .iter()
        .find(|m| m.is_primary)
        .and_then(|m| m.name.clone());

    Ok(MonitorListResult {
        monitors,
        primary_monitor: primary,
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
            .find(|m| m.info().name.as_ref() == Some(&name))
    } else {
        // 如果没有指定显示器，移动到主显示器
        monitors.into_iter().find(|m| m.info().is_primary)
    };

    match target_monitor {
        Some(monitor) => {
            let info = monitor.info();
            let position = PhysicalPosition::new(info.position.x, info.position.y);
            let size = PhysicalSize::new(info.width, info.height);
            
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
            .find(|m| m.info().name.as_ref() == Some(&name))
    } else {
        monitors.into_iter().find(|m| m.info().is_primary)
    };

    match target_monitor {
        Some(monitor) => {
            let info = monitor.info();
            let window_size = window.outer_size().map_err(|e| e.to_string())?;
            
            // 计算居中位置
            let center_x = info.position.x + (info.width as i32 - window_size.width as i32) / 2;
            let center_y = info.position.y + (info.height as i32 - window_size.height as i32) / 2;
            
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
