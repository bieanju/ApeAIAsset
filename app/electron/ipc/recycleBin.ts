import { handle } from './helpers'
import * as recycleBinService from '../services/recycleBin'

export function registerRecycleBinHandlers(): void {
  handle('recycleBin:list', async () => {
    return recycleBinService.listDeletedItems()
  })

  handle('recycleBin:restore', async (_event, data: { id: string; type: 'project' | 'category' | 'prompt' | 'template' }) => {
    recycleBinService.restoreItem(data.id, data.type)
    return { success: true }
  })

  handle('recycleBin:permanentDelete', async (_event, data: { id: string; type: 'project' | 'category' | 'prompt' | 'template' }) => {
    recycleBinService.permanentDeleteItem(data.id, data.type)
    return { success: true }
  })

  handle('recycleBin:empty', async () => {
    recycleBinService.emptyRecycleBin()
    return { success: true }
  })

  handle('recycleBin:cleanup', async (_event, days?: number) => {
    const count = recycleBinService.cleanupExpiredItems(days ?? 30)
    return { deletedCount: count }
  })
}
