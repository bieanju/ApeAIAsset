import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Tag } from '../types'
import { waitForAPI, unwrapIpcResult } from '../utils/api'

export const useTagStore = defineStore('tag', () => {
  const tags = ref<Tag[]>([])
  const loading = ref(false)

  async function fetchTags(projectId: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      tags.value = unwrapIpcResult<Tag[]>(await api.tag.list(projectId))
    } finally {
      loading.value = false
    }
  }

  async function createTag(data: { projectId: string; name: string; color?: string }) {
    const api = await waitForAPI()
    const tag = unwrapIpcResult<Tag>(await api.tag.create(data))
    tags.value.push(tag)
    return tag
  }

  async function updateTag(id: string, data: Partial<{ name: string; color: string }>) {
    const api = await waitForAPI()
    const updated = unwrapIpcResult<Tag>(await api.tag.update(id, data))
    const index = tags.value.findIndex((t) => t.id === id)
    if (index !== -1) tags.value[index] = updated
    return updated
  }

  async function deleteTag(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.tag.delete(id))
    tags.value = tags.value.filter((t) => t.id !== id)
  }

  async function batchAddToPrompts(promptIds: string[], tagId: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.tag.batchAddToPrompts(promptIds, tagId))
  }

  async function batchRemoveFromPrompts(promptIds: string[], tagId: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.tag.batchRemoveFromPrompts(promptIds, tagId))
  }

  return {
    tags,
    loading,
    fetchTags,
    createTag,
    updateTag,
    deleteTag,
    batchAddToPrompts,
    batchRemoveFromPrompts,
  }
})
