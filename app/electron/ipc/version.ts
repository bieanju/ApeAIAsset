import { handle } from './helpers'
import * as versionService from '../services/version'

export function registerVersionHandlers(): void {
  handle('version:list', async (_event, promptId: string) => {
    return versionService.getVersionsByPrompt(promptId)
  })

  handle('version:getById', async (_event, id: string) => {
    return versionService.getVersionById(id)
  })

  handle(
    'version:create',
    async (_event, data: { promptId: string; content: string; note?: string }) => {
      return versionService.createVersion(data)
    }
  )

  handle('version:updateNote', async (_event, id: string, note: string) => {
    return versionService.updateVersionNote(id, note)
  })

  handle('version:updateContent', async (_event, id: string, content: string) => {
    return versionService.updateVersionContent(id, content)
  })

  handle('version:delete', async (_event, id: string) => {
    versionService.deleteVersion(id)
    return { success: true }
  })

  handle('version:getParamValues', async (_event, versionId: string) => {
    return versionService.getVersionParamValues(versionId)
  })

  handle(
    'version:setParamValues',
    async (_event, versionId: string, values: Array<{ fieldId: string; value: string | null }>) => {
      versionService.setVersionParamValues(versionId, values)
      return { success: true }
    }
  )

  handle('version:compare', async (_event, oldVersionId: string, newVersionId: string) => {
    return versionService.compareVersions(oldVersionId, newVersionId)
  })
}
