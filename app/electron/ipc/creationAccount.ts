import { handle } from './helpers'
import * as creationAccountService from '../services/creationAccount'

export function registerCreationAccountHandlers(): void {
  handle('creationAccount:list', async () => {
    return creationAccountService.getCreationAccounts()
  })

  handle('creationAccount:getById', async (_event, id: string) => {
    return creationAccountService.getCreationAccount(id)
  })

  handle(
    'creationAccount:create',
    async (
      _event,
      data: {
        platform: string
        platformName: string
        accountName: string
        profileId: string
        remarks?: string
      }
    ) => {
      return creationAccountService.createCreationAccount(data)
    }
  )

  handle(
    'creationAccount:update',
    async (
      _event,
      id: string,
      data: Partial<{
        platform?: string
        platformName?: string
        accountName?: string
        profileId?: string
        remarks?: string
      }>
    ) => {
      return creationAccountService.updateCreationAccount(id, data)
    }
  )

  handle('creationAccount:delete', async (_event, id: string) => {
    creationAccountService.deleteCreationAccount(id)
    return { success: true }
  })
}
