import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Project, ProjectStats } from '../types'
import { unwrapIpcResult } from '../utils/api'

function waitForAPI(): Promise<typeof window.api> {
  if (window.api?.project) {
    return Promise.resolve(window.api)
  }
  return new Promise((resolve, reject) => {
    const maxAttempts = 50
    let attempts = 0
    const interval = setInterval(() => {
      attempts++
      if (window.api?.project) {
        clearInterval(interval)
        resolve(window.api)
      } else if (attempts >= maxAttempts) {
        clearInterval(interval)
        reject(new Error('API not available after waiting'))
      }
    }, 100)
  })
}

export const useProjectStore = defineStore('project', () => {
  const projects = ref<Project[]>([])
  const currentProject = ref<Project | null>(null)
  const currentStats = ref<ProjectStats | null>(null)
  const loading = ref(false)

  async function fetchProjects() {
    const api = await waitForAPI()
    loading.value = true
    try {
      projects.value = unwrapIpcResult<Project[]>(await api.project.list())
    } finally {
      loading.value = false
    }
  }

  async function fetchProjectById(id: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      currentProject.value = unwrapIpcResult<Project>(await api.project.getById(id))
      if (currentProject.value) {
        currentStats.value = unwrapIpcResult<ProjectStats>(await api.project.getStats(id))
      }
    } finally {
      loading.value = false
    }
  }

  async function createProject(data: { name: string; description?: string; storagePath: string }) {
    const api = await waitForAPI()
    const project = unwrapIpcResult<Project>(await api.project.create(data))
    projects.value.unshift(project)
    return project
  }

  async function updateProject(
    id: string,
    data: Partial<{ name: string; description: string | null; coverPath: string | null }>
  ) {
    const api = await waitForAPI()
    const updated = unwrapIpcResult<Project>(await api.project.update(id, data))
    const index = projects.value.findIndex((p) => p.id === id)
    if (index !== -1) projects.value[index] = updated
    if (currentProject.value?.id === id) currentProject.value = updated
    return updated
  }

  async function deleteProject(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.project.delete(id))
    projects.value = projects.value.filter((p) => p.id !== id)
    if (currentProject.value?.id === id) {
      currentProject.value = null
      currentStats.value = null
    }
  }

  async function searchProjects(query: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      projects.value = unwrapIpcResult<Project[]>(await api.project.search(query))
    } finally {
      loading.value = false
    }
  }

  return {
    projects,
    currentProject,
    currentStats,
    loading,
    fetchProjects,
    fetchProjectById,
    createProject,
    updateProject,
    deleteProject,
    searchProjects,
  }
})
