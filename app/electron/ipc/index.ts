import { handle } from './helpers'
import { registerProjectHandlers } from './project'
import { registerCategoryHandlers } from './category'
import { registerPromptHandlers } from './prompt'
import { registerVersionHandlers } from './version'
import { registerAssetHandlers } from './asset'
import { registerTagHandlers } from './tag'
import { registerParamTemplateHandlers } from './paramTemplate'
import { registerTemplateHandlers } from './template'
import { registerDashboardHandlers } from './dashboard'
import { registerSettingsHandlers } from './settings'
import { registerDialogHandlers } from './dialog'
import { registerCreationBrowserHandlers } from './creationBrowser'
import { registerCreationAccountHandlers } from './creationAccount'
import { registerCreationPlatformHandlers } from './creationPlatform'
import { registerClipboardHandlers } from './clipboard'
import { registerToolbarHandlers } from './toolbar'
import { registerThemeHandlers } from './theme'
import { registerWindowDragHandlers } from './windowDrag'
import { registerAIHandlers } from './ai'
import { registerAIRoleHandlers } from './aiRole'
import { registerActivationHandlers } from './activation'
import { registerRecycleBinHandlers } from './recycleBin'

export function registerIpcHandlers() {
  handle('ping', async () => {
    return 'pong'
  })

  registerProjectHandlers()
  registerCategoryHandlers()
  registerPromptHandlers()
  registerVersionHandlers()
  registerAssetHandlers()
  registerTagHandlers()
  registerParamTemplateHandlers()
  registerTemplateHandlers()
  registerDashboardHandlers()
  registerSettingsHandlers()
  registerDialogHandlers()
  registerCreationBrowserHandlers()
  registerCreationAccountHandlers()
  registerCreationPlatformHandlers()
  registerClipboardHandlers()
  registerToolbarHandlers()
  registerThemeHandlers()
  registerWindowDragHandlers()
  registerAIHandlers()
  registerAIRoleHandlers()
  registerActivationHandlers()
  registerRecycleBinHandlers()
}
