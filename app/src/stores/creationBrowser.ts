import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  CreationBrowserProfile,
  CreationAccount,
  CreationPresetPlatform,
  CreationBookmark,
} from '../types'
import { unwrapIpcResult } from '../utils/api'

function waitForAPI(): Promise<typeof window.api> {
  return new Promise((resolve, reject) => {
    if (window.api) {
      resolve(window.api)
      return
    }
    
    const maxAttempts = 100
    let attempts = 0
    const interval = setInterval(() => {
      attempts++
      if (window.api) {
        clearInterval(interval)
        resolve(window.api)
      } else if (attempts >= maxAttempts) {
        clearInterval(interval)
        reject(new Error('API not available after waiting'))
      }
    }, 50)
  })
}

export const useCreationBrowserStore = defineStore('creationBrowser', () => {
  const profiles = ref<CreationBrowserProfile[]>([])
  const accounts = ref<CreationAccount[]>([])
  const presetPlatforms = ref<CreationPresetPlatform[]>([])
  const bookmarks = ref<CreationBookmark[]>([])
  const openWindows = ref<string[]>([])
  const loading = ref(false)

  // Profiles
  async function fetchProfiles() {
    const api = await waitForAPI()
    loading.value = true
    try {
      profiles.value = unwrapIpcResult<CreationBrowserProfile[]>(await api.creationBrowser.listProfiles())
    } finally {
      loading.value = false
    }
  }

  async function createProfile(name: string) {
    const api = await waitForAPI()
    const profile = unwrapIpcResult<CreationBrowserProfile>(await api.creationBrowser.createProfile(name))
    profiles.value.unshift(profile)
    return profile
  }

  async function updateProfile(id: string, name: string) {
    const api = await waitForAPI()
    const profile = unwrapIpcResult<CreationBrowserProfile>(await api.creationBrowser.updateProfile(id, name))
    const index = profiles.value.findIndex((p) => p.id === id)
    if (index !== -1) {
      profiles.value[index] = profile
    }
    return profile
  }

  async function deleteProfile(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.creationBrowser.deleteProfile(id))
    profiles.value = profiles.value.filter((p) => p.id !== id)
  }

  async function openBrowserWindow(profileId: string, url: string, profileName?: string, accountId?: string) {
    const api = await waitForAPI()
    return unwrapIpcResult<void>(await api.creationBrowser.openWindow(profileId, url, profileName, accountId))
  }

  async function closeBrowserWindow(profileId: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.creationBrowser.closeWindow(profileId))
    await fetchOpenWindows()
  }

  async function fetchOpenWindows() {
    const api = await waitForAPI()
    openWindows.value = unwrapIpcResult<string[]>(await api.creationBrowser.getOpenWindows())
  }

  // Accounts
  async function fetchAccounts() {
    const api = await waitForAPI()
    loading.value = true
    try {
      accounts.value = unwrapIpcResult<CreationAccount[]>(await api.creationAccount.list())
    } finally {
      loading.value = false
    }
  }

  async function createAccount(data: {
    platform: string
    platformName: string
    accountName: string
    profileId: string
    remarks?: string
  }) {
    const api = await waitForAPI()
    const account = unwrapIpcResult<CreationAccount>(await api.creationAccount.create({ ...data }))
    accounts.value.unshift(account)
    return account
  }

  async function updateAccount(
    id: string,
    data: Partial<{
      platform?: string
      platformName?: string
      accountName?: string
      profileId?: string
      remarks?: string
    }>
  ) {
    const api = await waitForAPI()
    const account = unwrapIpcResult<CreationAccount>(await api.creationAccount.update(id, { ...data }))
    const index = accounts.value.findIndex((a) => a.id === id)
    if (index !== -1) {
      accounts.value[index] = account
    }
    return account
  }

  async function deleteAccount(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.creationAccount.delete(id))
    accounts.value = accounts.value.filter((a) => a.id !== id)
  }

  // Preset Platforms
  async function fetchPresetPlatforms() {
    const api = await waitForAPI()
    presetPlatforms.value = unwrapIpcResult<CreationPresetPlatform[]>(await api.creationPlatform.listPresets())
  }

  async function createPresetPlatform(data: {
    name: string
    url: string
    icon?: string
    sortOrder: number
  }) {
    const api = await waitForAPI()
    const platform = unwrapIpcResult<CreationPresetPlatform>(await api.creationPlatform.createPreset({ ...data }))
    presetPlatforms.value.push(platform)
    return platform
  }

  async function deletePresetPlatform(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.creationPlatform.deletePreset(id))
    presetPlatforms.value = presetPlatforms.value.filter((p) => p.id !== id)
  }

  async function updatePresetPlatform(id: string, data: {
    name?: string; url?: string; icon?: string; sortOrder?: number
  }) {
    const api = await waitForAPI()
    const platform = unwrapIpcResult<CreationPresetPlatform>(await api.creationPlatform.updatePreset(id, data))
    const index = presetPlatforms.value.findIndex((p) => p.id === id)
    if (index !== -1) {
      presetPlatforms.value[index] = platform
    }
    return platform
  }

  // Bookmarks
  async function fetchBookmarks() {
    const api = await waitForAPI()
    bookmarks.value = unwrapIpcResult<CreationBookmark[]>(await api.creationPlatform.listBookmarks())
  }

  async function createBookmark(data: { name: string; url: string }) {
    const api = await waitForAPI()
    const bookmark = unwrapIpcResult<CreationBookmark>(await api.creationPlatform.createBookmark({ ...data }))
    bookmarks.value.unshift(bookmark)
    return bookmark
  }

  async function deleteBookmark(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.creationPlatform.deleteBookmark(id))
    bookmarks.value = bookmarks.value.filter((b) => b.id !== id)
  }

  async function uploadPlatformIcon(filePath: string) {
    const api = await waitForAPI()
    return unwrapIpcResult<string>(await api.creationPlatform.uploadIcon(filePath))
  }

  return {
    profiles,
    accounts,
    presetPlatforms,
    bookmarks,
    openWindows,
    loading,
    fetchProfiles,
    createProfile,
    updateProfile,
    deleteProfile,
    openBrowserWindow,
    closeBrowserWindow,
    fetchOpenWindows,
    fetchAccounts,
    createAccount,
    updateAccount,
    deleteAccount,
    fetchPresetPlatforms,
    createPresetPlatform,
    updatePresetPlatform,
    deletePresetPlatform,
    fetchBookmarks,
    createBookmark,
    deleteBookmark,
    uploadPlatformIcon,
  }
})
