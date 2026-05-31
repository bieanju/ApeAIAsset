<div align="center">

# 🐒 APE AI Asset Manager

**A full-lifecycle desktop manager for AI-generated assets — prompts, versions, files, and templates, all in one place.**

[简体中文](README_CN.md) | English

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Electron](https://img.shields.io/badge/Electron-30-blue)](https://www.electronjs.org/)
[![Vue](https://img.shields.io/badge/Vue-3.4-brightgreen)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue)](https://www.typescriptlang.org/)

</div>

***

## ✨ Features

### 📊 Dashboard

Statistics overview — project/prompt/asset/version counts, category distribution, project rankings, 7-day increments.

![Dashboard](screenshots/dashboard.png)

### 📁 Project Management

Create, edit, delete projects with search and asset statistics per project.

![Projects](screenshots/project.png)

### 🌳 Category Management

Unlimited-level category tree with drag-and-drop sorting and content type tags (Video / Image / Music / Novel).

![Categories](screenshots/categories.png)

### 📝 Prompt Management

Full CRUD for prompts with category browsing and global search.

![Prompts](screenshots/prompts.png)

### 🔄 Version Management

Version timeline, create new versions, side-by-side diff comparison, version notes.

![Versions](screenshots/versions.png)

### 🖼️ Asset Management

Associate asset files with video/image/audio/text preview. Copy images to clipboard.

![Assets](screenshots/assets.png)

### 🏷️ Tag Management

Custom tag colors, batch add/remove tags.

### ⚙️ Parameter Templates

Custom parameter fields (text / number / dropdown), configurable per content type.

### 📋 Public Templates

Prompt template library with category management, quick reuse, and usage count tracking.

![Templates](screenshots/templates.png)

### 🎨 AI Creation Station

Built-in browser with account management, preset platform bookmarks, and AI service configuration.

![Creation Station](screenshots/creation-station.png)

### ⚙️ Settings

Light / Dark / System theme, database backup & restore, storage path configuration.

![Settings](screenshots/settings.png)

### 🗑️ Recycle Bin

Soft-delete with 30-day auto-cleanup.

![Recycle Bin](screenshots/recycle-bin.png)

## 🛠️ Tech Stack

| Layer       | Technology                               |
| ----------- | ---------------------------------------- |
| Desktop     | Electron 30                              |
| Frontend    | Vue 3.4 + TypeScript 5.4                 |
| State       | Pinia 2.1                                |
| Routing     | Vue Router 4.3                           |
| Styling     | Tailwind CSS 3.4 + CSS Variables theming |
| Icons       | Lucide Vue Next                          |
| Charts      | ECharts 5.5                              |
| Drag & Drop | vue-draggable-plus                       |
| Text Diff   | diff 5.2                                 |
| Database    | SQLite (better-sqlite3-multiple-ciphers) |
| ORM         | Drizzle ORM 0.36                         |
| Build       | Vite 5.2 + vite-plugin-electron          |

## 📐 Architecture

```
Renderer (Vue 3)                     Main (Electron)
┌──────────────┐                   ┌──────────────┐
│   Views      │                   │   Services   │
│   Stores     │  ── IPC ──────>   │   Database   │
│   Components │  <── window.api ──│   Schema     │
│   Composables│                   │   ActivityLog│
└──────────────┘                   └──────────────┘
       │                                  │
   Pinia Store                      better-sqlite3-
   Vue Router                       multiple-ciphers
   Tailwind CSS                     Drizzle ORM
                                    SQLite (WAL)
```

- **IPC Communication**: Renderer calls main process services via `window.api`, unified error handling
- **Security Isolation**: `contextIsolation: true`, `nodeIntegration: false`
- **Local File Access**: Secure access via `local-file://` custom protocol
- **Encrypted Database**: SQLite database encrypted with PRAGMA key, preventing direct access via SQLite tools

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18.0
- **npm** >= 9.0
- **OS**: Windows 10+ / macOS 12+

### Install

```bash
cd app
npm install
```

> A Chinese npm mirror (npmmirror) is pre-configured in `.npmrc`. If you encounter network issues downloading Electron binaries:
>
> ```bash
> # Windows PowerShell
> $env:ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"
>
> # macOS / Linux
> export ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"
> ```

### Development

```bash
npm run dev
```

Opens an Electron window with Vite dev server at `http://localhost:5173/` with hot reload.

### Build

```bash
npm run build
```

Build pipeline: `vue-tsc` type check → `vite build` renderer → `electron-builder` installer.

Output in `app/release/`:

- Windows: `.exe` installer (NSIS)
- macOS: `.dmg` installer
- Linux: `.AppImage`

### Other Commands

```bash
npm run format    # Code formatting
npm run lint      # Lint & fix
npm run preview   # Preview build output
```

## 📂 Project Structure

```
ape-aiasset-system/
├── docs/                          # Documentation
├── appkey/                        # Activation code tools
└── app/                           # Application
    ├── electron/                  # Main process
    │   ├── main.ts               # Entry point
    │   ├── preload.ts            # Preload script
    │   ├── ipc/                  # IPC handlers
    │   ├── schema/               # Drizzle ORM table definitions
    │   ├── services/             # Business logic
    │   └── toolbar/              # Creation toolbar window
    ├── src/                       # Renderer process
    │   ├── assets/               # Static assets
    │   ├── components/           # UI components
    │   ├── composables/          # Vue composables
    │   ├── router/               # Vue Router
    │   ├── stores/               # Pinia stores
    │   ├── types/                # TypeScript types
    │   ├── utils/                # Utilities
    │   └── views/                # Page components
    └── package.json
```

## 🗄️ Database

The app uses an encrypted SQLite database stored in the user data directory:

- **Windows**: `%APPDATA%/ai-asset-manager/ai-asset-manager.db`
- **macOS**: `~/Library/Application Support/ai-asset-manager/ai-asset-manager.db`

Configuration:

- WAL mode (improved concurrent read performance)
- Foreign keys enabled
- 18 tables with index optimization
- Encrypted with `better-sqlite3-multiple-ciphers` (not openable by standard SQLite tools)

Tables and seed data are auto-created on first launch.

## 🎨 Theme System

Three theme modes via CSS variables:

- **Light** — Light background + dark text
- **Dark** — Dark background + light text
- **System** — Auto-matches OS theme

Theme switching is instant, title bar color adapts dynamically.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## ☕ Support & Follow

If you find this software useful, consider buying me a coffee! Open source is hard work — thank you for your support.

<div align="center">

|               Alipay              |              WeChat Pay              |
| :-------------------------------: | :----------------------------------: |
| ![Alipay](screenshots/images/alipay.jpg) | ![WeChat Pay](screenshots/images/wxpay.jpg) |

</div>

### 📱 Follow Us on WeChat

Stay updated with AI creation tips and project news — scan the QR code to follow our WeChat Official Account.

<div align="center">

![WeChat Official Account](screenshots/images/wxqrcode.jpg)

</div>

## 📄 License

[MIT](LICENSE) © 2026 猿人AI
