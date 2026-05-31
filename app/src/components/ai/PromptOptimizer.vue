<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { useAI } from '@/composables/useAI'
import { useToast } from '@/composables/useToast'
import { useAIStore } from '@/stores/ai'
import { waitForAPI, unwrapIpcResult } from '@/utils/api'
import EmptyState from '@/components/common/EmptyState.vue'
import type { ContentType, Asset } from '@/types'
import {
  Sparkles,
  FileText,
  Image,
  Send,
  StopCircle,
  Trash2,
  X,
  Loader2,
  Copy,
  Check,
  Plus,
} from 'lucide-vue-next'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  imageUrl?: string
  timestamp: number
}

interface AIRole {
  id: string
  name: string
  type: 'text' | 'vision'
  category: string
  systemPrompt: string
  description: string | null
  isBuiltin: boolean
  isEnabled: boolean
  sortOrder: number
}

const props = withDefaults(defineProps<{
  content: string
  contentType?: ContentType
  promptId?: string
  floating?: boolean
}>(), {
  floating: false,
})

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'apply', content: string): void
  (e: 'create-version', content: string): void
  (e: 'asset-saved'): void
}>()

const { streamChat, stopStream, hasAI, isStreaming } = useAI()
const aiStore = useAIStore()
const { success, error } = useToast()

const messages = ref<ChatMessage[]>([])
const inputContent = ref('')
const selectedRoleId = ref('')
const selectedMode = ref<'text' | 'image'>('text')
const aiRoles = ref<AIRole[]>([])

const selectedProviderId = ref('')
const selectedModelId = ref('')

const imagePrompt = ref('')
const imageSize = ref('1024x1024')
const imageGenerating = ref(false)

const messageContainer = ref<HTMLElement>()

const showApplyOptions = ref(false)
const applyContent = ref('')
const showImagePreview = ref(false)
const previewImageUrl = ref('')

const currentProvider = computed(() => {
  return aiStore.providers.find(p => p.id === selectedProviderId.value)
})

const currentProviderModels = computed(() => {
  return currentProvider.value?.models || []
})

const filteredRoles = computed(() => {
  return aiRoles.value.filter(r => {
    if (selectedMode.value === 'text') return r.type === 'text' && r.isEnabled
    if (selectedMode.value === 'image') return r.type === 'vision' && r.isEnabled
    return true
  })
})

const currentRole = computed(() => {
  return aiRoles.value.find(r => r.id === selectedRoleId.value)
})

const imageGenerationModels = computed(() => {
  return currentProviderModels.value.filter(m => m.type === 'image_generation')
})

function getModelTypeLabel(type: string): string {
  switch (type) {
    case 'chat': return '对话'
    case 'vision': return '视觉'
    case 'image_generation': return '生图'
    default: return type
  }
}

interface SizeOption {
  value: string
  ratio: string
  label: string
}

const sizeOptions: SizeOption[] = [
  { value: '1024x1024', ratio: '1:1', label: '正方形' },
  { value: '1024x1792', ratio: '4:7', label: '竖图' },
  { value: '1792x1024', ratio: '7:4', label: '横图' },
  { value: '2048x2048', ratio: '1:1', label: '正方形 2K' },
  { value: '2304x1728', ratio: '4:3', label: '横图 2K' },
  { value: '1728x2304', ratio: '3:4', label: '竖图 2K' },
  { value: '2848x1600', ratio: '16:9', label: '宽屏横图 2K' },
  { value: '1600x2848', ratio: '9:16', label: '宽屏竖图 2K' },
  { value: '2496x1664', ratio: '3:2', label: '横图传统 2K' },
  { value: '1664x2496', ratio: '2:3', label: '竖图传统 2K' },
  { value: '3136x1344', ratio: '21:9', label: '超宽屏 2K' },
]

const STORAGE_KEY_PREFIX = 'ai_optimizer_messages_'

