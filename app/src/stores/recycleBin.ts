import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RecycleBinItem } from '../types'
import { waitForAPI, unwrapIpcResult } from '../utils/api'

export const useRecycleBinStore = defineStore('recycleBin', () => {
  const deletedItems = ref<RecycleBinItem[]>([])
  const loading = ref(false)

  const itemCount = computed(() => deletedItems.value.length)

  async function fetchDeletedItems() {
    const api = await waitForAPI()
    loading.value = true
    try {
      deletedItems.value = unwrapIpcResult<RecycleBinItem[]>(await api.recycleBin.list())
    } finally {
      loading.value = false
    }
  }

  async function restoreItem(id: string, type: 'project' | 'category' | 'prompt' | 'template') {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.recycleBin.restore({ id, type }))
    await fetchDeletedItems()
  }

  async function permanentDelete(id: string, type: 'project' | 'category' | 'prompt' | 'template') {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.recycleBin.permanentDelete({ id, type }))
    await fetchDeletedItems()
  }

  async function emptyBin() {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.recycleBin.empty())
    await fetchDeletedItems()
  }

  return { deletedItems, loading, itemCount, fetchDeletedItems, restoreItem, permanentDelete, emptyBin }
})
