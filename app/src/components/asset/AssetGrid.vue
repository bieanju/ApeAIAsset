<script setup lang="ts">
import type { Asset } from '@/types'
import {
  Play,
  Image,
  Music,
  FileText,
  Trash2,
  Copy,
  ExternalLink,
  Ellipsis,
} from 'lucide-vue-next'
import { ref } from 'vue'

interface Props {
  assets: Asset[]
}
defineProps<Props>()

const emit = defineEmits<{
  preview: [asset: Asset]
  delete: [asset: Asset]
  copyImage: [asset: Asset]
  openInExplorer: [asset: Asset]
}>()

const activeMenuId = ref<string | null>(null)

function toggleMenu(id: string, event: MouseEvent) {
  event.stopPropagation()
  activeMenuId.value = activeMenuId.value === id ? null : id
}

function closeMenu() {
  activeMenuId.value = null
}

const contentTypeIcon: Record<string, typeof Play> = {
  video: Play,
  image: Image,
  music: Music,
  novel: FileText,
}

const contentTypeColor: Record<string, string> = {
  video: 'var(--color-type-video)',
  image: 'var(--color-type-image)',
  music: 'var(--color-type-music)',
  novel: 'var(--color-type-novel)',
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}
</script>

<template>
  <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3" @click="closeMenu">
    <div
      v-for="asset in assets"
      :key="asset.id"
      class="card-base p-0 overflow-hidden cursor-pointer group"
      @click="emit('preview', asset)"
    >
      <div
        class="h-28 flex items-center justify-center relative"
        :style="{ backgroundColor: contentTypeColor[asset.contentType] + '10' }"
      >
        <component
          :is="contentTypeIcon[asset.contentType]"
          class="w-10 h-10"
          :style="{ color: contentTypeColor[asset.contentType] }"
        />

        <div class="absolute top-2 right-2">
          <button
            class="p-1 rounded bg-[var(--color-bg)]/80 opacity-0 group-hover:opacity-100 transition-opacity"
            @click.stop="toggleMenu(asset.id, $event)"
          >
            <Ellipsis class="w-4 h-4 text-[var(--color-text-secondary)]" />
          </button>

          <div
            v-if="activeMenuId === asset.id"
            class="absolute right-0 top-7 z-[var(--z-dropdown)] bg-[var(--color-bg)] border border-[var(--color-border)] rounded-md shadow-lg py-1 min-w-[140px]"
            @click.stop
          >
            <button
              v-if="asset.contentType === 'image'"
              class="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]"
              @click="emit('copyImage', asset); closeMenu()"
            >
              <Copy class="w-3.5 h-3.5" />
              复制图片
            </button>
            <button
              class="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]"
              @click="emit('openInExplorer', asset); closeMenu()"
            >
              <ExternalLink class="w-3.5 h-3.5" />
              打开位置
            </button>
            <button
              class="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-[var(--color-error)] hover:bg-[var(--color-error-light)]"
              @click="emit('delete', asset); closeMenu()"
            >
              <Trash2 class="w-3.5 h-3.5" />
              删除
            </button>
          </div>
        </div>
      </div>

      <div class="p-2">
        <p class="text-sm text-[var(--color-text-primary)] truncate">{{ asset.name }}</p>
        <p class="text-xs text-[var(--color-text-tertiary)] mt-0.5">
          {{ formatFileSize(asset.fileSize) }}
        </p>
      </div>
    </div>
  </div>
</template>
