import { ipcRenderer, contextBridge } from 'electron'

const toolbarApi = {
  project: {
    list: () => ipcRenderer.invoke('project:list'),
    getById: (id: string) => ipcRenderer.invoke('project:getById', id),
    getWithDetails: (id: string) => ipcRenderer.invoke('project:getWithDetails', id),
  },
  prompt: {
    list: (categoryIds: string[]) => ipcRenderer.invoke('prompt:list', categoryIds),
    getById: (id: string) => ipcRenderer.invoke('prompt:getById', id),
    searchFullText: (query: string, projectId?: string) =>
      ipcRenderer.invoke('prompt:searchFullText', query, projectId),
  },
  version: {
    list: (promptId: string) => ipcRenderer.invoke('version:list', promptId),
    getById: (id: string) => ipcRenderer.invoke('version:getById', id),
  },
  asset: {
    listByProject: (projectId: string) => ipcRenderer.invoke('asset:listByProject', projectId),
    searchByProject: (projectId: string, query?: string, contentType?: string) =>
      ipcRenderer.invoke('asset:searchByProject', projectId, query, contentType),
    listByPrompt: (promptId: string) => ipcRenderer.invoke('asset:listByPrompt', promptId),
    getPromptByAsset: (assetId: string) => ipcRenderer.invoke('asset:getPromptByAsset', assetId),
    copyImage: (assetId: string) => ipcRenderer.invoke('asset:copyImage', assetId),
    getLocalUrl: (filePath: string) => ipcRenderer.invoke('asset:getLocalUrl', filePath),
  },
  category: {
    list: (projectId: string) => ipcRenderer.invoke('category:list', projectId),
    tree: (projectId: string) => ipcRenderer.invoke('category:tree', projectId),
  },
  clipboard: {
    writeText: (text: string) => ipcRenderer.invoke('clipboard:writeText', text),
    readText: () => ipcRenderer.invoke('clipboard:readText'),
  },
  creationPlatform: {
    listPresets: () => ipcRenderer.invoke('creationPlatform:listPresets'),
    listBookmarks: () => ipcRenderer.invoke('creationPlatform:listBookmarks'),
  },
  toolbar: {
    fillPlatformInput: (text: string) => ipcRenderer.invoke('toolbar:fillPlatformInput', text),
    getCurrentUrl: () => ipcRenderer.invoke('toolbar:getCurrentUrl'),
  },
}

contextBridge.exposeInMainWorld('toolbarApi', toolbarApi)
