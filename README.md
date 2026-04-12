# Pomodoro 番茄钟

一款基于 Tauri + React + TypeScript 开发的跨平台番茄钟应用，帮助你保持专注，提高工作效率。

## ✨ 功能特性

### 🍅 番茄钟功能
- 自定义专注时长和休息时长
- 工作/休息状态自动切换
- 专注时间统计
- 支持推迟休息功能

### 🖥️ 多显示器支持
- 自动检测所有可用显示器
- 支持将窗口移动到指定显示器
- 窗口居中显示功能
- 窗口置顶功能

### 🔔 通知提醒
- 系统原生通知支持
- 专注开始/结束提醒
- 休息时间提醒
- 可自定义通知内容

### 🎯 系统托盘
- 最小化到系统托盘
- 托盘图标显示
- 快速操作菜单（显示/隐藏/退出）

### ⚙️ 设置管理
- 专注时长配置
- 休息时长配置
- 自动启动选项
- 窗口行为设置

### 🎨 界面特点
- 现代化 UI 设计
- 支持深色/浅色主题
- 流畅的动画效果
- 响应式布局

## 🛠️ 技术栈

### 前端
- **框架**: React 19
- **语言**: TypeScript
- **构建工具**: Vite
- **状态管理**: Jotai
- **路由**: React Router v7
- **UI 组件**:
  - Radix UI
  - Ant Design Icons
  - Tailwind CSS
- **表单**: React Hook Form + Zod

### 后端
- **框架**: Tauri 2.x
- **语言**: Rust
- **插件**:
  - tauri-plugin-notification (通知)
  - tauri-plugin-autostart (自动启动)
  - tauri-plugin-window-state (窗口状态)
  - tauri-plugin-store (数据存储)
  - tauri-plugin-sql (数据库)
  - tauri-plugin-fs (文件系统)
  - tauri-plugin-opener (链接打开)
  - tauri-plugin-upload (文件上传)

## 📦 安装与使用

### 环境要求

- **Node.js**: >= 18.x
- **pnpm**: >= 10.x
- **Rust**: >= 1.70
- **系统要求**:
  - Windows 10 或更高版本
  - macOS 10.15 或更高版本
  - Linux (主流发行版)

### 开发环境

```bash
# 克隆项目
git clone <repository-url>
cd pomodoro

# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建前端
pnpm web:build

# 构建桌面应用
pnpm build
```

### 构建产物

构建完成后，安装包位于 `src-tauri/target/release/bundle/` 目录：

- **Windows**: `.msi` 和 `.exe` 安装包
- **macOS**: `.dmg` 和 `.app` 应用包
- **Linux**: `.deb` 和 `.AppImage` 安装包

## 📁 项目结构

```
pomodoro/
├── src/                    # 前端源代码
│   ├── components/         # React 组件
│   ├── pages/             # 页面组件
│   │   ├── Pomodoro/      # 番茄钟主页面
│   │   ├── Settings/      # 设置页面
│   │   └── Break/         # 休息页面
│   └── main.tsx           # 应用入口
├── src-tauri/             # Tauri 后端代码
│   ├── src/
│   │   └── module/        # Rust 模块
│   │       ├── pomodoro.rs  # 番茄钟核心逻辑
│   │       └── tray.rs      # 系统托盘功能
│   ├── icons/             # 应用图标
│   └── Cargo.toml         # Rust 依赖配置
├── public/                # 静态资源
├── .cnb.yml              # CNB 构建配置
└── package.json          # 项目配置
```

## 🔧 可用脚本

| 命令 | 说明 |
|------|------|
| `pnpm dev` | 启动 Tauri 开发环境 |
| `pnpm build` | 构建桌面应用 |
| `pnpm web:dev` | 仅启动前端开发服务器 |
| `pnpm web:build` | 仅构建前端代码 |
| `pnpm preview` | 预览构建产物 |

## 🎯 开发计划

- [ ] 数据统计与图表展示
- [ ] 云同步功能
- [ ] 自定义主题
- [ ] 插件系统
- [ ] 多语言支持

## 📄 许可证

本项目采用 MIT 许可证。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📮 联系方式

如有问题或建议，请通过 Issue 联系。

---

**Made with ❤️ using Tauri + React + TypeScript**
