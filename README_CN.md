<div align="center">

# 🐒 APE AI 资产管理系统

**AI 生成资产的全生命周期桌面管理工具 —— 提示词、版本、文件、模板，一站搞定。**

English | [简体中文](#)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Electron](https://img.shields.io/badge/Electron-30-blue)](https://www.electronjs.org/)
[![Vue](https://img.shields.io/badge/Vue-3.4-brightgreen)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue)](https://www.typescriptlang.org/)

</div>

---

## ✨ 功能特性

### 📊 资产看板
统计概览 — 项目/提示词/资产/版本总数，分类分布，项目排行，7天增量。

![看板](screenshots/dashboard.png)

### 📁 项目管理
创建、编辑、删除项目，项目搜索，项目资产统计。

![项目](screenshots/project.png)

### 🌳 分类管理
无限层级分类树，拖拽排序，内容类型标记（视频/绘图/音乐/小说）。

![分类](screenshots/categories.png)

### 📝 提示词管理
提示词增删改查，按分类浏览，全局搜索。

![提示词](screenshots/prompts.png)

### 🔄 版本管理
版本时间线，创建新版本，版本对比（Diff），版本备注。

![版本](screenshots/versions.png)

### 🖼️ 资产管理
关联资产文件，视频/图片/音频/文本预览，图片复制到剪贴板。

![资产](screenshots/assets.png)

### 🏷️ 标签管理
自定义标签颜色，批量添加/移除标签。

### ⚙️ 参数模板
自定义参数字段（文本/数字/下拉），按内容类型配置。

### 📋 公共模板
提示词模板库，分类管理，快速复用，使用次数统计。

![模板](screenshots/templates.png)

### 🎨 AI 创作台
内置浏览器，账号管理，预设平台书签，AI 服务配置。

![创作台](screenshots/creation-station.png)

### ⚙️ 系统设置
亮色/暗色/跟随系统主题，数据库备份与恢复，存储路径配置。

![设置](screenshots/settings.png)

### 🗑️ 回收站
软删除，30天自动清理。

![回收站](screenshots/recycle-bin.png)
## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 桌面框架 | Electron 30 |
| 前端框架 | Vue 3.4 + TypeScript 5.4 |
| 状态管理 | Pinia 2.1 |
| 路由 | Vue Router 4.3 |
| 样式 | Tailwind CSS 3.4 + CSS Variables 主题 |
| 图标 | Lucide Vue Next |
| 图表 | ECharts 5.5 |
| 拖拽 | vue-draggable-plus |
| 文本对比 | diff 5.2 |
| 数据库 | SQLite (better-sqlite3-multiple-ciphers) |
| ORM | Drizzle ORM 0.36 |
| 构建 | Vite 5.2 + vite-plugin-electron |

## 📐 架构设计

```
渲染进程 (Vue 3)                    主进程 (Electron)
┌──────────────┐                   ┌──────────────┐
│   Views      │                   │   Services   │
│   Stores     │  ── IPC 通信 ──>  │   Database   │
│   Components │  <── window.api ──│   Schema     │
│   Composables│                   │   ActivityLog│
└──────────────┘                   └──────────────┘
       │                                  │
   Pinia Store                      better-sqlite3-
   Vue Router                       multiple-ciphers
   Tailwind CSS                     Drizzle ORM
                                    SQLite (WAL)
```

- **IPC 通信**: 渲染进程通过 `window.api` 调用主进程服务，统一错误处理
- **安全隔离**: `contextIsolation: true`，`nodeIntegration: false`
- **本地文件访问**: 通过 `local-file://` 自定义协议安全访问
- **数据库加密**: 使用 `better-sqlite3-multiple-ciphers` 加密 SQLite 数据库，无法被 SQLite 工具直接打开

## 🚀 快速开始

### 环境要求

- **Node.js** >= 18.0
- **npm** >= 9.0
- **操作系统**: Windows 10+ / macOS 12+

### 安装依赖

```bash
cd app
npm install
```

> `.npmrc` 已配置国内镜像源（npmmirror），如遇网络问题可手动设置：
>
> ```bash
> # Windows PowerShell
> $env:ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"
>
> # macOS / Linux
> export ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"
> ```

### 开发模式

```bash
npm run dev
```

启动后自动打开 Electron 窗口，Vite 开发服务器运行在 `http://localhost:5173/`，支持热更新。

### 构建打包

```bash
npm run build
```

构建流程：`vue-tsc` 类型检查 → `vite build` 打包渲染进程 → `electron-builder` 生成安装包。

打包产物位于 `app/release/` 目录下：
- Windows: `.exe` 安装包（NSIS）
- macOS: `.dmg` 安装包
- Linux: `.AppImage`

### 其他命令

```bash
npm run format    # 代码格式化
npm run lint      # 代码检查
npm run preview   # 预览构建产物
```

## 📂 项目结构

```
ape-aiasset-system/
├── docs/                          # 文档
├── appkey/                        # 激活码工具
└── app/                           # 应用主目录
    ├── electron/                  # 主进程
    │   ├── main.ts               # 入口文件
    │   ├── preload.ts            # 预加载脚本
    │   ├── ipc/                  # IPC 处理器
    │   ├── schema/               # Drizzle ORM 表定义
    │   ├── services/             # 业务逻辑
    │   └── toolbar/              # 创作工具栏窗口
    ├── src/                       # 渲染进程
    │   ├── assets/               # 静态资源
    │   ├── components/           # UI 组件
    │   ├── composables/          # 组合式函数
    │   ├── router/               # 路由配置
    │   ├── stores/               # Pinia Store
    │   ├── types/                # TypeScript 类型
    │   ├── utils/                # 工具函数
    │   └── views/                # 页面组件
    └── package.json
```

## 🗄️ 数据库

应用使用加密 SQLite 数据库，存储在用户数据目录下：

- **Windows**: `%APPDATA%/ai-asset-manager/ai-asset-manager.db`
- **macOS**: `~/Library/Application Support/ai-asset-manager/ai-asset-manager.db`

配置：
- WAL 模式（提升并发读性能）
- 外键约束已启用
- 18 张数据表 + 索引优化
- 使用 `better-sqlite3-multiple-ciphers` 加密（标准 SQLite 工具无法直接打开）

首次启动时自动创建表结构和默认模板分类数据。

## 🎨 主题系统

支持三种主题模式，通过 CSS 变量实现：

- **亮色模式** — 浅色背景 + 深色文字
- **暗色模式** — 深色背景 + 浅色文字
- **跟随系统** — 自动匹配操作系统主题

主题切换即时生效，标题栏颜色随主题动态适配。

## 🤝 参与贡献

欢迎贡献代码！请随时提交 Pull Request。

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 发起 Pull Request

## ☕ 支持与关注

如果觉得软件用的不错，可以请我喝杯咖啡，开源不易，感谢！

<div align="center">

| 支付宝 | 微信 |
|:------:|:----:|
| ![支付宝](screenshots/images/alipay.jpg) | ![微信](screenshots/images/wxpay.jpg) |

</div>

### 📱 关注公众号

获取更多 AI 创作技巧和项目动态，扫码关注微信公众号。

<div align="center">

![微信公众号](screenshots/images/wxqrcode.jpg)

</div>

## 📄 许可证

[MIT](LICENSE) © 2026 猿人AI
