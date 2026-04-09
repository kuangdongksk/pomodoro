# MEMORY.md - 工作助手长期记忆

## 项目: Pomodoro番茄钟应用
- 位置: d:\code\base\pomodoro
- 分支: feature/simplified-pomodoro

## 用户偏好
- 休息界面: 玻璃态现代化UI，森林溪流主题
- 计时器配置: 使用数字输入框，不使用拖动条
- 置顶逻辑: 计时器页面不置顶，休息页面自动置顶

## 技术配置
- 前端框架: React 19 + TypeScript + Vite
- 桌面框架: Tauri 2.x
- 状态管理: Jotai
- UI组件: shadcn/ui + Tailwind CSS
- 视频生成: 需要 MINIMAX_API_KEY 和 MINIMAX_API_BASE 环境变量

## 已完成
- [x] 休息界面使用纯 CSS 动画背景（森林溪流主题）
- [x] 数字输入框替代拖动条
- [x] 设置页面：支持导入本地视频、设置视频播放模式、自定义休息文案
- [x] 修复 Pomodoro.tsx JSX 结构错误（缺少闭合 div 标签）
- [x] 修复 Pomodoro.tsx timerRef 类型错误（导入 ITimerRef）
- [x] 修复 BreakOverlay.tsx 未使用变量（删除 useVideoBackground）
- [x] 修复 Settings.tsx 重复开关控件（删除重复的 id="use-video"）
- [x] 修复计时器不对齐问题（Pomodoro.tsx 添加 min-h，BreakOverlay.tsx 使用 absolute 定位）

## 最近的提交
- 51125bb: fix: 修复计时器居中问题并优化布局
- 212c5fa: feat: 添加设置页面，支持视频导入和休息文案自定义
- 0866611: feat: 添加CSS动画背景作为视频备选方案
- 2560934: feat: 重构休息界面UI和计时器配置
- c8fb835: refactor: 简化番茄钟应用，移除多余功能
