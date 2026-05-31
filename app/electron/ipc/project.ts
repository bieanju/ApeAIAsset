import { handle } from './helpers'
import * as projectService from '../services/project'

export function registerProjectHandlers(): void {
  handle('project:list', async () => {
    return projectService.getAllProjects()
  })

  handle('project:getById', async (_event, id: string) => {
    return projectService.getProjectById(id)
  })

  handle(
    'project:create',
    async (_event, data: { name: string; description?: string; storagePath: string }) => {
      return projectService.createProject(data)
    }
  )

  handle(
    'project:update',
    async (_event, id: string, data: Partial<{ name: string; description: string | null; coverPath: string | null }>) => {
      return projectService.updateProject(id, data)
    }
  )

  handle('project:delete', async (_event, id: string) => {
    projectService.deleteProject(id)
    return { success: true }
  })

  handle('project:search', async (_event, query: string) => {
    return projectService.searchProjects(query)
  })

  handle('project:getStats', async (_event, id: string) => {
    return projectService.getProjectStats(id)
  })

  handle('project:getWithDetails', async (_event, id: string) => {
    return projectService.getProjectWithDetails(id)
  })
}
