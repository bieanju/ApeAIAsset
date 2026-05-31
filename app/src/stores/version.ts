import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Version, ParamValue } from '../types'
import { waitForAPI, unwrapIpcResult } from '../utils/api'

export const useVersionStore = defineStore('version', () => {
  const versions = ref<Version[]>([])
  const currentVersion = ref<Version | null>(null)
  const loading = ref(false)

  async function fetchVersions(promptId: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      versions.value = unwrapIpcResult<Version[]>(await api.version.list(promptId))
    } finally {
      loading.value = false
    }
  }

  async function fetchVersionById(id: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      currentVersion.value = unwrapIpcResult<Version>(await api.version.getById(id))
    } finally {
      loading.value = false
    }
  }

  async function createVersion(data: { promptId: string; content: string; note?: string }) {
    const api = await waitForAPI()
    const version = unwrapIpcResult<Version>(await api.version.create(data))
    versions.value.unshift(version)
    return version
  }

  async function updateVersionNote(id: string, note: string) {
    const api = await waitForAPI()
    const updated = unwrapIpcResult<Version>(await api.version.updateNote(id, note))
    const index = versions.value.findIndex((v) => v.id === id)
    if (index !== -1) versions.value[index] = updated
    if (currentVersion.value?.id === id) currentVersion.value = updated
    return updated
  }

  async function deleteVersion(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.version.delete(id))
    versions.value = versions.value.filter((v) => v.id !== id)
    if (currentVersion.value?.id === id) currentVersion.value = null
  }

  async function getParamValues(versionId: string) {
    const api = await waitForAPI()
    return unwrapIpcResult<ParamValue[]>(await api.version.getParamValues(versionId))
  }

  async function setParamValues(versionId: string, values: Array<{ fieldId: string; value: string | null }>) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.version.setParamValues(versionId, values))
  }

  async function compareVersions(oldVersionId: string, newVersionId: string) {
    const api = await waitForAPI()
    return unwrapIpcResult<any>(await api.version.compare(oldVersionId, newVersionId))
  }

  return {
    versions,
    currentVersion,
    loading,
    fetchVersions,
    fetchVersionById,
    createVersion,
    updateVersionNote,
    deleteVersion,
    getParamValues,
    setParamValues,
    compareVersions,
  }
})
