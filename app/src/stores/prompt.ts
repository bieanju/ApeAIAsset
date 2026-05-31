import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Prompt, PromptListItem, Tag } from '../types'
import { waitForAPI, unwrapIpcResult } from '../utils/api'

export const usePromptStore = defineStore('prompt', () => {
  const prompts = ref<PromptListItem[]>([])
  const currentPrompt = ref<Prompt | null>(null)
  const loading = ref(false)
  const isSearching = ref(false)
  const searchQuery = ref('')

  const currentPage = ref(1)
  const pageSize = ref(10)
  const totalPrompts = ref(0)

  const totalPages = computed(() => Math.ceil(totalPrompts.value / pageSize.value) || 1)

  async function fetchPromptsByCategory(categoryIds: string[], page = 1) {
    const api = await waitForAPI()
    loading.value = true
    isSearching.value = false
    searchQuery.value = ''
    currentPage.value = page
    try {
      const result = unwrapIpcResult<{ items: PromptListItem[]; total: number }>(await api.prompt.listPaginated(categoryIds, page, pageSize.value))
      prompts.value = result.items
      totalPrompts.value = result.total
    } finally {
      loading.value = false
    }
  }

  function setPage(page: number) {
    currentPage.value = page
  }

  function setPageSize(size: number) {
    pageSize.value = size
  }

  async function fetchPromptById(id: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      currentPrompt.value = unwrapIpcResult<Prompt>(await api.prompt.getById(id))
    } finally {
      loading.value = false
    }
  }

  async function createPrompt(data: {
    categoryId: string
    name: string
    initialContent?: string
    note?: string
  }) {
    const api = await waitForAPI()
    const prompt = unwrapIpcResult<PromptListItem>(await api.prompt.create(data))
    prompts.value.unshift(prompt)
    return prompt
  }

  async function updatePrompt(id: string, data: Partial<{ name: string; categoryId: string }>) {
  const api = await waitForAPI()
  const updated = unwrapIpcResult<Prompt>(await api.prompt.update(id, data))
  const index = prompts.value.findIndex((p) => p.id === id)
  if (index !== -1) prompts.value[index] = { ...prompts.value[index], ...updated }
  if (currentPrompt.value?.id === id) currentPrompt.value = updated
  return updated
}

  async function deletePrompt(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.prompt.delete(id))
    prompts.value = prompts.value.filter((p) => p.id !== id)
    if (currentPrompt.value?.id === id) currentPrompt.value = null
  }

  async function searchPrompts(query: string, projectId?: string) {
    const api = await waitForAPI()
    loading.value = true
    isSearching.value = true
    searchQuery.value = query
    try {
      prompts.value = unwrapIpcResult<PromptListItem[]>(await api.prompt.search(query, projectId))
      totalPrompts.value = prompts.value.length
    } finally {
      loading.value = false
    }
  }

  async function getPromptTags(promptId: string) {
    const api = await waitForAPI()
    return unwrapIpcResult<Tag[]>(await api.prompt.getTags(promptId))
  }

  async function addTagToPrompt(promptId: string, tagId: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.prompt.addTag(promptId, tagId))
  }

  async function removeTagFromPrompt(promptId: string, tagId: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.prompt.removeTag(promptId, tagId))
  }

  return {
    prompts,
    currentPrompt,
    loading,
    isSearching,
    searchQuery,
    currentPage,
    pageSize,
    totalPrompts,
    totalPages,
    fetchPromptsByCategory,
    fetchPromptById,
    createPrompt,
    updatePrompt,
    deletePrompt,
    searchPrompts,
    getPromptTags,
    addTagToPrompt,
    removeTagFromPrompt,
    setPage,
    setPageSize,
  }
})