onMounted(async () => {
  await aiStore.fetchProviders()
  try {
    const api = await waitForAPI()
    aiRoles.value = unwrapIpcResult<AIRole[]>(await api.aiRole.list())
    const defaultProvider = aiStore.providers.find(p => p.isDefault && p.enabled)
      || aiStore.providers.find(p => p.enabled)
    if (defaultProvider) {
      selectedProviderId.value = defaultProvider.id
      const textModel = defaultProvider.models.find(m => m.type === 'chat')
      selectedModelId.value = defaultProvider.defaultModel || textModel?.id || defaultProvider.models[0]?.id
    }
    const textRole = aiRoles.value.find(r => r.type === 'text' && r.isEnabled)
    if (textRole) selectedRoleId.value = textRole.id

    loadMessages()
  } catch (e: unknown) {
    console.error('AI助手初始化失败:', e)
  }
})

watch(selectedMode, () => {
  const first = filteredRoles.value[0]
  if (first) selectedRoleId.value = first.id

  if (selectedMode.value === 'image') {
    const imgModel = imageGenerationModels.value[0]
    if (imgModel) {
      selectedModelId.value = imgModel.id
    }
  } else {
    const provider = aiStore.providers.find(p => p.id === selectedProviderId.value)
    if (provider) {
      const textModel = provider.models.find(m => m.type === 'chat')
      selectedModelId.value = textModel?.id || provider.models[0]?.id
    }
  }
})

watch(selectedProviderId, () => {
  if (selectedMode.value === 'image') {
    const imgModel = imageGenerationModels.value[0]
    if (imgModel) {
      selectedModelId.value = imgModel.id
    } else {
      selectedModelId.value = ''
    }
  } else {
    const provider = aiStore.providers.find(p => p.id === selectedProviderId.value)
    if (provider) {
      const textModel = provider.models.find(m => m.type === 'chat')
      selectedModelId.value = textModel?.id || provider.models[0]?.id
    }
  }
})

watch(() => messages.value.length, () => {
  nextTick(() => {
    if (messageContainer.value) {
      messageContainer.value.scrollTop = messageContainer.value.scrollHeight
    }
  })
})

async function handleSend() {
  if (!inputContent.value.trim() || !hasAI.value) return

  const userMsg: ChatMessage = {
    id: crypto.randomUUID(),
    role: 'user',
    content: inputContent.value.trim(),
    timestamp: Date.now(),
  }
  messages.value.push(userMsg)
  const userInput = inputContent.value.trim()
  inputContent.value = ''

  const assistantMsg: ChatMessage = {
    id: crypto.randomUUID(),
    role: 'assistant',
    content: '',
    timestamp: Date.now(),
  }
  messages.value.push(assistantMsg)

  const chatMessages = buildChatMessages(userInput)

  await streamChat(
    chatMessages,
    (currentContent: string) => {
      assistantMsg.content = currentContent
    },
    () => {},
    (err: string) => {
      messages.value = messages.value.filter(m => m.id !== assistantMsg.id)
      error(err)
    },
    selectedProviderId.value,
    selectedModelId.value
  )
}

function buildChatMessages(currentInput: string) {
  const chatMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = []

  if (currentRole.value?.systemPrompt) {
    chatMessages.push({ role: 'system', content: currentRole.value.systemPrompt })
  }

  const historyLimit = 20
  const historyMessages = messages.value.filter(m => m.id !== messages.value[messages.value.length - 1]?.id).slice(-historyLimit)
  historyMessages.forEach(m => {
    if (m.role === 'user' || m.role === 'assistant') {
      chatMessages.push({ role: m.role, content: m.content })
    }
  })

  chatMessages.push({ role: 'user', content: currentInput })
  return chatMessages
}

function stopStreaming() {
  stopStream()
}

async function handleImageGenerate() {
  if (!imagePrompt.value.trim() || !hasAI.value) return

  if (imageGenerationModels.value.length === 0) {
    error('当前服务商没有配置图片生成模型（image_generation 类型），请添加支持 OpenAI 图片生成 API 的服务商，如 OpenAI、Midjourney 等')
    return
  }

  if (!selectedModelId.value || !imageGenerationModels.value.find(m => m.id === selectedModelId.value)) {
    error('请选择一个图片生成模型（image_generation 类型）')
    return
  }

  imageGenerating.value = true

  // 先将用户提示词添加到对话框
  const userMsg: ChatMessage = {
    id: crypto.randomUUID(),
    role: 'user',
    content: imagePrompt.value.trim(),
    timestamp: Date.now(),
  }
  messages.value.push(userMsg)

  try {
    const result = await aiStore.generateImage({
      prompt: imagePrompt.value.trim(),
      size: imageSize.value,
      providerId: selectedProviderId.value,
      modelId: selectedModelId.value,
    })

    const assistantMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      imageUrl: result.imageUrl,
      timestamp: Date.now(),
    }
    messages.value.push(assistantMsg)

    imagePrompt.value = ''
  } catch (e: any) {
    error(e.message || '生成失败')
  } finally {
    imageGenerating.value = false
  }
}

