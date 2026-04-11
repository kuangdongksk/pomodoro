// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod module;

use module::pomodoro::{
  center_window_on_monitor, get_monitors, get_window_position, is_always_on_top,
  move_window_to_monitor, pomodoro_end_break, pomodoro_postpone_break,
  pomodoro_show_break_overlay, set_always_on_top, show_notification, BreakState,
};
use module::tray::create_tray;
use tauri_plugin_autostart::{ init, MacosLauncher };

fn main() {
  tauri::Builder
    ::default()
    .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
    .plugin(tauri_plugin_upload::init())
    .plugin(tauri_plugin_opener::init())
    .plugin(tauri_plugin_store::Builder::new().build())
    .plugin(tauri_plugin_sql::Builder::new().build())
    .plugin(tauri_plugin_window_state::Builder::new().build())
    .plugin(init(MacosLauncher::LaunchAgent, None))
    .plugin(tauri_plugin_notification::init())
    .plugin(tauri_plugin_fs::init())
    .manage(BreakState(std::sync::Mutex::new(None)))
    .setup(|app| {
      create_tray(&app.handle())?;
      Ok(())
    })
    .invoke_handler(tauri::generate_handler![
      // 显示器管理
      get_monitors,
      get_window_position,
      move_window_to_monitor,
      center_window_on_monitor,
      set_always_on_top,
      is_always_on_top,
      // 通知
      show_notification,
      // 休息状态管理
      pomodoro_show_break_overlay,
      pomodoro_end_break,
      pomodoro_postpone_break,
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
