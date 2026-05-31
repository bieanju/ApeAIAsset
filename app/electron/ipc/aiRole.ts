import { handle } from './helpers'
import * as aiRoleService from '../services/aiRole'

export function registerAIRoleHandlers(): void {
  handle('aiRole:list', async () => {
    return aiRoleService.listRoles()
  })

  handle('aiRole:listByType', async (_event, type: string) => {
    return aiRoleService.listRolesByType(type)
  })

  handle('aiRole:getById', async (_event, id: string) => {
    return aiRoleService.getRoleById(id)
  })

  handle('aiRole:getByName', async (_event, name: string) => {
    return aiRoleService.getRoleByName(name)
  })

  handle('aiRole:getSystemPrompt', async (_event, name: string) => {
    return aiRoleService.getRoleSystemPrompt(name)
  })

  handle('aiRole:create', async (_event, data: {
    name: string
    type: 'text' | 'vision'
    category: string
    systemPrompt: string
    description?: string
    sortOrder?: number
  }) => {
    return aiRoleService.createRole(data)
  })

  handle('aiRole:update', async (_event, id: string, data: {
    name?: string
    type?: 'text' | 'vision'
    category?: string
    systemPrompt?: string
    description?: string | null
    isEnabled?: boolean
    sortOrder?: number
  }) => {
    return aiRoleService.updateRole(id, data)
  })

  handle('aiRole:delete', async (_event, id: string) => {
    return aiRoleService.deleteRole(id)
  })
}
