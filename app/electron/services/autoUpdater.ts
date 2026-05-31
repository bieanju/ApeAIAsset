import { app, BrowserWindow, dialog } from 'electron'
import electronUpdater from 'electron-updater'
const { autoUpdater } = electronUpdater

let mainWindow: BrowserWindow | null = null

export function initAutoUpdater(win: BrowserWindow): void {
  mainWindow = win

  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => {
    sendStatus('checking-for-update')
  })

  autoUpdater.on('update-available', (info) => {
    sendStatus('update-available', info)
    dialog
      .showMessageBox(mainWindow!, {
        type: 'info',
        title: '发现新版本',
        message: `发现新版本 v${info.version}，是否立即下载？`,
        detail: info.releaseNotes
          ? typeof info.releaseNotes === 'string'
            ? info.releaseNotes
            : info.releaseNotes.map((n) => n.note).join('\n')
          : '',
        buttons: ['下载', '稍后提醒'],
        defaultId: 0,
        cancelId: 1,
      })
      .then((result) => {
        if (result.response === 0) {
          autoUpdater.downloadUpdate()
        }
      })
  })

  autoUpdater.on('update-not-available', () => {
    sendStatus('update-not-available')
  })

  autoUpdater.on('download-progress', (progressInfo) => {
    sendStatus('download-progress', progressInfo)
  })

  autoUpdater.on('update-downloaded', (info) => {
    sendStatus('update-downloaded', info)
    dialog
      .showMessageBox(mainWindow!, {
        type: 'info',
        title: '更新已下载',
        message: `新版本 v${info.version} 已下载完成，重启应用以完成安装？`,
        buttons: ['立即重启', '稍后'],
        defaultId: 0,
        cancelId: 1,
      })
      .then((result) => {
        if (result.response === 0) {
          autoUpdater.quitAndInstall()
        }
      })
  })

  autoUpdater.on('error', (err) => {
    console.error('[AutoUpdater] Error:', err?.message || err)
    sendStatus('error', err?.message || 'Unknown error')
  })

  if (app.isPackaged) {
    setTimeout(() => {
      checkForUpdates()
    }, 5000)
  }
}

export function checkForUpdates(): void {
  if (!app.isPackaged) {
    console.log('[AutoUpdater] Skip update check in development mode')
    return
  }
  autoUpdater.checkForUpdates().catch((err) => {
    console.error('[AutoUpdater] Check failed:', err?.message || err)
  })
}

function sendStatus(status: string, data?: any): void {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('auto-updater-status', { status, data })
  }
}