function clearHistory() {
  messages.value = []
  if (props.promptId) {
    const key = STORAGE_KEY_PREFIX + props.promptId
    localStorage.removeItem(key)
  }
  success('对话历史已清空')
}

function saveMessages() {
  if (!props.promptId) return
  try {
    const key = STORAGE_KEY_PREFIX + props.promptId
    localStorage.setItem(key, JSON.stringify(messages.value))
  } catch (e) {
    console.error('保存对话历史失败:', e)
  }
}

function loadMessages() {
  if (!props.promptId) return
  try {
    const key = STORAGE_KEY_PREFIX + props.promptId
    const saved = localStorage.getItem(key)
    messages.value = saved ? JSON.parse(saved) : []
  } catch (e) {
    console.error('加载对话历史失败:', e)
    messages.value = []
  }
}

watch(() => messages.value, () => {
  saveMessages()
}, { deep: true })

watch(() => props.promptId, (newId, oldId) => {
  if (newId !== oldId && newId) {
    loadMessages()
  }
})

async function copyToClipboard(text: string) {
  await navigator.clipboard.writeText(text)
  success('已复制到剪贴板')
}

function showApplyDialog(content: string) {
  applyContent.value = content
  showApplyOptions.value = true
}

function handleApplyOverwrite() {
  emit('apply', applyContent.value)
  showApplyOptions.value = false
}

function handleApplyNewVersion() {
  emit('create-version', applyContent.value)
  showApplyOptions.value = false
}

function openImagePreview(imagePath: string) {
  previewImageUrl.value = imagePath
  showImagePreview.value = true
}

function copyImagePath(imagePath: string) {
  copyToClipboard(imagePath)
}

async function saveAsAsset(imagePath: string) {
  if (!props.promptId) {
    error('无法获取提示词ID')
    return
  }

  try {
    const api = await waitForAPI()

    const promptData = unwrapIpcResult<any>(await api.prompt.getById(props.promptId))
    const versionId = promptData.latestVersionId
    if (!versionId) {
      error('请先为该提示词创建版本')
      return
    }

    const fileName = `ai-generated-${Date.now()}.png`
    unwrapIpcResult<Asset>(await api.asset.add({
      versionId,
      name: fileName,
      filePath: imagePath,
      fileSize: 0,
      fileType: 'image',
      contentType: 'image',
    }))

    emit('asset-saved')
    success('已保存为资产')
  } catch (e: any) {
    error(e.message || '保存失败')
  }
}

function addToInput(content: string) {
  if (selectedMode.value === 'text') {
    if (inputContent.value) {
      inputContent.value += '\n\n' + content
    } else {
      inputContent.value = content
    }
  } else {
    if (imagePrompt.value) {
      imagePrompt.value += '\n\n' + content
    } else {
      imagePrompt.value = content
    }
  }
  success('已添加到AI助手')
}

defineExpose({ addToInput })
</script>

