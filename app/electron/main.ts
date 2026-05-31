import { app, BrowserWindow, nativeTheme, protocol } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { registerIpcHandlers } from './ipc/index'
import { initDatabase, closeDatabase } from './services/database'
import { getSettings } from './services/settings'
import { initAutoUpdater } from './services/autoUpdater'
import { cleanupExpiredItems } from './services/recycleBin'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
globalThis.__filename = fileURLToPath(import.meta.url)
globalThis.__dirname = __dirname

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'local-file',
    privileges: {
      bypassCSP: true,
      stream: true,
      supportFetchAPI: true,
      standard: false,
      secure: true,
    },
  },
])

process.env.APP_ROOT = path.join(__dirname, '..')

export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, 'public')
  : RENDERER_DIST

let win: BrowserWindow | null

function getTitleBarColor() {
  return nativeTheme.shouldUseDarkColors ? '#0F172A' : '#FFFFFF'
}

function getTitleBarSymbolColor() {
  return nativeTheme.shouldUseDarkColors ? '#94A3B8' : '#64748B'
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 768,
    minHeight: 600,
    icon: path.join(process.env.APP_ROOT, 'src/assets/ai/logo.ico'),
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: getTitleBarColor(),
      symbolColor: getTitleBarSymbolColor(),
      height: 40,
    },
    roundedCorners: true,
    webPreferences: {
      preload: path.join(MAIN_DIST, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: true,
    },
  })

  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown') {
      const isRefresh =
        (input.key === 'r' && (input.control || input.meta)) ||
        (input.key === 'R' && (input.control || input.meta) && input.shift) ||
        input.key === 'F5'

      if (isRefresh) {
        event.preventDefault()
      }
    }
  })

  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', new Date().toLocaleString())
  })

  win.webContents.on('preload-error', (_event, preloadPath, error) => {
    console.error('!!! PRELOAD ERROR:', preloadPath, error.message)
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
    win.webContents.openDevTools()
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

nativeTheme.on('updated', () => {
  if (win) {
    win.setTitleBarOverlay({
      color: getTitleBarColor(),
      symbolColor: getTitleBarSymbolColor(),
      height: 56,
    })
  }
})

app.on('window-all-closed', () => {
  closeDatabase()
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(async () => {
  // 添加错误监听，方便调试
  process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error)
  })
  process.on('unhandledRejection', (error) => {
    console.error('Unhandled Rejection:', error)
  })

  try {
    protocol.registerFileProtocol('local-file', (request, callback) => {
      let filePath = decodeURIComponent(request.url.replace('local-file://', ''))

      // 如果路径是相对路径，拼接 storagePath
      if (!path.isAbsolute(filePath)) {
        try {
          const settings = getSettings()
          filePath = path.join(settings.storagePath, filePath)
        } catch (error) {
          console.error('Failed to resolve relative path:', error)
        }
      }

      callback({ path: filePath })
    })

    console.log('Initializing database...')
    initDatabase()
    console.log('Registering IPC handlers...')
    registerIpcHandlers()
    try {
      const deletedCount = cleanupExpiredItems(30)
      if (deletedCount > 0) {
        console.log(`Auto-cleaned ${deletedCount} expired items from recycle bin`)
      }
    } catch (error) {
      console.error('Auto-cleanup failed:', error)
    }
    console.log('Creating window...')
    createWindow()
    initAutoUpdater(win!)
    console.log('App ready')
  } catch (error) {
    console.error('Failed to start app:', error)
  }
})
