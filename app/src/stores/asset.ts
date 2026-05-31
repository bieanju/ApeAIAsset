import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Asset, MigrationResult, StorageStats } from '../types'
import { waitForAPI, unwrapIpcResult } from '../utils/api'

export const useAssetStore = defineStore('asset', () => {
  const assets = ref<Asset[]>([])
  const loading = ref(false)
  const promptAssets = ref<Asset[]>([])
  const promptAssetsLoading = ref(false)

  async function fetchAssetsByVersion(versionId: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      assets.value = unwrapIpcResult<Asset[]>(await api.asset.list(versionId))
    } finally {
      loading.value = false
    }
  }

  async function fetchAssetsByPrompt(promptId: string) {
    const api = await waitForAPI()
    promptAssetsLoading.value = true
    try {
      promptAssets.value = unwrapIpcResult<Asset[]>(await api.asset.listByPrompt(promptId))
    } finally {
      promptAssetsLoading.value = false
    }
  }

  async function addAsset(data: {
    versionId: string
    name: string
    filePath: string
    fileSize: number
    fileType: string
    contentType: string
  }) {
    const api = await waitForAPI()
    const asset = unwrapIpcResult<Asset>(await api.asset.add(data))
    assets.value.push(asset)
    return asset
  }

  async function addAssetsBatch(
    versionId: string,
    files: Array<{
      name: string
      filePath: string
      fileSize: number
      fileType: string
      contentType: string
    }>
  ) {
    const api = await waitForAPI()
    const newAssets = unwrapIpcResult<Asset[]>(await api.asset.addBatch(versionId, files))
    assets.value.push(...newAssets)
    return newAssets
  }

  async function deleteAsset(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.asset.delete(id))
    assets.value = assets.value.filter((a) => a.id !== id)
  }

  async function copyImageToClipboard(assetId: string) {
    const api = await waitForAPI()
    return unwrapIpcResult<void>(await api.asset.copyImage(assetId))
  }

  async function openInExplorer(filePath: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.asset.openInExplorer(filePath))
  }

  async function migrateAllAssets(): Promise<MigrationResult> {
    const api = await waitForAPI()
    return unwrapIpcResult<MigrationResult>(await api.asset.migrateAll())
  }

  async function getStorageStats(): Promise<StorageStats> {
    const api = await waitForAPI()
    return unwrapIpcResult<StorageStats>(await api.asset.getStorageStats())
  }

  return {
    assets,
    loading,
    promptAssets,
    promptAssetsLoading,
    fetchAssetsByVersion,
    fetchAssetsByPrompt,
    addAsset,
    addAssetsBatch,
    deleteAsset,
    copyImageToClipboard,
    openInExplorer,
    migrateAllAssets,
    getStorageStats,
  }
})