<template>
  <div class="ai-optimizer-panel" :class="{ 'ai-optimizer-panel--floating': floating }">
    <div class="flex items-center justify-between px-4 py-2 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <div class="flex items-center gap-2">
        <Sparkles class="w-4 h-4 text-[var(--color-primary)]" />
        <span class="text-sm font-semibold text-[var(--color-text-primary)]">AI 助手</span>
      </div>
      <div class="flex items-center gap-1">
        <button class="btn-icon h-7 w-7 text-[var(--color-text-tertiary)]" title="清空历史" @click="clearHistory">
          <Trash2 class="w-3.5 h-3.5" />
        </button>
        <button class="btn-icon h-7 w-7" @click="emit('close')">
          <X class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>

    <div class="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <div class="flex items-center justify-center px-3 py-2 border-b border-[var(--color-border)]">
        <div class="flex items-center bg-[var(--color-bg)] rounded-lg p-0.5">
          <button
            class="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors"
            :class="selectedMode === 'text' ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'"
            @click="selectedMode = 'text'"
          >
            <FileText class="w-3.5 h-3.5" />
            文本
          </button>
          <button
            class="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors"
            :class="selectedMode === 'image' ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'"
            @click="selectedMode = 'image'"
          >
            <Image class="w-3.5 h-3.5" />
            图片生成
          </button>
        </div>
      </div>

      <div class="flex items-center gap-2 px-3 py-2">
        <select v-model="selectedProviderId" class="input-base text-xs flex-1">
          <option v-for="p in aiStore.enabledProviders" :key="p.id" :value="p.id">
            {{ p.name }}{{ p.isDefault ? ' (默认)' : '' }}
          </option>
        </select>

        <select v-model="selectedModelId" class="input-base text-xs flex-1">
          <option v-for="m in (selectedMode === 'image' ? imageGenerationModels : currentProviderModels)" :key="m.id" :value="m.id">
            {{ m.name }}({{ getModelTypeLabel(m.type) }})
          </option>
          <option v-if="selectedMode === 'image' && imageGenerationModels.length === 0" disabled>当前服务商无生图模型</option>
        </select>

        <select v-model="selectedRoleId" class="input-base text-xs flex-1">
          <option v-for="role in filteredRoles" :key="role.id" :value="role.id">
            {{ role.name }}
          </option>
          <option v-if="filteredRoles.length === 0" disabled>暂无</option>
        </select>
      </div>
    </div>

    <div ref="messageContainer" class="flex-1 overflow-auto px-3 py-2 space-y-3" style="max-height: calc(100vh - 280px);">
      <EmptyState v-if="messages.length === 0" title="开始对话" description="选择智能体，开始对话。文本模式支持流式对话，图片模式可生成图片">
        <template #icon>
          <Sparkles class="w-10 h-10 text-[var(--color-primary)]" />
        </template>
      </EmptyState>

      <template v-for="msg in messages" :key="msg.id">
        <div v-if="msg.role === 'user'" class="flex justify-end">
          <div class="max-w-[85%] bg-[var(--color-primary)] text-white rounded-2xl rounded-br-sm px-3 py-2">
            <p class="text-sm whitespace-pre-wrap">{{ msg.content }}</p>
          </div>
        </div>

        <div v-else-if="msg.role === 'assistant' && !msg.imageUrl && msg.content" class="flex justify-start">
          <div class="max-w-[85%] space-y-1">
            <div class="bg-[var(--color-surface)] rounded-2xl rounded-bl-sm px-3 py-2 border border-[var(--color-border)]">
              <p class="text-sm text-[var(--color-text-primary)] whitespace-pre-wrap">{{ msg.content }}</p>
            </div>
            <div class="flex items-center gap-2">
              <button class="btn-secondary text-xs h-7 px-2" @click="copyToClipboard(msg.content)">
                <Copy class="w-3 h-3 mr-1" />
                复制
              </button>
              <button class="btn-primary text-xs h-7 px-2" @click="showApplyDialog(msg.content)">
                <Check class="w-3 h-3 mr-1" />
                应用
              </button>
            </div>
          </div>
        </div>

        <div v-else-if="msg.role === 'assistant' && msg.imageUrl" class="flex justify-start">
          <div class="max-w-[85%] space-y-2">
            <div class="rounded-xl overflow-hidden border border-[var(--color-border)] cursor-pointer hover:opacity-90 transition-opacity" @click="openImagePreview(msg.imageUrl!)">
              <img :src="`file://${msg.imageUrl}`" class="w-full h-auto" />
            </div>
            <div class="flex items-center gap-2">
              <button class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-primary)]/5 transition-all" @click="copyImagePath(msg.imageUrl!)">
                <Copy class="w-3.5 h-3.5" />
                复制路径
              </button>
              <button class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/30 text-xs text-[var(--color-primary)] hover:bg-[var(--color-primary)]/20 hover:border-[var(--color-primary)]/50 transition-all" @click="saveAsAsset(msg.imageUrl!)">
                <Check class="w-3.5 h-3.5" />
                保存为资产
              </button>
              <button class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-primary)]/5 transition-all" @click="openImagePreview(msg.imageUrl!)">
                <Image class="w-3.5 h-3.5" />
                放大预览
              </button>
            </div>
          </div>
        </div>
      </template>

      <div v-if="(isStreaming && messages.length > 0) || imageGenerating" class="flex justify-start">
        <div class="flex items-center gap-1 text-[var(--color-text-tertiary)]">
          <Loader2 class="w-3 h-3 animate-spin" />
          <span class="text-xs">{{ imageGenerating ? 'AI 正在生成图片...' : 'AI 正在生成...' }}</span>
        </div>
      </div>
    </div>

    <div class="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div v-if="selectedMode === 'text'" class="p-3">
        <div class="flex items-end gap-2">
          <textarea
            v-model="inputContent"
            placeholder="输入你的问题，按Enter发送..."
            class="input-base flex-1 text-sm min-h-[60px] max-h-[120px] resize-none py-2.5 px-3 text-sm leading-relaxed rounded-lg"
            rows="1"
            @keydown.enter.exact.prevent="handleSend"
            @keydown.enter.shift.exact=""
          />
          <button
            v-if="isStreaming"
            class="h-12 w-12 flex-shrink-0 flex items-center justify-center rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all"
            @click="stopStreaming"
          >
            <StopCircle class="w-5 h-5" />
          </button>
          <button
            v-else
            class="h-12 w-12 flex-shrink-0 flex items-center justify-center rounded-lg bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary)]/80 text-white hover:from-[var(--color-primary)]/90 hover:to-[var(--color-primary)]/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
            :disabled="!inputContent.trim() || !hasAI"
            @click="handleSend"
          >
            <Send class="w-5 h-5" />
          </button>
        </div>
      </div>

      <div v-else class="p-3 space-y-2">
        <textarea
          v-model="imagePrompt"
          placeholder="描述你想要生成的图片，越详细越好..."
          class="input-base w-full text-sm min-h-[60px] max-h-[100px] resize-none py-2.5 px-3 rounded-lg"
        />

        <div class="flex items-center gap-2">
          <select v-model="imageSize" class="input-base text-xs flex-1">
            <option v-for="opt in sizeOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }} - {{ opt.ratio }} ({{ opt.value }})
            </option>
          </select>
        </div>

        <button
          class="btn-primary w-full h-10 text-sm font-medium rounded-lg"
          :disabled="!imagePrompt.trim() || imageGenerating || !hasAI"
          @click="handleImageGenerate"
        >
          <Loader2 v-if="imageGenerating" class="w-4 h-4 animate-spin mr-1.5" />
          <Image v-else class="w-4 h-4 mr-1.5" />
          {{ imageGenerating ? '生成中...' : '生成图片' }}
        </button>
      </div>
    </div>
  </div>

  <Teleport to="body">
    <div v-if="showApplyOptions" class="fixed inset-0 z-[1000] bg-black/50 flex items-center justify-center" @click.self="showApplyOptions = false">
      <div class="w-[400px] bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
        <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)]">
          <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">应用AI结果</h2>
        </div>
        <div class="p-6 space-y-3">
          <p class="text-sm text-[var(--color-text-secondary)]">请选择如何处理AI生成的内容：</p>
          <button class="btn-primary w-full h-10 text-sm justify-center" @click="handleApplyOverwrite">
            <Check class="w-4 h-4 mr-2" />
            覆盖当前版本
          </button>
          <button class="btn-secondary w-full h-10 text-sm justify-center" @click="handleApplyNewVersion">
            <Plus class="w-4 h-4 mr-2" />
            创建新版本
          </button>
        </div>
      </div>
    </div>

    <div v-if="showImagePreview" class="fixed inset-0 z-[2000] bg-black/80 flex items-center justify-center p-8" @click.self="showImagePreview = false">
      <div class="relative max-w-[90vw] max-h-[90vh]">
        <button class="absolute -top-3 -right-3 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10" @click="showImagePreview = false">
          <X class="w-4 h-4" />
        </button>
        <img :src="`file://${previewImageUrl}`" class="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl" />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ai-optimizer-panel {
  width: 546px;
  min-width: 468px;
  border-left: 1px solid var(--color-border);
  background: var(--color-bg);
  display: flex;
  flex-direction: column;
  height: 100%;
}

.ai-optimizer-panel--floating {
  width: min(546px, 90vw);
  min-width: 360px;
  border-left: none;
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.15);
}
</style>
