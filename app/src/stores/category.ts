import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Category, CategoryNode } from '../types'
import { waitForAPI, unwrapIpcResult } from '../utils/api'

export const useCategoryStore = defineStore('category', () => {
  const categories = ref<Category[]>([])
  const categoryTree = ref<CategoryNode[]>([])
  const loading = ref(false)

  async function fetchCategories(projectId: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      categories.value = unwrapIpcResult<Category[]>(await api.category.list(projectId))
    } finally {
      loading.value = false
    }
  }

  async function fetchCategoryTree(projectId: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      categoryTree.value = unwrapIpcResult<CategoryNode[]>(await api.category.tree(projectId))
    } catch (error) {
      console.error('[ERROR-STORE] fetchCategoryTree 失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  async function createCategory(data: {
    projectId: string
    parentId?: string
    name: string
    contentType: string
    sortOrder?: number
  }) {
    const api = await waitForAPI()
    const category = unwrapIpcResult<Category>(await api.category.create(data))
    categories.value.push(category)
    return category
  }

  async function updateCategory(
    id: string,
    data: Partial<{ name: string; parentId: string | null; sortOrder: number }>
  ) {
    const api = await waitForAPI()
    const updated = unwrapIpcResult<Category>(await api.category.update(id, data))
    const index = categories.value.findIndex((c) => c.id === id)
    if (index !== -1) categories.value[index] = updated
    return updated
  }

  async function deleteCategory(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.category.delete(id))
    categories.value = categories.value.filter((c) => c.id !== id)
  }

  async function moveCategory(id: string, newParentId: string | null, sortOrder: number) {
    const api = await waitForAPI()
    return unwrapIpcResult<Category>(await api.category.move(id, newParentId, sortOrder))
  }

  return {
    categories,
    categoryTree,
    loading,
    fetchCategories,
    fetchCategoryTree,
    createCategory,
    updateCategory,
    deleteCategory,
    moveCategory,
  }
})
