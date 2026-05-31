<script setup lang="ts">
import type { Version } from '@/types'
import { Clock, MessageSquare } from 'lucide-vue-next'

interface Props {
  versions: Version[]
  selectedId?: string | null
}
withDefaults(defineProps<Props>(), {
  selectedId: null,
})

const emit = defineEmits<{
  select: [version: Version]
}>()

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`
  return date.toLocaleDateString('zh-CN')
}
</script>

<template>
  <div class="relative">
    <div class="absolute left-[15px] top-2 bottom-2 w-px bg-[var(--color-border)]" />

    <div class="space-y-1">
      <button
        v-for="version in versions"
        :key="version.id"
        class="relative w-full flex items-start gap-3 px-3 py-2.5 rounded-md text-left transition-colors duration-100 group"
        :class="
          selectedId === version.id
            ? 'bg-[var(--color-primary-light)]'
            : 'hover:bg-[var(--color-surface-raised)]'
        "
        @click="emit('select', version)"
      >
        <div
          class="relative z-10 w-[9px] h-[9px] rounded-full mt-1.5 shrink-0 border-2 transition-colors"
          :class="
            selectedId === version.id
              ? 'bg-[var(--color-primary)] border-[var(--color-primary)]'
              : 'bg-[var(--color-bg)] border-[var(--color-border)] group-hover:border-[var(--color-primary)]'
          "
        />

        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2">
            <span
              class="text-sm font-medium"
              :class="
                selectedId === version.id
                  ? 'text-[var(--color-primary)]'
                  : 'text-[var(--color-text-primary)]'
              "
            >
              v{{ version.versionNumber }}
            </span>
            <span class="text-xs text-[var(--color-text-tertiary)] flex items-center gap-1">
              <Clock class="w-3 h-3" />
              {{ formatDate(version.createdAt) }}
            </span>
          </div>
          <p
            v-if="version.note"
            class="text-xs text-[var(--color-text-secondary)] mt-0.5 flex items-center gap-1"
          >
            <MessageSquare class="w-3 h-3 shrink-0" />
            <span class="truncate">{{ version.note }}</span>
          </p>
          <p class="text-xs text-[var(--color-text-tertiary)] mt-0.5 truncate">
            {{ version.content.substring(0, 80) }}{{ version.content.length > 80 ? '...' : '' }}
          </p>
        </div>
      </button>
    </div>
  </div>
</template>
