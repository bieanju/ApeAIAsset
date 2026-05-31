import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ParamTemplate, ParamField } from '../types'
import { waitForAPI, unwrapIpcResult } from '../utils/api'

export const useParamTemplateStore = defineStore('paramTemplate', () => {
  const currentTemplate = ref<(ParamTemplate & { fields: ParamField[] }) | null>(null)
  const loading = ref(false)

  async function fetchByProjectAndType(projectId: string, contentType: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      currentTemplate.value = unwrapIpcResult<any>(await api.paramTemplate.getByProjectAndType(projectId, contentType))
    } finally {
      loading.value = false
    }
  }

  async function createTemplate(data: {
    projectId: string
    contentType: string
    fields: Array<{
      name: string
      fieldType: string
      options?: string
      required?: number
      sortOrder?: number
    }>
  }) {
    const api = await waitForAPI()
    currentTemplate.value = unwrapIpcResult<any>(await api.paramTemplate.create(data))
    return currentTemplate.value
  }

  async function addField(
    templateId: string,
    data: { name: string; fieldType: string; options?: string; required?: number; sortOrder?: number }
  ) {
    const api = await waitForAPI()
    const field = unwrapIpcResult<ParamField>(await api.paramTemplate.addField(templateId, data))
    if (currentTemplate.value) {
      currentTemplate.value.fields.push(field)
    }
    return field
  }

  async function updateField(
    id: string,
    data: Partial<{ name: string; fieldType: string; options: string | null; required: number; sortOrder: number }>
  ) {
    const api = await waitForAPI()
    const updated = unwrapIpcResult<ParamField>(await api.paramTemplate.updateField(id, data))
    if (currentTemplate.value) {
      const index = currentTemplate.value.fields.findIndex((f) => f.id === id)
      if (index !== -1) currentTemplate.value.fields[index] = updated
    }
    return updated
  }

  async function deleteField(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.paramTemplate.deleteField(id))
    if (currentTemplate.value) {
      currentTemplate.value.fields = currentTemplate.value.fields.filter((f) => f.id !== id)
    }
  }

  return {
    currentTemplate,
    loading,
    fetchByProjectAndType,
    createTemplate,
    addField,
    updateField,
    deleteField,
  }
})
