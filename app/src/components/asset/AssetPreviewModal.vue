<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { Asset } from '@/types'
import {
  Play,
  Image,
  Music,
  FileText,
  X,
  Copy,
  ExternalLink,
} from 'lucide-vue-next'
import VideoPlayer from '@/components/asset/VideoPlayer.vue'
import ImageViewer from '@/components/asset/ImageViewer.vue'
import AudioPlayer from '@/components/asset/AudioPlayer.vue'
import TextViewer from '@/components/asset/TextViewer.vue'
import { useToast } from '@/composables/useToast'
import { unwrapIpcResult } from '@/utils/api'

interface Props {
  assets: Asset[]
  promptName: string
  show: boolean
}
defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const { success, error } = useToast()
const previewAsset = ref<Asset | null>(null)
const previewAssetUrl = ref('')
const novelContent = ref('')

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

async function onPreview(asset: Asset) {
  previewAsset.value = asset
  previewAssetUrl.value = unwrapIpcResult<string>(await window.api.asset.getLocalUrl(asset.filePath))
  if (asset.contentType === 'novel') {
    try {
      novelContent.value = unwrapIpcResult<string>(await window.api.asset.readFileContent(asset.filePath))
    } catch {
      novelContent.value = '无法读取文件内容'
    }
  }
}

async function onCopyImage(asset: Asset) {
  try {
    await window.api.asset.copyImage(asset.id)
    success('图片已复制到剪贴板')
  } catch (e: any) {
    error(e.message || '复制失败')
  }
}

async function onOpenInExplorer(asset: Asset) {
  try {
    await window.api.asset.openInExplorer(asset.filePath)
  } catch (e: any) {
    error(e.message || '打开失败')
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    if (previewAsset.value) {
      previewAsset.value = null
    } else {
      emit('close')
    }
  }
}

onMounted(() => document.addEventListener('keydown', handleKeydown))
onUnmounted(() => document.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show && !previewAsset"
      class="fixed inset-0 z-[var(--z-overlay)] bg-black/50 flex items-center justify-center p-6"
      @click.self="emit('close')"
    >
      <div
        class="bg-[var(--color-bg)] rounded-xl shadow-2xl border border-[var(--color-border)] w-full max-w-4xl max-h-[85vh] flex flex-col"
        @click.stop
      >
        <div class="flex items-center justify-between px-6 h-14 border-b border-[var(--color-border)] shrink-0">
          <div class="flex items-center gap-3">
            <h2 class="text-base font-semibold text-[var(--color-text-primary)] truncate max-w-[300px]">
              {{ promptName }}
            </h2>
            <span class="text-xs text-[var(--color-text-tertiary)] bg-[var(--color-surface)] px-2 py-0.5 rounded-full">
              {{ assets.length }} 个资源
            </span>
          </div>
          <button
            class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[var(--color-surface)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
            @click="emit('close')"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="flex-1 overflow-auto p-6">
          <div
            v-if="assets.length === 0"
            class="flex flex-col items-center justify-center py-16 text-[var(--color-text-tertiary)]"
          >
            <FileText class="w-12 h-12 mb-3 opacity-30" />
            <p class="text-sm">暂无关联资源</p>
          </div>

          <div
            v-else
            class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
          >
            <div
              v-for="asset in assets"
              :key="asset.id"
              class="card-base p-0 overflow-hidden cursor-pointer group hover:ring-2 hover:ring-[var(--color-primary)]/30 transition-all duration-200"
              @click="onPreview(asset)"
            >
              <div
                class="h-24 flex items-center justify-center relative"
                :style="{ backgroundColor: contentTypeColor[asset.contentType] + '10' }"
              >
                <component
                  :is="contentTypeIcon[asset.contentType]"
                  class="w-8 h-8"
                  :style="{ color: contentTypeColor[asset.contentType] }"
                />
                <div class="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    v-if="asset.contentType === 'image'"
                    class="p-1 rounded bg-[var(--color-bg)]/90 hover:bg-[var(--color-surface)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] shadow-sm"
                    @click.stop="onCopyImage(asset)"
                    title="复制图片"
                  >
                    <Copy class="w-3.5 h-3.5" />
                  </button>
                  <button
                    class="p-1 rounded bg-[var(--color-bg)]/90 hover:bg-[var(--color-surface)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] shadow-sm"
                    @click.stop="onOpenInExplorer(asset)"
                    title="打开所在位置"
                  >
                    <ExternalLink class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div class="p-2.5">
                <p class="text-sm text-[var(--color-text-primary)] truncate">{{ asset.name }}</p>
                <p class="text-xs text-[var(--color-text-tertiary)] mt-0.5">
                  {{ formatFileSize(asset.fileSize) }}
                  <span v-if="asset.versionNumber" class="ml-1.5 text-[var(--color-text-quaternary)]">
                    v{{ asset.versionNumber }}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <VideoPlayer
      v-if="previewAsset && previewAsset.contentType === 'video'"
      :src="previewAssetUrl"
      @close="previewAsset = null"
    />
    <ImageViewer
      v-if="previewAsset && previewAsset.contentType === 'image'"
      :src="previewAssetUrl"
      :name="previewAsset.name"
      :asset-id="previewAsset.id"
      @close="previewAsset = null"
    />
    <AudioPlayer
      v-if="previewAsset && previewAsset.contentType === 'music'"
      :src="previewAssetUrl"
      :name="previewAsset.name"
      @close="previewAsset = null"
    />
    <TextViewer
      v-if="previewAsset && previewAsset.contentType === 'novel'"
      :content="novelContent"
      :name="previewAsset.name"
      @close="previewAsset = null"
    />
  </Teleport>
</template>