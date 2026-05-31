<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

interface Props {
  src: string
}
defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const videoRef = ref<HTMLVideoElement | null>(null)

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
      <div class="relative max-w-[90vw] max-h-[90vh]">
        <video
          ref="videoRef"
          :src="src"
          controls
          class="max-w-full max-h-[85vh] rounded-lg"
          autoplay
        />
        <button
          class="absolute -top-10 right-0 text-white/70 hover:text-white text-sm"
          @click="emit('close')"
        >
          按 ESC 关闭
        </button>
      </div>
    </div>
  </Teleport>
</template>
