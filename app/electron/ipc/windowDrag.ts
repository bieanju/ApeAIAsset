import { handle } from './helpers'
import { BrowserWindow } from 'electron'

export function registerWindowDragHandlers(): void {
  handle('window:drag-move', async (_event, x: number, y: number) => {
    const win = BrowserWindow.getAllWindows()[0]
    if (!win || win.isDestroyed()) return
    win.setPosition(x, y)
  })
}