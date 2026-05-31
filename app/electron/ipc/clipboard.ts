import { handle } from './helpers'
import { clipboard } from 'electron'

export function registerClipboardHandlers(): void {
  handle('clipboard:writeText', async (_event, text: string) => {
    clipboard.writeText(text)
    return { success: true }
  })

  handle('clipboard:readText', async () => {
    return clipboard.readText()
  })
}
