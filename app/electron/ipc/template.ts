import { handle } from './helpers'
import * as templateService from '../services/template'

export function registerTemplateHandlers(): void {
  handle('templateCategory:list', async (_event, contentType?: string) => {
    return templateService.getTemplateCategories(contentType)
  })

  handle(
    'templateCategory:create',
    async (_event, data: { name: string; contentType: string; sortOrder?: number }) => {
      return templateService.createTemplateCategory(data)
    }
  )

  handle(
    'templateCategory:update',
    async (_event, id: string, data: Partial<{ name: string; sortOrder: number }>) => {
      return templateService.updateTemplateCategory(id, data)
    }
  )

  handle('templateCategory:delete', async (_event, id: string) => {
    templateService.deleteTemplateCategory(id)
    return { success: true }
  })

  handle('template:list', async (_event, categoryId?: string, contentType?: string) => {
    return templateService.getPublicTemplates(categoryId, contentType)
  })

  handle('template:getById', async (_event, id: string) => {
    return templateService.getPublicTemplateById(id)
  })

  handle(
    'template:create',
    async (
      _event,
      data: {
        categoryId: string
        name: string
        contentType: string
        content: string
        description?: string
        paramValues?: Array<{ fieldName: string; fieldType: string; value: string | null }>
      }
    ) => {
      return templateService.createPublicTemplate(data)
    }
  )

  handle(
    'template:update',
    async (
      _event,
      id: string,
      data: Partial<{ name: string; content: string; description: string | null; categoryId: string }>
    ) => {
      return templateService.updatePublicTemplate(id, data)
    }
  )

  handle('template:delete', async (_event, id: string) => {
    templateService.deletePublicTemplate(id)
    return { success: true }
  })

  handle('template:incrementUseCount', async (_event, id: string) => {
    templateService.incrementTemplateUseCount(id)
    return { success: true }
  })

  handle('template:getParamValues', async (_event, templateId: string) => {
    return templateService.getTemplateParamValues(templateId)
  })
}
