<script setup lang="ts">
import { X } from 'lucide-vue-next'

interface Props {
  name: string
  color?: string
  removable?: boolean
}
withDefaults(defineProps<Props>(), {
  color: '#6366f1',
  removable: false,
})

const emit = defineEmits<{
  remove: []
}>()
</script>

<template>
  <span
    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors"
    :style="{
      backgroundColor: color + '18',
      color: color,
      border: `1px solid ${color}30`,
    }"
  >
    {{ name }}
    <button
      v-if="removable"
      class="hover:opacity-70 transition-opacity ml-0.5"
      @click.stop="emit('remove')"
    >
      <X class="w-3 h-3" />
    </button>
  </span>
</template>
