import { ipcRenderer, contextBridge } from 'electron'

function safeInvoke(channel: string, ...args: any[]): Promise<any> {
  const safeArgs = args.map(arg => {
    if (arg === undefined || arg === null || typeof arg !== 'object') return arg
    try {
      return JSON.parse(JSON.stringify(arg))
    } catch {
      return arg
    }
  })
  return ipcRenderer.invoke(channel, ...safeArgs)
}

const api = {
  ping: () => ipcRenderer.invoke('ping'),

  onMainMessage: (callback: (message: string) => void) => {
    ipcRenderer.on('main-process-message', (_event, message) => callback(message))
  },

  project: {
    list: () => ipcRenderer.invoke('project:list'),
    getById: (id: string) => ipcRenderer.invoke('project:getById', id),
    getWithDetails: (id: string) => ipcRenderer.invoke('project:getWithDetails', id),
    create: (data: { name: string; description?: string; storagePath: string }) =>
      ipcRenderer.invoke('project:create', data),
    update: (
      id: string,
      data: Partial<{ name: string; description: string | null; coverPath: string | null }>
    ) => ipcRenderer.invoke('project:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('project:delete', id),
    search: (query: string) => ipcRenderer.invoke('project:search', query),
    getStats: (id: string) => ipcRenderer.invoke('project:getStats', id),
  },

  category: {
    list: (projectId: string) => ipcRenderer.invoke('category:list', projectId),
    tree: (projectId: string) => ipcRenderer.invoke('category:tree', projectId),
    getById: (id: string) => ipcRenderer.invoke('category:getById', id),
    create: (data: {
      projectId: string
      parentId?: string
      name: string
      contentType: string
      sortOrder?: number
    }) => ipcRenderer.invoke('category:create', data),
    update: (
      id: string,
      data: Partial<{ name: string; parentId: string | null; sortOrder: number }>
    ) => ipcRenderer.invoke('category:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('category:delete', id),
    move: (id: string, newParentId: string | null, sortOrder: number) =>
      ipcRenderer.invoke('category:move', id, newParentId, sortOrder),
  },

  prompt: {
    list: (categoryIds: string[]) => ipcRenderer.invoke('prompt:list', categoryIds),
    listPaginated: (categoryIds: string[], page: number, pageSize: number) =>
      ipcRenderer.invoke('prompt:listPaginated', categoryIds, page, pageSize),
    getById: (id: string) => ipcRenderer.invoke('prompt:getById', id),
    create: (data: { categoryId: string; name: string; initialContent?: string; note?: string }) =>
      ipcRenderer.invoke('prompt:create', data),
    createFromImage: (data: { categoryId: string; name: string; imagePath: string }) =>
      ipcRenderer.invoke('prompt:createFromImage', data),
    update: (id: string, data: Partial<{ name: string; categoryId: string }>) =>
      ipcRenderer.invoke('prompt:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('prompt:delete', id),
    search: (query: string, projectId?: string) =>
      ipcRenderer.invoke('prompt:search', query, projectId),
    searchFullText: (query: string, projectId?: string) =>
      ipcRenderer.invoke('prompt:searchFullText', query, projectId),
    getTags: (promptId: string) => ipcRenderer.invoke('prompt:getTags', promptId),
    addTag: (promptId: string, tagId: string) =>
      ipcRenderer.invoke('prompt:addTag', promptId, tagId),
    removeTag: (promptId: string, tagId: string) =>
      ipcRenderer.invoke('prompt:removeTag', promptId, tagId),
  },

  version: {
    list: (promptId: string) => ipcRenderer.invoke('version:list', promptId),
    getById: (id: string) => ipcRenderer.invoke('version:getById', id),
    create: (data: { promptId: string; content: string; note?: string }) =>
      ipcRenderer.invoke('version:create', data),
    updateContent: (id: string, content: string) =>
      ipcRenderer.invoke('version:updateContent', id, content),
    updateNote: (id: string, note: string) =>
      ipcRenderer.invoke('version:updateNote', id, note),
    delete: (id: string) => ipcRenderer.invoke('version:delete', id),
    getParamValues: (versionId: string) =>
      ipcRenderer.invoke('version:getParamValues', versionId),
    setParamValues: (versionId: string, values: Array<{ fieldId: string; value: string | null }>) =>
      ipcRenderer.invoke('version:setParamValues', versionId, values),
    compare: (oldVersionId: string, newVersionId: string) =>
      ipcRenderer.invoke('version:compare', oldVersionId, newVersionId),
  },

  asset: {
    list: (versionId: string) => ipcRenderer.invoke('asset:list', versionId),
    listByProject: (projectId: string) => ipcRenderer.invoke('asset:listByProject', projectId),
    searchByProject: (projectId: string, query?: string, contentType?: string) =>
      ipcRenderer.invoke('asset:searchByProject', projectId, query, contentType),
    listByPrompt: (promptId: string) => ipcRenderer.invoke('asset:listByPrompt', promptId),
    getPromptByAsset: (assetId: string) => ipcRenderer.invoke('asset:getPromptByAsset', assetId),
    getById: (id: string) => ipcRenderer.invoke('asset:getById', id),
    add: (data: {
      versionId: string
      name: string
      filePath: string
      fileSize: number
      fileType: string
      contentType: string
    }) => ipcRenderer.invoke('asset:add', data),
    addBatch: (
      versionId: string,
      files: Array<{
        name: string
        filePath: string
        fileSize: number
        fileType: string
        contentType: string
      }>
    ) => ipcRenderer.invoke('asset:addBatch', versionId, files),
    delete: (id: string) => ipcRenderer.invoke('asset:delete', id),
    copyImage: (assetId: string) => ipcRenderer.invoke('asset:copyImage', assetId),
    openInExplorer: (filePath: string) => ipcRenderer.invoke('asset:openInExplorer', filePath),
    getTags: (assetId: string) => ipcRenderer.invoke('asset:getTags', assetId),
    addTag: (assetId: string, tagId: string) =>
      ipcRenderer.invoke('asset:addTag', assetId, tagId),
    removeTag: (assetId: string, tagId: string) =>
      ipcRenderer.invoke('asset:removeTag', assetId, tagId),
    readFileContent: (filePath: string) =>
      ipcRenderer.invoke('asset:readFileContent', filePath),
    getLocalUrl: (filePath: string) =>
      ipcRenderer.invoke('asset:getLocalUrl', filePath),
    migrateAll: () => ipcRenderer.invoke('asset:migrateAll'),
    getStorageStats: () => ipcRenderer.invoke('asset:getStorageStats'),
    normalizePaths: () => ipcRenderer.invoke('asset:normalizePaths'),
  },

  tag: {
    list: (projectId: string) => ipcRenderer.invoke('tag:list', projectId),
    getById: (id: string) => ipcRenderer.invoke('tag:getById', id),
    create: (data: { projectId: string; name: string; color?: string }) =>
      ipcRenderer.invoke('tag:create', data),
    update: (id: string, data: Partial<{ name: string; color: string }>) =>
      ipcRenderer.invoke('tag:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('tag:delete', id),
    batchAddToPrompts: (promptIds: string[], tagId: string) =>
      ipcRenderer.invoke('tag:batchAddToPrompts', promptIds, tagId),
    batchRemoveFromPrompts: (promptIds: string[], tagId: string) =>
      ipcRenderer.invoke('tag:batchRemoveFromPrompts', promptIds, tagId),
  },

  paramTemplate: {
    getByProjectAndType: (projectId: string, contentType: string) =>
      ipcRenderer.invoke('paramTemplate:getByProjectAndType', projectId, contentType),
    create: (data: {
      projectId: string
      contentType: string
      fields: Array<{
        name: string
        fieldType: string
        options?: string
        required?: number
        sortOrder?: number
      }>
    }) => ipcRenderer.invoke('paramTemplate:create', data),
    addField: (
      templateId: string,
      data: { name: string; fieldType: string; options?: string; required?: number; sortOrder?: number }
    ) => ipcRenderer.invoke('paramTemplate:addField', templateId, data),
    updateField: (
      id: string,
      data: Partial<{
        name: string
        fieldType: string
        options: string | null
        required: number
        sortOrder: number
      }>
    ) => ipcRenderer.invoke('paramTemplate:updateField', id, data),
    deleteField: (id: string) => ipcRenderer.invoke('paramTemplate:deleteField', id),
    getFields: (templateId: string) =>
      ipcRenderer.invoke('paramTemplate:getFields', templateId),
  },

  templateCategory: {
    list: (contentType?: string) =>
      ipcRenderer.invoke('templateCategory:list', contentType),
    create: (data: { name: string; contentType: string; sortOrder?: number }) =>
      ipcRenderer.invoke('templateCategory:create', data),
    update: (id: string, data: Partial<{ name: string; sortOrder: number }>) =>
      ipcRenderer.invoke('templateCategory:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('templateCategory:delete', id),
  },

  template: {
    list: (categoryId?: string, contentType?: string) =>
      ipcRenderer.invoke('template:list', categoryId, contentType),
    getById: (id: string) => ipcRenderer.invoke('template:getById', id),
    create: (data: {
      categoryId: string
      name: string
      contentType: string
      content: string
      description?: string
      paramValues?: Array<{ fieldName: string; fieldType: string; value: string | null }>
    }) => ipcRenderer.invoke('template:create', data),
    update: (
      id: string,
      data: Partial<{
        name: string
        content: string
        description: string | null
        categoryId: string
      }>
    ) => ipcRenderer.invoke('template:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('template:delete', id),
    incrementUseCount: (id: string) =>
      ipcRenderer.invoke('template:incrementUseCount', id),
    getParamValues: (templateId: string) =>
      ipcRenderer.invoke('template:getParamValues', templateId),
  },

  dashboard: {
    stats: () => ipcRenderer.invoke('dashboard:stats'),
    categoryDistribution: () => ipcRenderer.invoke('dashboard:categoryDistribution'),
    trendData: (days?: number) => ipcRenderer.invoke('dashboard:trendData', days),
    projectRanks: (limit?: number) => ipcRenderer.invoke('dashboard:projectRanks', limit),
    aggregatedTrendData: (interval?: string, period?: number) =>
      ipcRenderer.invoke('dashboard:aggregatedTrendData', interval, period),
    assetTypeDistribution: () => ipcRenderer.invoke('dashboard:assetTypeDistribution'),
  },

  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    update: (key: string, value: string) =>
      ipcRenderer.invoke('settings:update', key, value),
    backup: () => ipcRenderer.invoke('settings:backup'),
    restore: () => ipcRenderer.invoke('settings:restore'),
    selectStoragePath: () => ipcRenderer.invoke('settings:selectStoragePath'),
    updateStoragePath: (newPath: string) =>
      ipcRenderer.invoke('settings:updateStoragePath', newPath),
    checkMigrationNeeded: () => ipcRenderer.invoke('settings:checkMigrationNeeded'),
    getStorageStatistics: () => ipcRenderer.invoke('settings:getStorageStatistics'),
    migrateAssets: () => ipcRenderer.invoke('settings:migrateAssets'),
  },

  dialog: {
    openFile: (options?: Electron.OpenDialogOptions) =>
      ipcRenderer.invoke('dialog:openFile', options),
    openAssetFiles: () => ipcRenderer.invoke('dialog:openAssetFiles'),
    openImageFile: () => ipcRenderer.invoke('dialog:openImageFile'),
  },

  creationBrowser: {
    listProfiles: () => ipcRenderer.invoke('creationBrowser:listProfiles'),
    createProfile: (name: string) => ipcRenderer.invoke('creationBrowser:createProfile', name),
    updateProfile: (id: string, name: string) => ipcRenderer.invoke('creationBrowser:updateProfile', id, name),
    deleteProfile: (id: string) => ipcRenderer.invoke('creationBrowser:deleteProfile', id),
    openWindow: (profileId: string, url: string, profileName?: string, accountId?: string) =>
      ipcRenderer.invoke('creationBrowser:openWindow', profileId, url, profileName, accountId),
    closeWindow: (profileId: string) => ipcRenderer.invoke('creationBrowser:closeWindow', profileId),
    getOpenWindows: () => ipcRenderer.invoke('creationBrowser:getOpenWindows'),
  },

  creationAccount: {
    list: () => ipcRenderer.invoke('creationAccount:list'),
    getById: (id: string) => ipcRenderer.invoke('creationAccount:getById', id),
    create: (data: {
      platform: string
      platformName: string
      accountName: string
      profileId: string
      remarks?: string
    }) => ipcRenderer.invoke('creationAccount:create', data),
    update: (
      id: string,
      data: Partial<{
        platform?: string
        platformName?: string
        accountName?: string
        profileId?: string
        remarks?: string
      }>
    ) => ipcRenderer.invoke('creationAccount:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('creationAccount:delete', id),
  },

  creationPlatform: {
    listPresets: () => ipcRenderer.invoke('creationPlatform:listPresets'),
    createPreset: (data: { name: string; url: string; icon?: string; sortOrder: number }) =>
      ipcRenderer.invoke('creationPlatform:createPreset', data),
    updatePreset: (id: string, data: { name?: string; url?: string; icon?: string; sortOrder?: number }) =>
      ipcRenderer.invoke('creationPlatform:updatePreset', id, data),
    deletePreset: (id: string) => ipcRenderer.invoke('creationPlatform:deletePreset', id),
    listBookmarks: () => ipcRenderer.invoke('creationPlatform:listBookmarks'),
    createBookmark: (data: { name: string; url: string }) =>
      ipcRenderer.invoke('creationPlatform:createBookmark', data),
    deleteBookmark: (id: string) => ipcRenderer.invoke('creationPlatform:deleteBookmark', id),
    uploadIcon: (filePath: string) => ipcRenderer.invoke('creationPlatform:uploadIcon', filePath),
  },

  clipboard: {
    writeText: (text: string) => ipcRenderer.invoke('clipboard:writeText', text),
    readText: () => ipcRenderer.invoke('clipboard:readText'),
  },

  toolbar: {
    fillPlatformInput: (text: string) => ipcRenderer.invoke('toolbar:fillPlatformInput', text),
    getCurrentUrl: () => ipcRenderer.invoke('toolbar:getCurrentUrl'),
  },

  theme: {
    update: (theme: 'light' | 'dark' | 'system') => ipcRenderer.invoke('theme:update', theme),
  },

  windowDrag: {
    move: (x: number, y: number) => ipcRenderer.invoke('window:drag-move', x, y),
  },

  ai: {
    provider: {
      list: () => safeInvoke('ai:provider:list'),
      getById: (id: string) => safeInvoke('ai:provider:getById', id),
      create: (data: {
        name: string
        apiBase: string
        apiKey: string
        models: Array<{ id: string; name: string; type: string; maxTokens: number }>
        defaultModel?: string
      }) => safeInvoke('ai:provider:create', data),
      update: (id: string, data: {
        name?: string
        apiBase?: string
        apiKey?: string
        models?: Array<{ id: string; name: string; type: string; maxTokens: number }>
        enabled?: boolean
        defaultModel?: string | null
      }) => safeInvoke('ai:provider:update', id, data),
      delete: (id: string) => safeInvoke('ai:provider:delete', id),
      testConnection: (id: string) => safeInvoke('ai:provider:testConnection', id),
      setDefault: (id: string) => safeInvoke('ai:provider:setDefault', id),
    },

    chat: {
      send: (params: {
        providerId?: string
        modelId?: string
        messages: Array<{ role: string; content: string }>
        stream?: boolean
      }) => safeInvoke('ai:chat:send', params),
      sendStream: (params: {
        providerId?: string
        modelId?: string
        messages: Array<{ role: string; content: string }>
        conversationId?: string
      }) => safeInvoke('ai:chat:sendStream', params),
      stopGeneration: () => safeInvoke('ai:chat:stopGeneration'),
      onChunk: (callback: (chunk: string) => void) => {
        ipcRenderer.on('ai:stream-chunk', (_event, chunk) => callback(chunk))
      },
      onDone: (callback: (result: any) => void) => {
        ipcRenderer.on('ai:stream-done', (_event, result) => callback(result))
      },
      onError: (callback: (error: string) => void) => {
        ipcRenderer.on('ai:stream-error', (_event, error) => callback(error))
      },
      removeListeners: () => {
        ipcRenderer.removeAllListeners('ai:stream-chunk')
        ipcRenderer.removeAllListeners('ai:stream-done')
        ipcRenderer.removeAllListeners('ai:stream-error')
      },
    },

    action: {
      optimizePrompt: (content: string, contentType?: string, providerId?: string) =>
        safeInvoke('ai:action:optimizePrompt', content, contentType, providerId),
      translatePrompt: (content: string, from: string, to: string, providerId?: string) =>
        safeInvoke('ai:action:translatePrompt', content, from, to, providerId),
      expandPrompt: (content: string, providerId?: string) =>
        safeInvoke('ai:action:expandPrompt', content, providerId),
      shrinkPrompt: (content: string, providerId?: string) =>
        safeInvoke('ai:action:shrinkPrompt', content, providerId),
      suggestTags: (content: string, existingTags?: string[], providerId?: string) =>
        safeInvoke('ai:action:suggestTags', content, existingTags, providerId),
    },

    image: {
      generate: (params: {
        providerId?: string
        modelId?: string
        prompt: string
        negativePrompt?: string
        size?: string
        style?: string
        quality?: string
      }) => safeInvoke('ai:image:generate', params),
    },

    conversation: {
      list: () => safeInvoke('ai:conversation:list'),
      get: (id: string) => safeInvoke('ai:conversation:get', id),
      create: (data: {
        title: string
        type?: string
        contextType?: string
        contextId?: string
        providerId?: string
        modelId?: string
      }) => safeInvoke('ai:conversation:create', data),
      delete: (id: string) => safeInvoke('ai:conversation:delete', id),
      addMessage: (data: {
        conversationId: string
        role: string
        content: string
        tokens?: number
      }) => safeInvoke('ai:conversation:addMessage', data),
    },
  },

  aiRole: {
    list: () => safeInvoke('aiRole:list'),
    listByType: (type: string) => safeInvoke('aiRole:listByType', type),
    getById: (id: string) => safeInvoke('aiRole:getById', id),
    getByName: (name: string) => safeInvoke('aiRole:getByName', name),
    getSystemPrompt: (name: string) => safeInvoke('aiRole:getSystemPrompt', name),
    create: (data: {
      name: string
      type: 'text' | 'vision'
      category: string
      systemPrompt: string
      description?: string
      sortOrder?: number
    }) => safeInvoke('aiRole:create', data),
    update: (id: string, data: {
      name?: string
      type?: 'text' | 'vision'
      category?: string
      systemPrompt?: string
      description?: string | null
      isEnabled?: boolean
      sortOrder?: number
    }) => safeInvoke('aiRole:update', id, data),
    delete: (id: string) => safeInvoke('aiRole:delete', id),
  },

  activation: {
    checkStatus: () => ipcRenderer.invoke('activation:check-status'),
    verifyCode: (code: string) => ipcRenderer.invoke('activation:verify-code', code),
    getDeviceId: () => ipcRenderer.invoke('activation:get-device-id'),
  },

  recycleBin: {
    list: () => ipcRenderer.invoke('recycleBin:list'),
    restore: (data: { id: string; type: 'project' | 'category' | 'prompt' | 'template' }) =>
      ipcRenderer.invoke('recycleBin:restore', data),
    permanentDelete: (data: { id: string; type: 'project' | 'category' | 'prompt' | 'template' }) =>
      ipcRenderer.invoke('recycleBin:permanentDelete', data),
    empty: () => ipcRenderer.invoke('recycleBin:empty'),
    cleanup: (days?: number) => ipcRenderer.invoke('recycleBin:cleanup', days),
  },
}

contextBridge.exposeInMainWorld('api', api)

export type ExposedAPI = typeof api
