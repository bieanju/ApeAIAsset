import { handle } from './helpers'
import * as categoryService from '../services/category'

export function registerCategoryHandlers(): void {
  handle('category:list', async (_event, projectId: string) => {
    return categoryService.getCategoriesByProject(projectId)
  })

  handle('category:tree', async (_event, projectId: string) => {
    return categoryService.getCategoryTree(projectId)
  })

  handle('category:getById', async (_event, id: string) => {
    return categoryService.getCategoryById(id)
  })

  handle(
    'category:create',
    async (
      _event,
      data: { projectId: string; parentId?: string; name: string; contentType: string; sortOrder?: number }
    ) => {
      return categoryService.createCategory(data)
    }
  )

  handle(
    'category:update',
    async (_event, id: string, data: Partial<{ name: string; parentId: string | null; sortOrder: number }>) => {
      return categoryService.updateCategory(id, data)
    }
  )

  handle('category:delete', async (_event, id: string) => {
    categoryService.deleteCategory(id)
    return { success: true }
  })

  handle(
    'category:move',
    async (_event, id: string, newParentId: string | null, sortOrder: number) => {
      return categoryService.moveCategory(id, newParentId, sortOrder)
    }
  )
}
