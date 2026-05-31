import { handle } from './helpers'
import * as creationPlatformService from '../services/creationPlatform'

export function registerCreationPlatformHandlers(): void {
  // 预设平台相关
  handle('creationPlatform:listPresets', async () => {
    return creationPlatformService.getPresetPlatforms()
  })

  handle(
    'creationPlatform:createPreset',
    async (
      _event,
      data: {
        name: string
        url: string
        icon?: string
        sortOrder: number
      }
    ) => {
      return creationPlatformService.createPresetPlatform(data)
    }
  )

  handle('creationPlatform:deletePreset', async (_event, id: string) => {
    creationPlatformService.deletePresetPlatform(id)
    return { success: true }
  })

  handle(
    'creationPlatform:updatePreset',
    async (_event, id: string, data: { name?: string; url?: string; icon?: string; sortOrder?: number }) => {
      return creationPlatformService.updatePresetPlatform(id, data)
    }
  )

  // 书签相关
  handle('creationPlatform:listBookmarks', async () => {
    return creationPlatformService.getBookmarks()
  })

  handle(
    'creationPlatform:createBookmark',
    async (
      _event,
      data: {
        name: string
        url: string
      }
    ) => {
      return creationPlatformService.createBookmark(data)
    }
  )

  handle('creationPlatform:deleteBookmark', async (_event, id: string) => {
    creationPlatformService.deleteBookmark(id)
    return { success: true }
  })

  handle('creationPlatform:uploadIcon', async (_event, filePath: string) => {
    return creationPlatformService.uploadPlatformIcon(filePath)
  })
}
