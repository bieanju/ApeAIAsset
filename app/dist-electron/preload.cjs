"use strict";
const electron = require("electron");
function safeInvoke(channel, ...args) {
  const safeArgs = args.map((arg) => {
    if (arg === void 0 || arg === null || typeof arg !== "object") return arg;
    try {
      return JSON.parse(JSON.stringify(arg));
    } catch {
      return arg;
    }
  });
  return electron.ipcRenderer.invoke(channel, ...safeArgs);
}
const api = {
  ping: () => electron.ipcRenderer.invoke("ping"),
  onMainMessage: (callback) => {
    electron.ipcRenderer.on("main-process-message", (_event, message) => callback(message));
  },
  project: {
    list: () => electron.ipcRenderer.invoke("project:list"),
    getById: (id) => electron.ipcRenderer.invoke("project:getById", id),
    getWithDetails: (id) => electron.ipcRenderer.invoke("project:getWithDetails", id),
    create: (data) => electron.ipcRenderer.invoke("project:create", data),
    update: (id, data) => electron.ipcRenderer.invoke("project:update", id, data),
    delete: (id) => electron.ipcRenderer.invoke("project:delete", id),
    search: (query) => electron.ipcRenderer.invoke("project:search", query),
    getStats: (id) => electron.ipcRenderer.invoke("project:getStats", id)
  },
  category: {
    list: (projectId) => electron.ipcRenderer.invoke("category:list", projectId),
    tree: (projectId) => electron.ipcRenderer.invoke("category:tree", projectId),
    getById: (id) => electron.ipcRenderer.invoke("category:getById", id),
    create: (data) => electron.ipcRenderer.invoke("category:create", data),
    update: (id, data) => electron.ipcRenderer.invoke("category:update", id, data),
    delete: (id) => electron.ipcRenderer.invoke("category:delete", id),
    move: (id, newParentId, sortOrder) => electron.ipcRenderer.invoke("category:move", id, newParentId, sortOrder)
  },
  prompt: {
    list: (categoryIds) => electron.ipcRenderer.invoke("prompt:list", categoryIds),
    listPaginated: (categoryIds, page, pageSize) => electron.ipcRenderer.invoke("prompt:listPaginated", categoryIds, page, pageSize),
    getById: (id) => electron.ipcRenderer.invoke("prompt:getById", id),
    create: (data) => electron.ipcRenderer.invoke("prompt:create", data),
    createFromImage: (data) => electron.ipcRenderer.invoke("prompt:createFromImage", data),
    update: (id, data) => electron.ipcRenderer.invoke("prompt:update", id, data),
    delete: (id) => electron.ipcRenderer.invoke("prompt:delete", id),
    search: (query, projectId) => electron.ipcRenderer.invoke("prompt:search", query, projectId),
    searchFullText: (query, projectId) => electron.ipcRenderer.invoke("prompt:searchFullText", query, projectId),
    getTags: (promptId) => electron.ipcRenderer.invoke("prompt:getTags", promptId),
    addTag: (promptId, tagId) => electron.ipcRenderer.invoke("prompt:addTag", promptId, tagId),
    removeTag: (promptId, tagId) => electron.ipcRenderer.invoke("prompt:removeTag", promptId, tagId)
  },
  version: {
    list: (promptId) => electron.ipcRenderer.invoke("version:list", promptId),
    getById: (id) => electron.ipcRenderer.invoke("version:getById", id),
    create: (data) => electron.ipcRenderer.invoke("version:create", data),
    updateContent: (id, content) => electron.ipcRenderer.invoke("version:updateContent", id, content),
    updateNote: (id, note) => electron.ipcRenderer.invoke("version:updateNote", id, note),
    delete: (id) => electron.ipcRenderer.invoke("version:delete", id),
    getParamValues: (versionId) => electron.ipcRenderer.invoke("version:getParamValues", versionId),
    setParamValues: (versionId, values) => electron.ipcRenderer.invoke("version:setParamValues", versionId, values),
    compare: (oldVersionId, newVersionId) => electron.ipcRenderer.invoke("version:compare", oldVersionId, newVersionId)
  },
  asset: {
    list: (versionId) => electron.ipcRenderer.invoke("asset:list", versionId),
    listByProject: (projectId) => electron.ipcRenderer.invoke("asset:listByProject", projectId),
    searchByProject: (projectId, query, contentType) => electron.ipcRenderer.invoke("asset:searchByProject", projectId, query, contentType),
    listByPrompt: (promptId) => electron.ipcRenderer.invoke("asset:listByPrompt", promptId),
    getPromptByAsset: (assetId) => electron.ipcRenderer.invoke("asset:getPromptByAsset", assetId),
    getById: (id) => electron.ipcRenderer.invoke("asset:getById", id),
    add: (data) => electron.ipcRenderer.invoke("asset:add", data),
    addBatch: (versionId, files) => electron.ipcRenderer.invoke("asset:addBatch", versionId, files),
    delete: (id) => electron.ipcRenderer.invoke("asset:delete", id),
    copyImage: (assetId) => electron.ipcRenderer.invoke("asset:copyImage", assetId),
    openInExplorer: (filePath) => electron.ipcRenderer.invoke("asset:openInExplorer", filePath),
    getTags: (assetId) => electron.ipcRenderer.invoke("asset:getTags", assetId),
    addTag: (assetId, tagId) => electron.ipcRenderer.invoke("asset:addTag", assetId, tagId),
    removeTag: (assetId, tagId) => electron.ipcRenderer.invoke("asset:removeTag", assetId, tagId),
    readFileContent: (filePath) => electron.ipcRenderer.invoke("asset:readFileContent", filePath),
    getLocalUrl: (filePath) => electron.ipcRenderer.invoke("asset:getLocalUrl", filePath),
    migrateAll: () => electron.ipcRenderer.invoke("asset:migrateAll"),
    getStorageStats: () => electron.ipcRenderer.invoke("asset:getStorageStats"),
    normalizePaths: () => electron.ipcRenderer.invoke("asset:normalizePaths")
  },
  tag: {
    list: (projectId) => electron.ipcRenderer.invoke("tag:list", projectId),
    getById: (id) => electron.ipcRenderer.invoke("tag:getById", id),
    create: (data) => electron.ipcRenderer.invoke("tag:create", data),
    update: (id, data) => electron.ipcRenderer.invoke("tag:update", id, data),
    delete: (id) => electron.ipcRenderer.invoke("tag:delete", id),
    batchAddToPrompts: (promptIds, tagId) => electron.ipcRenderer.invoke("tag:batchAddToPrompts", promptIds, tagId),
    batchRemoveFromPrompts: (promptIds, tagId) => electron.ipcRenderer.invoke("tag:batchRemoveFromPrompts", promptIds, tagId)
  },
  paramTemplate: {
    getByProjectAndType: (projectId, contentType) => electron.ipcRenderer.invoke("paramTemplate:getByProjectAndType", projectId, contentType),
    create: (data) => electron.ipcRenderer.invoke("paramTemplate:create", data),
    addField: (templateId, data) => electron.ipcRenderer.invoke("paramTemplate:addField", templateId, data),
    updateField: (id, data) => electron.ipcRenderer.invoke("paramTemplate:updateField", id, data),
    deleteField: (id) => electron.ipcRenderer.invoke("paramTemplate:deleteField", id),
    getFields: (templateId) => electron.ipcRenderer.invoke("paramTemplate:getFields", templateId)
  },
  templateCategory: {
    list: (contentType) => electron.ipcRenderer.invoke("templateCategory:list", contentType),
    create: (data) => electron.ipcRenderer.invoke("templateCategory:create", data),
    update: (id, data) => electron.ipcRenderer.invoke("templateCategory:update", id, data),
    delete: (id) => electron.ipcRenderer.invoke("templateCategory:delete", id)
  },
  template: {
    list: (categoryId, contentType) => electron.ipcRenderer.invoke("template:list", categoryId, contentType),
    getById: (id) => electron.ipcRenderer.invoke("template:getById", id),
    create: (data) => electron.ipcRenderer.invoke("template:create", data),
    update: (id, data) => electron.ipcRenderer.invoke("template:update", id, data),
    delete: (id) => electron.ipcRenderer.invoke("template:delete", id),
    incrementUseCount: (id) => electron.ipcRenderer.invoke("template:incrementUseCount", id),
    getParamValues: (templateId) => electron.ipcRenderer.invoke("template:getParamValues", templateId)
  },
  dashboard: {
    stats: () => electron.ipcRenderer.invoke("dashboard:stats"),
    categoryDistribution: () => electron.ipcRenderer.invoke("dashboard:categoryDistribution"),
    trendData: (days) => electron.ipcRenderer.invoke("dashboard:trendData", days),
    projectRanks: (limit) => electron.ipcRenderer.invoke("dashboard:projectRanks", limit),
    aggregatedTrendData: (interval, period) => electron.ipcRenderer.invoke("dashboard:aggregatedTrendData", interval, period),
    assetTypeDistribution: () => electron.ipcRenderer.invoke("dashboard:assetTypeDistribution")
  },
  settings: {
    get: () => electron.ipcRenderer.invoke("settings:get"),
    update: (key, value) => electron.ipcRenderer.invoke("settings:update", key, value),
    backup: () => electron.ipcRenderer.invoke("settings:backup"),
    restore: () => electron.ipcRenderer.invoke("settings:restore"),
    selectStoragePath: () => electron.ipcRenderer.invoke("settings:selectStoragePath"),
    updateStoragePath: (newPath) => electron.ipcRenderer.invoke("settings:updateStoragePath", newPath),
    checkMigrationNeeded: () => electron.ipcRenderer.invoke("settings:checkMigrationNeeded"),
    getStorageStatistics: () => electron.ipcRenderer.invoke("settings:getStorageStatistics"),
    migrateAssets: () => electron.ipcRenderer.invoke("settings:migrateAssets")
  },
  dialog: {
    openFile: (options) => electron.ipcRenderer.invoke("dialog:openFile", options),
    openAssetFiles: () => electron.ipcRenderer.invoke("dialog:openAssetFiles"),
    openImageFile: () => electron.ipcRenderer.invoke("dialog:openImageFile")
  },
  creationBrowser: {
    listProfiles: () => electron.ipcRenderer.invoke("creationBrowser:listProfiles"),
    createProfile: (name) => electron.ipcRenderer.invoke("creationBrowser:createProfile", name),
    updateProfile: (id, name) => electron.ipcRenderer.invoke("creationBrowser:updateProfile", id, name),
    deleteProfile: (id) => electron.ipcRenderer.invoke("creationBrowser:deleteProfile", id),
    openWindow: (profileId, url, profileName, accountId) => electron.ipcRenderer.invoke("creationBrowser:openWindow", profileId, url, profileName, accountId),
    closeWindow: (profileId) => electron.ipcRenderer.invoke("creationBrowser:closeWindow", profileId),
    getOpenWindows: () => electron.ipcRenderer.invoke("creationBrowser:getOpenWindows")
  },
  creationAccount: {
    list: () => electron.ipcRenderer.invoke("creationAccount:list"),
    getById: (id) => electron.ipcRenderer.invoke("creationAccount:getById", id),
    create: (data) => electron.ipcRenderer.invoke("creationAccount:create", data),
    update: (id, data) => electron.ipcRenderer.invoke("creationAccount:update", id, data),
    delete: (id) => electron.ipcRenderer.invoke("creationAccount:delete", id)
  },
  creationPlatform: {
    listPresets: () => electron.ipcRenderer.invoke("creationPlatform:listPresets"),
    createPreset: (data) => electron.ipcRenderer.invoke("creationPlatform:createPreset", data),
    updatePreset: (id, data) => electron.ipcRenderer.invoke("creationPlatform:updatePreset", id, data),
    deletePreset: (id) => electron.ipcRenderer.invoke("creationPlatform:deletePreset", id),
    listBookmarks: () => electron.ipcRenderer.invoke("creationPlatform:listBookmarks"),
    createBookmark: (data) => electron.ipcRenderer.invoke("creationPlatform:createBookmark", data),
    deleteBookmark: (id) => electron.ipcRenderer.invoke("creationPlatform:deleteBookmark", id),
    uploadIcon: (filePath) => electron.ipcRenderer.invoke("creationPlatform:uploadIcon", filePath)
  },
  clipboard: {
    writeText: (text) => electron.ipcRenderer.invoke("clipboard:writeText", text),
    readText: () => electron.ipcRenderer.invoke("clipboard:readText")
  },
  toolbar: {
    fillPlatformInput: (text) => electron.ipcRenderer.invoke("toolbar:fillPlatformInput", text),
    getCurrentUrl: () => electron.ipcRenderer.invoke("toolbar:getCurrentUrl")
  },
  theme: {
    update: (theme) => electron.ipcRenderer.invoke("theme:update", theme)
  },
  windowDrag: {
    move: (x, y) => electron.ipcRenderer.invoke("window:drag-move", x, y)
  },
  ai: {
    provider: {
      list: () => safeInvoke("ai:provider:list"),
      getById: (id) => safeInvoke("ai:provider:getById", id),
      create: (data) => safeInvoke("ai:provider:create", data),
      update: (id, data) => safeInvoke("ai:provider:update", id, data),
      delete: (id) => safeInvoke("ai:provider:delete", id),
      testConnection: (id) => safeInvoke("ai:provider:testConnection", id),
      setDefault: (id) => safeInvoke("ai:provider:setDefault", id)
    },
    chat: {
      send: (params) => safeInvoke("ai:chat:send", params),
      sendStream: (params) => safeInvoke("ai:chat:sendStream", params),
      stopGeneration: () => safeInvoke("ai:chat:stopGeneration"),
      onChunk: (callback) => {
        electron.ipcRenderer.on("ai:stream-chunk", (_event, chunk) => callback(chunk));
      },
      onDone: (callback) => {
        electron.ipcRenderer.on("ai:stream-done", (_event, result) => callback(result));
      },
      onError: (callback) => {
        electron.ipcRenderer.on("ai:stream-error", (_event, error) => callback(error));
      },
      removeListeners: () => {
        electron.ipcRenderer.removeAllListeners("ai:stream-chunk");
        electron.ipcRenderer.removeAllListeners("ai:stream-done");
        electron.ipcRenderer.removeAllListeners("ai:stream-error");
      }
    },
    action: {
      optimizePrompt: (content, contentType, providerId) => safeInvoke("ai:action:optimizePrompt", content, contentType, providerId),
      translatePrompt: (content, from, to, providerId) => safeInvoke("ai:action:translatePrompt", content, from, to, providerId),
      expandPrompt: (content, providerId) => safeInvoke("ai:action:expandPrompt", content, providerId),
      shrinkPrompt: (content, providerId) => safeInvoke("ai:action:shrinkPrompt", content, providerId),
      suggestTags: (content, existingTags, providerId) => safeInvoke("ai:action:suggestTags", content, existingTags, providerId)
    },
    image: {
      generate: (params) => safeInvoke("ai:image:generate", params)
    },
    conversation: {
      list: () => safeInvoke("ai:conversation:list"),
      get: (id) => safeInvoke("ai:conversation:get", id),
      create: (data) => safeInvoke("ai:conversation:create", data),
      delete: (id) => safeInvoke("ai:conversation:delete", id),
      addMessage: (data) => safeInvoke("ai:conversation:addMessage", data)
    }
  },
  aiRole: {
    list: () => safeInvoke("aiRole:list"),
    listByType: (type) => safeInvoke("aiRole:listByType", type),
    getById: (id) => safeInvoke("aiRole:getById", id),
    getByName: (name) => safeInvoke("aiRole:getByName", name),
    getSystemPrompt: (name) => safeInvoke("aiRole:getSystemPrompt", name),
    create: (data) => safeInvoke("aiRole:create", data),
    update: (id, data) => safeInvoke("aiRole:update", id, data),
    delete: (id) => safeInvoke("aiRole:delete", id)
  },
  activation: {
    checkStatus: () => electron.ipcRenderer.invoke("activation:check-status"),
    verifyCode: (code) => electron.ipcRenderer.invoke("activation:verify-code", code),
    getDeviceId: () => electron.ipcRenderer.invoke("activation:get-device-id")
  },
  recycleBin: {
    list: () => electron.ipcRenderer.invoke("recycleBin:list"),
    restore: (data) => electron.ipcRenderer.invoke("recycleBin:restore", data),
    permanentDelete: (data) => electron.ipcRenderer.invoke("recycleBin:permanentDelete", data),
    empty: () => electron.ipcRenderer.invoke("recycleBin:empty"),
    cleanup: (days) => electron.ipcRenderer.invoke("recycleBin:cleanup", days)
  }
};
electron.contextBridge.exposeInMainWorld("api", api);
