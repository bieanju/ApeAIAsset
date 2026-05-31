<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { X, Copy } from 'lucide-vue-next'

interface Props {
  content: string
  name: string
}
const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const copied = ref(false)

async function copyContent() {
  await navigator.clipboard.writeText(props.content)
  copied.value = true
  setTimeout(() => { copied.value = false }, 2000)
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
      <div class="bg-[var(--color-bg)] rounded-xl w-[700px] max-h-[85vh] flex flex-col">
        <div class="flex items-center justify-between px-6 h-14 border-b border-[var(--color-border)] shrink-0">
          <h3 class="text-base font-medium text-[var(--color-text-primary)] truncate">{{ name }}</h3>
          <div class="flex items-center gap-2">
            <button
              class="btn-secondary text-xs h-7 px-2.5"
              @click="copyContent"
            >
              <Copy class="w-3.5 h-3.5 mr-1" />
              {{ copied ? '已复制' : '复制' }}
            </button>
            <button
              class="p-1 rounded hover:bg-[var(--color-surface)] text-[var(--color-text-tertiary)]"
              @click="emit('close')"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
        </div>
        <div class="flex-1 overflow-auto p-6">
          <pre class="whitespace-pre-wrap text-sm text-[var(--color-text-primary)] font-mono leading-relaxed">{{ content }}</pre>
        </div>
      </div>
    </div>
  </Teleport>
</template>
