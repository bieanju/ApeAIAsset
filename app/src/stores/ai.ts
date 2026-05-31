import { defineStore } from 'pinia'
import { ref, computed, toRaw } from 'vue'
import type { AIProvider, AIConversation, AIMessage, AIChatMessage, AIModel } from '../types'
import { waitForAPI, unwrapIpcResult } from '../utils/api'

function clone<T>(data: T): T {
  return JSON.parse(JSON.stringify(toRaw(data)))
}

export const useAIStore = defineStore('ai', () => {
  const providers = ref<AIProvider[]>([])
  const conversations = ref<AIConversation[]>([])
  const currentConversation = ref<(AIConversation & { messages: AIMessage[] }) | null>(null)
  const loading = ref(false)
  const streamingContent = ref('')
  const isStreaming = ref(false)

  const defaultProvider = computed(() => providers.value.find(p => p.isDefault && p.enabled))
  const enabledProviders = computed(() => providers.value.filter(p => p.enabled))
  const hasEnabledProvider = computed(() => enabledProviders.value.length > 0)

  async function fetchProviders() {
    const api = await waitForAPI()
    loading.value = true
    try {
      providers.value = unwrapIpcResult<AIProvider[]>(await api.ai.provider.list())
    } finally {
      loading.value = false
    }
  }

  async function createProvider(data: {
    name: string
    apiBase: string
    apiKey: string
    models: AIModel[]
    defaultModel?: string
  }) {
    const api = await waitForAPI()
    const provider = unwrapIpcResult<AIProvider>(await api.ai.provider.create(clone(data)))
    providers.value.push(provider)
    return provider
  }

  async function updateProvider(id: string, data: {
    name?: string
    apiBase?: string
    apiKey?: string
    models?: AIModel[]
    enabled?: boolean
    defaultModel?: string | null
  }) {
    const api = await waitForAPI()
    const updated = unwrapIpcResult<AIProvider>(await api.ai.provider.update(id, clone(data)))
    const index = providers.value.findIndex(p => p.id === id)
    if (index !== -1) providers.value[index] = updated
    return updated
  }

  async function deleteProvider(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.ai.provider.delete(id))
    providers.value = providers.value.filter(p => p.id !== id)
  }

  async function testConnection(id: string) {
    const api = await waitForAPI()
    return unwrapIpcResult<{ success: boolean; message: string }>(await api.ai.provider.testConnection(id))
  }

  async function setDefaultProvider(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.ai.provider.setDefault(id))
    providers.value.forEach(p => {
      p.isDefault = p.id === id
    })
  }

  async function fetchConversations() {
    const api = await waitForAPI()
    conversations.value = unwrapIpcResult<AIConversation[]>(await api.ai.conversation.list())
  }

  async function fetchConversation(id: string) {
    const api = await waitForAPI()
    currentConversation.value = unwrapIpcResult<any>(await api.ai.conversation.get(id))
  }

  async function createConversation(data: {
    title: string
    type?: string
    contextType?: string
    contextId?: string
    providerId?: string
    modelId?: string
  }) {
    const api = await waitForAPI()
    const conv = unwrapIpcResult<AIConversation>(await api.ai.conversation.create(clone(data)))
    conversations.value.unshift(conv)
    return conv
  }

  async function deleteConversation(id: string) {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.ai.conversation.delete(id))
    conversations.value = conversations.value.filter(c => c.id !== id)
    if (currentConversation.value?.id === id) {
      currentConversation.value = null
    }
  }

  async function addMessage(data: {
    conversationId: string
    role: string
    content: string
    tokens?: number
  }) {
    const api = await waitForAPI()
    const msg = unwrapIpcResult<AIMessage>(await api.ai.conversation.addMessage(clone(data)))
    if (currentConversation.value?.id === data.conversationId) {
      currentConversation.value.messages.push(msg)
    }
    return msg
  }

  async function chatSend(params: {
    providerId?: string
    modelId?: string
    messages: AIChatMessage[]
  }) {
    const api = await waitForAPI()
    loading.value = true
    try {
      return unwrapIpcResult<any>(await api.ai.chat.send({
        ...clone(params),
        stream: false,
      }))
    } finally {
      loading.value = false
    }
  }

  async function chatSendStream(params: {
    providerId?: string
    modelId?: string
    messages: AIChatMessage[]
    conversationId?: string
  }) {
    const api = await waitForAPI()
    streamingContent.value = ''
    isStreaming.value = true

    api.ai.chat.onChunk((chunk: string) => {
      streamingContent.value += chunk
    })

    api.ai.chat.onDone(() => {
      isStreaming.value = false
      api.ai.chat.removeListeners()
    })

    api.ai.chat.onError(() => {
      isStreaming.value = false
      api.ai.chat.removeListeners()
    })

    unwrapIpcResult<void>(await api.ai.chat.sendStream(clone(params)))
  }

  async function stopGeneration() {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.ai.chat.stopGeneration())
    isStreaming.value = false
  }

  async function optimizePrompt(content: string, contentType?: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      return unwrapIpcResult<any>(await api.ai.action.optimizePrompt(content, contentType))
    } finally {
      loading.value = false
    }
  }

  async function translatePrompt(content: string, from: string, to: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      return unwrapIpcResult<any>(await api.ai.action.translatePrompt(content, from, to))
    } finally {
      loading.value = false
    }
  }

  async function expandPrompt(content: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      return unwrapIpcResult<any>(await api.ai.action.expandPrompt(content))
    } finally {
      loading.value = false
    }
  }

  async function shrinkPrompt(content: string) {
    const api = await waitForAPI()
    loading.value = true
    try {
      return unwrapIpcResult<any>(await api.ai.action.shrinkPrompt(content))
    } finally {
      loading.value = false
    }
  }

  async function suggestTags(content: string, existingTags?: string[]) {
    const api = await waitForAPI()
    loading.value = true
    try {
      return unwrapIpcResult<string[]>(await api.ai.action.suggestTags(content, existingTags))
    } finally {
      loading.value = false
    }
  }

  async function generateImage(params: {
    providerId?: string
    modelId?: string
    prompt: string
    negativePrompt?: string
    size?: string
    style?: string
    quality?: string
  }) {
    const api = await waitForAPI()
    loading.value = true
    try {
      return unwrapIpcResult<any>(await api.ai.image.generate(clone(params)))
    } finally {
      loading.value = false
    }
  }

  return {
    providers,
    conversations,
    currentConversation,
    loading,
    streamingContent,
    isStreaming,
    defaultProvider,
    enabledProviders,
    hasEnabledProvider,
    fetchProviders,
    createProvider,
    updateProvider,
    deleteProvider,
    testConnection,
    setDefaultProvider,
    fetchConversations,
    fetchConversation,
    createConversation,
    deleteConversation,
    addMessage,
    chatSend,
    chatSendStream,
    stopGeneration,
    optimizePrompt,
    translatePrompt,
    expandPrompt,
    shrinkPrompt,
    suggestTags,
    generateImage,
  }
})
