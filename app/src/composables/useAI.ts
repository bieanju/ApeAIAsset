import { ref, computed } from 'vue'
import { useAIStore } from '@/stores/ai'
import { useToast } from '@/composables/useToast'
import type { AIChatMessage, ContentType } from '@/types'
import { waitForAPI } from '@/utils/api'

export function useAI() {
  const aiStore = useAIStore()
  const { error, warning } = useToast()

  const isProcessing = ref(false)
  const result = ref('')
  const streamResult = ref('')
  const isStreaming = ref(false)

  const hasAI = computed(() => aiStore.hasEnabledProvider)

  async function streamChat(
    messages: AIChatMessage[],
    onChunk: (content: string) => void,
    onDone?: (finalContent: string) => void,
    onError?: (errorMsg: string) => void,
    providerId?: string,
    modelId?: string
  ) {
    if (!hasAI.value) {
      warning('请先在设置中配置AI服务')
      return
    }

    isStreaming.value = true
    let fullContent = ''

    try {
      const api = await waitForAPI()

      api.ai.chat.onChunk((chunk: string) => {
        fullContent += chunk
        onChunk(fullContent)
      })

      api.ai.chat.onDone((res: any) => {
        isStreaming.value = false
        api.ai.chat.removeListeners()
        if (res.aborted) {
          onDone?.(fullContent)
        } else {
          onDone?.(fullContent || res.content || '')
        }
      })

      api.ai.chat.onError((err: string) => {
        isStreaming.value = false
        api.ai.chat.removeListeners()
        onError?.(err)
      })

      await aiStore.chatSendStream({ messages, providerId, modelId })
    } catch (e: any) {
      isStreaming.value = false
      try {
        const api = await waitForAPI()
        api.ai.chat.removeListeners()
      } catch {}
      onError?.(e.message || 'AI对话失败')
    }
  }

  function detectLanguage(text: string): 'zh' | 'en' {
    const zhChars = text.match(/[\u4e00-\u9fff]/g)
    const enChars = text.match(/[a-zA-Z]/g)
    if (!zhChars && !enChars) return 'en'
    if (!zhChars) return 'en'
    if (!enChars) return 'zh'
    return zhChars.length > enChars.length ? 'zh' : 'en'
  }

  async function optimize(content: string, contentType?: ContentType) {
    if (!hasAI.value) {
      warning('请先在设置中配置AI服务')
      return null
    }
    isProcessing.value = true
    result.value = ''
    try {
      const res = await aiStore.optimizePrompt(content, contentType)
      result.value = res.content
      return res
    } catch (e: any) {
      error(e.message || 'AI优化失败')
      return null
    } finally {
      isProcessing.value = false
    }
  }

  async function translate(content: string, targetLang?: 'zh' | 'en') {
    if (!hasAI.value) {
      warning('请先在设置中配置AI服务')
      return null
    }
    isProcessing.value = true
    result.value = ''
    try {
      const from = detectLanguage(content)
      const to = targetLang || (from === 'zh' ? 'en' : 'zh')
      const fromLabel = from === 'zh' ? '中文' : '英文'
      const toLabel = to === 'zh' ? '中文' : '英文'
      const res = await aiStore.translatePrompt(content, fromLabel, toLabel)
      result.value = res.content
      return res
    } catch (e: any) {
      error(e.message || 'AI翻译失败')
      return null
    } finally {
      isProcessing.value = false
    }
  }

  async function expand(content: string) {
    if (!hasAI.value) {
      warning('请先在设置中配置AI服务')
      return null
    }
    isProcessing.value = true
    result.value = ''
    try {
      const res = await aiStore.expandPrompt(content)
      result.value = res.content
      return res
    } catch (e: any) {
      error(e.message || 'AI扩写失败')
      return null
    } finally {
      isProcessing.value = false
    }
  }

  async function shrink(content: string) {
    if (!hasAI.value) {
      warning('请先在设置中配置AI服务')
      return null
    }
    isProcessing.value = true
    result.value = ''
    try {
      const res = await aiStore.shrinkPrompt(content)
      result.value = res.content
      return res
    } catch (e: any) {
      error(e.message || 'AI缩写失败')
      return null
    } finally {
      isProcessing.value = false
    }
  }

  async function getTagSuggestions(content: string, existingTags?: string[]) {
    if (!hasAI.value) {
      warning('请先在设置中配置AI服务')
      return []
    }
    isProcessing.value = true
    try {
      return await aiStore.suggestTags(content, existingTags)
    } catch (e: any) {
      error(e.message || 'AI标签推荐失败')
      return []
    } finally {
      isProcessing.value = false
    }
  }

  async function stopStream() {
    aiStore.stopGeneration()
  }

  return {
    isProcessing,
    isStreaming,
    result,
    streamResult,
    hasAI,
    optimize,
    translate,
    expand,
    shrink,
    getTagSuggestions,
    streamChat,
    stopStream,
    detectLanguage,
  }
}
