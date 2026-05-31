import { handle } from './helpers'
import { BrowserWindow, nativeTheme } from 'electron'

export function registerThemeHandlers(): void {
  handle('theme:update', async (_event, theme: 'light' | 'dark' | 'system') => {
    const win = BrowserWindow.getAllWindows()[0]
    if (!win || win.isDestroyed()) return

    const isDark = theme === 'system'
      ? nativeTheme.shouldUseDarkColors
      : theme === 'dark'

    win.setTitleBarOverlay({
      color: isDark ? '#0F172A' : '#FFFFFF',
      symbolColor: isDark ? '#94A3B8' : '#64748B',
      height: 56,
    })
  })
}