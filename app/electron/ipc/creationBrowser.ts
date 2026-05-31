import { handle } from './helpers'
import * as creationBrowserService from '../services/creationBrowser'

export function registerCreationBrowserHandlers(): void {
  handle('creationBrowser:listProfiles', async () => {
    return creationBrowserService.getBrowserProfiles()
  })

  handle('creationBrowser:createProfile', async (_event, name: string) => {
    return creationBrowserService.createBrowserProfile(name)
  })

  handle('creationBrowser:updateProfile', async (_event, id: string, name: string) => {
    return creationBrowserService.updateBrowserProfile(id, name)
  })

  handle('creationBrowser:deleteProfile', async (_event, id: string) => {
    creationBrowserService.deleteBrowserProfile(id)
    return { success: true }
  })

  handle('creationBrowser:openWindow', async (_event, profileId: string, url: string, profileName?: string, accountId?: string) => {
    return creationBrowserService.openBrowserWindow(profileId, url, profileName, accountId)
  })

  handle('creationBrowser:closeWindow', async (_event, profileId: string) => {
    creationBrowserService.closeBrowserWindow(profileId)
    return { success: true }
  })

  handle('creationBrowser:getOpenWindows', async () => {
    return creationBrowserService.getOpenBrowserWindows()
  })
}
