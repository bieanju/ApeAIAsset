"use strict";
const electron = require("electron");
const toolbarApi = {
  project: {
    list: () => electron.ipcRenderer.invoke("project:list"),
    getById: (id) => electron.ipcRenderer.invoke("project:getById", id),
    getWithDetails: (id) => electron.ipcRenderer.invoke("project:getWithDetails", id)
  },
  prompt: {
    list: (categoryIds) => electron.ipcRenderer.invoke("prompt:list", categoryIds),
    getById: (id) => electron.ipcRenderer.invoke("prompt:getById", id),
    searchFullText: (query, projectId) => electron.ipcRenderer.invoke("prompt:searchFullText", query, projectId)
  },
  version: {
    list: (promptId) => electron.ipcRenderer.invoke("version:list", promptId),
    getById: (id) => electron.ipcRenderer.invoke("version:getById", id)
  },
  asset: {
    listByProject: (projectId) => electron.ipcRenderer.invoke("asset:listByProject", projectId),
    searchByProject: (projectId, query, contentType) => electron.ipcRenderer.invoke("asset:searchByProject", projectId, query, contentType),
    listByPrompt: (promptId) => electron.ipcRenderer.invoke("asset:listByPrompt", promptId),
    getPromptByAsset: (assetId) => electron.ipcRenderer.invoke("asset:getPromptByAsset", assetId),
    copyImage: (assetId) => electron.ipcRenderer.invoke("asset:copyImage", assetId),
    getLocalUrl: (filePath) => electron.ipcRenderer.invoke("asset:getLocalUrl", filePath)
  },
  category: {
    list: (projectId) => electron.ipcRenderer.invoke("category:list", projectId),
    tree: (projectId) => electron.ipcRenderer.invoke("category:tree", projectId)
  },
  clipboard: {
    writeText: (text) => electron.ipcRenderer.invoke("clipboard:writeText", text),
    readText: () => electron.ipcRenderer.invoke("clipboard:readText")
  },
  creationPlatform: {
    listPresets: () => electron.ipcRenderer.invoke("creationPlatform:listPresets"),
    listBookmarks: () => electron.ipcRenderer.invoke("creationPlatform:listBookmarks")
  },
  toolbar: {
    fillPlatformInput: (text) => electron.ipcRenderer.invoke("toolbar:fillPlatformInput", text),
    getCurrentUrl: () => electron.ipcRenderer.invoke("toolbar:getCurrentUrl")
  }
};
electron.contextBridge.exposeInMainWorld("toolbarApi", toolbarApi);
