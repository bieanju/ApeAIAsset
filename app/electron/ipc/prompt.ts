import { handle } from './helpers'
import * as promptService from '../services/prompt'

export function registerPromptHandlers(): void {
  handle('prompt:list', async (_event, categoryIds: string[]) => {
    return promptService.getPromptsByCategory(categoryIds)
  })

  handle('prompt:listPaginated', async (_event, categoryIds: string[], page: number, pageSize: number) => {
    return promptService.getPromptsByCategoryPaginated(categoryIds, page, pageSize)
  })

  handle('prompt:getById', async (_event, id: string) => {
    return promptService.getPromptById(id)
  })

  handle(
    'prompt:create',
    async (_event, data: { categoryId: string; name: string; initialContent?: string; note?: string }) => {
      return promptService.createPrompt(data)
    }
  )

  handle(
    'prompt:update',
    async (_event, id: string, data: Partial<{ name: string; categoryId: string }>) => {
      return promptService.updatePrompt(id, data)
    }
  )

  handle('prompt:delete', async (_event, id: string) => {
    promptService.deletePrompt(id)
    return { success: true }
  })

  handle('prompt:search', async (_event, query: string, projectId?: string) => {
    return promptService.searchPrompts(query, projectId)
  })

  handle('prompt:getTags', async (_event, promptId: string) => {
    return promptService.getPromptTags(promptId)
  })

  handle('prompt:addTag', async (_event, promptId: string, tagId: string) => {
    promptService.addTagToPrompt(promptId, tagId)
    return { success: true }
  })

  handle('prompt:removeTag', async (_event, promptId: string, tagId: string) => {
    promptService.removeTagFromPrompt(promptId, tagId)
    return { success: true }
  })

  handle('prompt:searchFullText', async (_event, query: string, projectId?: string) => {
    return promptService.searchPromptsFullText(query, projectId)
  })

  handle('prompt:createFromImage', async (_event, data: {
    categoryId: string
    name: string
    imagePath: string
  }) => {
    return promptService.createPromptFromImage(data)
  })
}
