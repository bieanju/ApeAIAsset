import { handle } from './helpers'
import * as tagService from '../services/tag'

export function registerTagHandlers(): void {
  handle('tag:list', async (_event, projectId: string) => {
    return tagService.getTagsByProject(projectId)
  })

  handle('tag:getById', async (_event, id: string) => {
    return tagService.getTagById(id)
  })

  handle(
    'tag:create',
    async (_event, data: { projectId: string; name: string; color?: string }) => {
      return tagService.createTag(data)
    }
  )

  handle(
    'tag:update',
    async (_event, id: string, data: Partial<{ name: string; color: string }>) => {
      return tagService.updateTag(id, data)
    }
  )

  handle('tag:delete', async (_event, id: string) => {
    tagService.deleteTag(id)
    return { success: true }
  })

  handle('tag:batchAddToPrompts', async (_event, promptIds: string[], tagId: string) => {
    tagService.batchAddTagsToPrompts(promptIds, tagId)
    return { success: true }
  })

  handle('tag:batchRemoveFromPrompts', async (_event, promptIds: string[], tagId: string) => {
    tagService.batchRemoveTagsFromPrompts(promptIds, tagId)
    return { success: true }
  })
}
