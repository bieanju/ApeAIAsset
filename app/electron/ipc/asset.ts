import { handle } from './helpers'
import * as assetService from '../services/asset'

export function registerAssetHandlers(): void {
  handle('asset:list', async (_event, versionId: string) => {
    return assetService.getAssetsByVersion(versionId)
  })

  handle('asset:getById', async (_event, id: string) => {
    return assetService.getAssetById(id)
  })

  handle(
    'asset:add',
    async (
      _event,
      data: {
        versionId: string
        name: string
        filePath: string
        fileSize: number
        fileType: string
        contentType: string
      }
    ) => {
      return assetService.addAsset(data)
    }
  )

  handle(
    'asset:addBatch',
    async (
      _event,
      versionId: string,
      files: Array<{
        name: string
        filePath: string
        fileSize: number
        fileType: string
        contentType: string
      }>
    ) => {
      return assetService.addAssetsBatch(versionId, files)
    }
  )

  handle('asset:delete', async (_event, id: string) => {
    assetService.deleteAsset(id)
    return { success: true }
  })

  handle('asset:copyImage', async (_event, assetId: string) => {
    return assetService.copyImageToClipboard(assetId)
  })

  handle('asset:openInExplorer', async (_event, filePath: string) => {
    assetService.openFileInExplorer(filePath)
    return { success: true }
  })

  handle('asset:getTags', async (_event, assetId: string) => {
    return assetService.getAssetTags(assetId)
  })

  handle('asset:addTag', async (_event, assetId: string, tagId: string) => {
    assetService.addTagToAsset(assetId, tagId)
    return { success: true }
  })

  handle('asset:removeTag', async (_event, assetId: string, tagId: string) => {
    assetService.removeTagFromAsset(assetId, tagId)
    return { success: true }
  })

  handle('asset:readFileContent', async (_event, filePath: string) => {
    return assetService.readFileContent(filePath)
  })

  handle('asset:getLocalUrl', async (_event, filePath: string) => {
    return assetService.getAssetLocalUrl(filePath)
  })

  handle('asset:migrateAll', async () => {
    return assetService.migrateAllAssetsToStorage()
  })

  handle('asset:getStorageStats', async () => {
    return assetService.getStorageStatistics()
  })

  handle('asset:listByProject', async (_event, projectId: string) => {
    return assetService.getAssetsByProject(projectId)
  })

  handle('asset:searchByProject', async (_event, projectId: string, query?: string, contentType?: string) => {
    return assetService.searchAssetsByProject(projectId, query, contentType)
  })

  handle('asset:listByPrompt', async (_event, promptId: string) => {
    return assetService.getAssetsByPrompt(promptId)
  })

  handle('asset:getPromptByAsset', async (_event, assetId: string) => {
    return assetService.getPromptByAsset(assetId)
  })

  handle('asset:normalizePaths', async () => {
    return assetService.normalizeAllAssetPaths()
  })
}
