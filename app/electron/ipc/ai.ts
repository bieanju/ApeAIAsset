import { handle } from './helpers'
import * as aiService from '../services/ai'
import { BrowserWindow } from 'electron'

export function registerAIHandlers(): void {
  handle('ai:provider:list', async () => {
    return aiService.listProviders()
  })

  handle('ai:provider:getById', async (_event, id: string) => {
    return aiService.getProviderById(id)
  })

  handle('ai:provider:create', async (_event, data: {
    name: string
    apiBase: string
    apiKey: string
    models: Array<{ id: string; name: string; type: string; maxTokens: number }>
    defaultModel?: string
  }) => {
    return aiService.createProvider(data)
  })

  handle('ai:provider:update', async (_event, id: string, data: {
    name?: string
    apiBase?: string
    apiKey?: string
    models?: Array<{ id: string; name: string; type: string; maxTokens: number }>
    enabled?: boolean
    defaultModel?: string | null
  }) => {
    return aiService.updateProvider(id, data)
  })

  handle('ai:provider:delete', async (_event, id: string) => {
    return aiService.deleteProvider(id)
  })

  handle('ai:provider:testConnection', async (_event, id: string) => {
    return aiService.testConnection(id)
  })

  handle('ai:provider:setDefault', async (_event, id: string) => {
    return aiService.setDefaultProvider(id)
  })

  handle('ai:chat:send', async (_event, params: {
    providerId?: string
    modelId?: string
    messages: Array<{ role: string; content: string }>
    stream?: boolean
  }) => {
    return aiService.chatSend(params)
  })

  handle('ai:chat:sendStream', async (_event, params: {
    providerId?: string
    modelId?: string
    messages: Array<{ role: string; content: string }>
    conversationId?: string
  }) => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) throw new Error('没有可用的窗口')
    aiService.chatSendStreamToRenderer(win.webContents, params)
    return { started: true }
  })

  handle('ai:chat:stopGeneration', async () => {
    aiService.stopGeneration()
  })

  handle('ai:action:optimizePrompt', async (_event, content: string, contentType?: string, providerId?: string) => {
    return aiService.optimizePrompt(content, contentType, providerId)
  })

  handle('ai:action:translatePrompt', async (_event, content: string, from: string, to: string, providerId?: string) => {
    return aiService.translatePrompt(content, from, to, providerId)
  })

  handle('ai:action:expandPrompt', async (_event, content: string, providerId?: string) => {
    return aiService.expandPrompt(content, providerId)
  })

  handle('ai:action:shrinkPrompt', async (_event, content: string, providerId?: string) => {
    return aiService.shrinkPrompt(content, providerId)
  })

  handle('ai:action:suggestTags', async (_event, content: string, existingTags?: string[], providerId?: string) => {
    return aiService.suggestTags(content, existingTags, providerId)
  })

  handle('ai:conversation:list', async () => {
    return aiService.listConversations()
  })

  handle('ai:conversation:get', async (_event, id: string) => {
    return aiService.getConversation(id)
  })

  handle('ai:conversation:create', async (_event, data: {
    title: string
    type?: string
    contextType?: string
    contextId?: string
    providerId?: string
    modelId?: string
  }) => {
    return aiService.createConversation(data)
  })

  handle('ai:conversation:delete', async (_event, id: string) => {
    return aiService.deleteConversation(id)
  })

  handle('ai:conversation:addMessage', async (_event, data: {
    conversationId: string
    role: string
    content: string
    tokens?: number
  }) => {
    return aiService.addMessage(data)
  })

  handle('ai:image:generate', async (_event, params: {
    providerId?: string
    modelId?: string
    prompt: string
    negativePrompt?: string
    size?: string
    style?: string
    quality?: string
  }) => {
    return aiService.generateImage(params)
  })
}
