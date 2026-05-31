import { handle } from './helpers'
import * as settingsService from '../services/settings'
import * as assetService from '../services/asset'

export function registerSettingsHandlers(): void {
  handle('settings:get', async () => {
    return settingsService.getSettings()
  })

  handle('settings:update', async (_event, key: string, value: string) => {
    settingsService.updateSetting(key, value)
    return { success: true }
  })

  handle('settings:backup', async () => {
    return settingsService.backupDatabase()
  })

  handle('settings:restore', async () => {
    return settingsService.restoreDatabase()
  })

  handle('settings:selectStoragePath', async () => {
    return settingsService.selectStoragePathDialog()
  })

  handle('settings:updateStoragePath', async (_event, newPath: string) => {
    return settingsService.updateStoragePath(newPath)
  })

  handle('settings:checkMigrationNeeded', async () => {
    return settingsService.checkMigrationNeeded()
  })

  handle('settings:getStorageStatistics', async () => {
    return assetService.getStorageStatistics()
  })

  handle('settings:migrateAssets', async () => {
    return assetService.migrateAllAssetsToStorage()
  })
}
