import { handle } from './helpers'
import * as paramTemplateService from '../services/paramTemplate'
import type { FieldType } from '../../src/types'

export function registerParamTemplateHandlers(): void {
  handle(
    'paramTemplate:getByProjectAndType',
    async (_event, projectId: string, contentType: string) => {
      return paramTemplateService.getParamTemplateByProjectAndType(projectId, contentType)
    }
  )

  handle(
    'paramTemplate:create',
    async (
      _event,
      data: {
        projectId: string
        contentType: string
        fields: Array<{
          name: string
          fieldType: string
          options?: string
          required?: number
          sortOrder?: number
        }>
      }
    ) => {
      return paramTemplateService.createParamTemplate(data)
    }
  )

  handle(
    'paramTemplate:addField',
    async (
      _event,
      templateId: string,
      data: { name: string; fieldType: string; options?: string; required?: number; sortOrder?: number }
    ) => {
      return paramTemplateService.addParamField(templateId, data)
    }
  )

  handle(
    'paramTemplate:updateField',
    async (
      _event,
      id: string,
      data: Partial<{ name: string; fieldType: FieldType; options: string | null; required: number; sortOrder: number }>
    ) => {
      return paramTemplateService.updateParamField(id, data)
    }
  )

  handle('paramTemplate:deleteField', async (_event, id: string) => {
    paramTemplateService.deleteParamField(id)
    return { success: true }
  })

  handle('paramTemplate:getFields', async (_event, templateId: string) => {
    return paramTemplateService.getParamFieldsByTemplate(templateId)
  })
}
