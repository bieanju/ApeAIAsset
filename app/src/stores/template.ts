import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { PublicTemplate, TemplateCategory } from '../types'
import { unwrapIpcResult } from '../utils/api'

export const useTemplateStore = defineStore('template', () => {
  const templates = ref<PublicTemplate[]>([])
  const categories = ref<TemplateCategory[]>([])
  const loading = ref(false)

  async function fetchCategories(contentType?: string) {
    categories.value = unwrapIpcResult<TemplateCategory[]>(await window.api.templateCategory.list(contentType))
  }

  async function fetchTemplates(categoryId?: string, contentType?: string) {
    loading.value = true
    try {
      templates.value = unwrapIpcResult<PublicTemplate[]>(await window.api.template.list(categoryId, contentType))
    } finally {
      loading.value = false
    }
  }

  async function createTemplate(data: {
    categoryId: string
    name: string
    contentType: string
    content: string
    description?: string
    paramValues?: Array<{ fieldName: string; fieldType: string; value: string | null }>
  }) {
    const template = unwrapIpcResult<PublicTemplate>(await window.api.template.create(data))
    templates.value.unshift(template)
    return template
  }

  async function updateTemplate(
    id: string,
    data: Partial<{ name: string; content: string; description: string | null; categoryId: string }>
  ) {
    const updated = unwrapIpcResult<PublicTemplate>(await window.api.template.update(id, data))
    const index = templates.value.findIndex((t) => t.id === id)
    if (index !== -1) templates.value[index] = updated
    return updated
  }

  async function deleteTemplate(id: string) {
    unwrapIpcResult<void>(await window.api.template.delete(id))
    templates.value = templates.value.filter((t) => t.id !== id)
  }

  async function incrementUseCount(id: string) {
    unwrapIpcResult<void>(await window.api.template.incrementUseCount(id))
    const template = templates.value.find((t) => t.id === id)
    if (template) template.useCount++
  }

  async function getParamValues(templateId: string) {
    return unwrapIpcResult<any>(await window.api.template.getParamValues(templateId))
  }

  return {
    templates,
    categories,
    loading,
    fetchCategories,
    fetchTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    incrementUseCount,
    getParamValues,
  }
})
