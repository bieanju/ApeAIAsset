<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Copy, X, ZoomIn, ZoomOut } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'

interface Props {
  src: string
  name: string
  assetId: string
}
const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const { success, error } = useToast()
const scale = ref(1)

async function copyImage() {
  try {
    await window.api.asset.copyImage(props.assetId)
    success('图片已复制到剪贴板')
  } catch (e: any) {
    error(e.message || '复制失败')
  }
}

function zoomIn() {
  scale.value = Math.min(scale.value + 0.25, 3)
}

function zoomOut() {
  scale.value = Math.max(scale.value - 0.25, 0.5)
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => document.addEventListener('keydown', handleKeydown))
onUnmounted(() => document.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[var(--z-overlay)] bg-black/80 flex items-center justify-center"
      @click.self="emit('close')"
    >
      <div class="relative max-w-[90vw] max-h-[90vh] flex flex-col items-center">
        <div class="flex items-center gap-2 mb-3">
          <button
            class="p-2 rounded-lg bg-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-colors"
            @click="zoomOut"
          >
            <ZoomOut class="w-4 h-4" />
          </button>
          <span class="text-white/60 text-sm tabular-nums">{{ Math.round(scale * 100) }}%</span>
          <button
            class="p-2 rounded-lg bg-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-colors"
            @click="zoomIn"
          >
            <ZoomIn class="w-4 h-4" />
          </button>
          <button
            class="p-2 rounded-lg bg-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-colors"
            @click="copyImage"
          >
            <Copy class="w-4 h-4" />
          </button>
          <button
            class="p-2 rounded-lg bg-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-colors"
            @click="emit('close')"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <img
          :src="src"
          :alt="name"
          class="max-w-full max-h-[80vh] rounded-lg object-contain transition-transform"
          :style="{ transform: `scale(${scale})` }"
        />
      </div>
    </div>
  </Teleport>
</template>
