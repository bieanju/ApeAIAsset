<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAIStore } from '@/stores/ai'
import { useToast } from '@/composables/useToast'
import {
  Image,
  Loader2,
  Check,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from 'lucide-vue-next'

const props = defineProps<{
  initialPrompt?: string
}>()

const aiStore = useAIStore()
const { error } = useToast()

const emit = defineEmits<{
  generated: [imagePath: string]
  cancel: []
}>()

const prompt = ref(props.initialPrompt || '')
const negativePrompt = ref('')
const size = ref('1024x1024')

interface SizeOption {
  value: string
  ratio: string
  label: string
}

const sizeOptions: SizeOption[] = [
  // 1024基础分辨率（DALL-E 3兼容）
  { value: '1024x1024', ratio: '1:1', label: '正方形' },
  { value: '1024x1792', ratio: '4:7', label: '竖图' },
  { value: '1792x1024', ratio: '7:4', label: '横图' },
  // 2K高分辨率
  { value: '2048x2048', ratio: '1:1', label: '正方形 2K' },
  { value: '2304x1728', ratio: '4:3', label: '横图 2K' },
  { value: '1728x2304', ratio: '3:4', label: '竖图 2K' },
  { value: '2848x1600', ratio: '16:9', label: '宽屏横图 2K' },
  { value: '1600x2848', ratio: '9:16', label: '宽屏竖图 2K' },
  { value: '2496x1664', ratio: '3:2', label: '横图传统 2K' },
  { value: '1664x2496', ratio: '2:3', label: '竖图传统 2K' },
  { value: '3136x1344', ratio: '21:9', label: '超宽屏 2K' },
]
const generating = ref(false)
const generatedImage = ref('')
const showAdvanced = ref(false)

watch(() => props.initialPrompt, (newVal) => {
  if (newVal) {
    prompt.value = newVal
  }
})

const imageGenProviders = computed(() => {
  return aiStore.providers.filter(p => {
    if (!p.enabled) return false
    return p.models.some(m => m.type === 'image_generation')
  })
})

const selectedProviderId = ref('')
const selectedModelId = ref('')

const selectedModels = computed(() => {
  const provider = aiStore.providers.find(p => p.id === selectedProviderId.value)
  if (!provider) return []
  return provider.models.filter(m => m.type === 'image_generation')
})

async function handleGenerate() {
  if (!prompt.value.trim()) {
    error('请输入提示词')
    return
  }

  generating.value = true
  generatedImage.value = ''

  try {
    const imageGenProvider = aiStore.providers.find(p => p.id === selectedProviderId.value)
    const models = imageGenProvider?.models.filter(m => m.type === 'image_generation') || []
    const modelId = selectedModelId.value || models[0]?.id

    const result = await aiStore.generateImage({
      providerId: selectedProviderId.value,
      modelId,
      prompt: prompt.value.trim(),
      negativePrompt: negativePrompt.value.trim() || undefined,
      size: size.value,
    })

    generatedImage.value = result.imageUrl
  } catch (e: any) {
    error(e.message || '生成失败')
  } finally {
    generating.value = false
  }
}

function handleConfirm() {
  if (generatedImage.value) {
    emit('generated', generatedImage.value)
  }
}

function handleReset() {
  generatedImage.value = ''
  prompt.value = ''
  negativePrompt.value = ''
}
</script>

<template>
  <div class="space-y-4">
    <div class="p-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
      <div class="flex items-start gap-3">
        <Image class="w-5 h-5 text-[var(--color-primary)] mt-0.5" />
        <div class="flex-1 space-y-3">
          <div>
            <label class="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
              提示词 <span class="text-[var(--color-error)]">*</span>
            </label>
            <textarea
              v-model="prompt"
              placeholder="描述你想要生成的图片内容，越详细越好..."
              class="input-base text-sm h-24 resize-none"
            />
          </div>

          <div>
            <label class="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
              负向提示词 <span class="text-xs text-[var(--color-text-tertiary)]">(可选)</span>
            </label>
            <textarea
              v-model="negativePrompt"
              placeholder="描述你不想要的内容，如：模糊、低质量、变形..."
              class="input-base text-sm h-12 resize-none"
            />
          </div>

          <div class="flex items-center gap-3">
            <div class="flex-1">
              <label class="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">服务商</label>
              <select v-model="selectedProviderId" class="input-base text-xs">
                <option value="">自动选择</option>
                <option v-for="p in imageGenProviders" :key="p.id" :value="p.id">{{ p.name }}</option>
              </select>
            </div>
            <div class="flex-1">
              <label class="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">模型</label>
              <select v-model="selectedModelId" class="input-base text-xs">
                <option value="">自动选择</option>
                <option v-for="m in selectedModels" :key="m.id" :value="m.id">{{ m.name }}</option>
              </select>
            </div>
          </div>

          <button
            class="flex items-center gap-1 text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            @click="showAdvanced = !showAdvanced"
          >
            <component :is="showAdvanced ? ChevronUp : ChevronDown" class="w-3.5 h-3.5" />
            高级设置
          </button>

          <div v-if="showAdvanced" class="pt-2 border-t border-[var(--color-border)]">
            <div>
              <label class="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">尺寸</label>
              <select v-model="size" class="input-base text-xs">
                <option v-for="opt in sizeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }} - {{ opt.ratio }} ({{ opt.value }})
                </option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="generating" class="flex flex-col items-center justify-center py-12">
      <Loader2 class="w-10 h-10 animate-spin text-[var(--color-primary)] mb-3" />
      <p class="text-sm text-[var(--color-text-secondary)]">AI正在生成图片，请稍候...</p>
      <p class="text-xs text-[var(--color-text-tertiary)] mt-1">这可能需要30-60秒</p>
    </div>

    <div v-else-if="generatedImage" class="space-y-3">
      <div class="rounded-lg overflow-hidden border border-[var(--color-border)]">
        <img :src="`file://${generatedImage}`" alt="生成的图片" class="w-full h-auto" />
      </div>

      <div class="flex items-center gap-2">
        <button class="btn-primary flex items-center gap-1.5 flex-1" @click="handleConfirm">
          <Check class="w-4 h-4" />
          满意并保存
        </button>
        <button class="btn-secondary flex items-center gap-1.5" @click="handleReset">
          <RefreshCw class="w-4 h-4" />
          重新生成
        </button>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <button
        class="btn-primary flex items-center gap-1.5 flex-1"
        :disabled="generating || !prompt.trim()"
        @click="handleGenerate"
      >
        <Image class="w-4 h-4" />
        {{ generating ? '生成中...' : 'AI生成' }}
      </button>
      <button class="btn-secondary" @click="$emit('cancel')">取消</button>
    </div>
  </div>
</template>
