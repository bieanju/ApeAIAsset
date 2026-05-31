<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { X } from 'lucide-vue-next'

interface Props {
  src: string
  name: string
}
defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const audioRef = ref<HTMLAudioElement | null>(null)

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
      <div class="bg-[var(--color-bg)] rounded-xl p-6 w-[400px]">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base font-medium text-[var(--color-text-primary)] truncate">{{ name }}</h3>
          <button
            class="p-1 rounded hover:bg-[var(--color-surface)] text-[var(--color-text-tertiary)]"
            @click="emit('close')"
          >
            <X class="w-5 h-5" />
          </button>
        </div>
        <audio ref="audioRef" :src="src" controls class="w-full" autoplay />
      </div>
    </div>
  </Teleport>
</template>
