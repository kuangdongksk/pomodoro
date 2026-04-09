mod module;

use module::pomodoro::{center_window_on_monitor, get_monitors, get_window_position, is_always_on_top, move_window_to_monitor, set_always_on_top, show_notification};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            // 番茄钟命令
            show_notification,
            // 显示器管理
            get_monitors,
            get_window_position,
            move_window_to_monitor,
            center_window_on_monitor,
            set_always_on_top,
            is_always_on_top,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
