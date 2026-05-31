<script setup lang="ts">
import { ref, onMounted, onActivated } from 'vue'
import { useRecycleBinStore } from '@/stores/recycleBin'
import { useToast } from '@/composables/useToast'
import type { RecycleBinItem } from '@/types'
import EmptyState from '@/components/common/EmptyState.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import {
  Trash2,
  RotateCcw,
  FolderKanban,
  FolderTree,
  FileText,
  BookTemplate,
  AlertTriangle,
} from 'lucide-vue-next'

const recycleBinStore = useRecycleBinStore()
const { success, error } = useToast()

const showEmptyDialog = ref(false)
const showDeleteDialog = ref(false)
const deletingItem = ref<RecycleBinItem | null>(null)
const isProcessing = ref(false)

onMounted(() => {
  recycleBinStore.fetchDeletedItems()
})

onActivated(() => {
  recycleBinStore.fetchDeletedItems()
})

function getTypeIcon(type: RecycleBinItem['type']) {
  switch (type) {
    case 'project': return FolderKanban
    case 'category': return FolderTree
    case 'prompt': return FileText
    case 'template': return BookTemplate
  }
}

function getTypeLabel(type: RecycleBinItem['type']) {
  switch (type) {
    case 'project': return '项目'
    case 'category': return '分类'
    case 'prompt': return '提示词'
    case 'template': return '模板'
  }
}

function getTypeColor(type: RecycleBinItem['type']) {
  switch (type) {
    case 'project': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
    case 'category': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
    case 'prompt': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
    case 'template': return 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400'
  }
}

function formatRelativeTime(dateStr: string | null): string {
  if (!dateStr) return '未知'
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMinutes = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMinutes < 1) return '刚刚'
  if (diffMinutes < 60) return `${diffMinutes}分钟前`
  if (diffHours < 24) return `${diffHours}小时前`
  if (diffDays < 30) return `${diffDays}天前`
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' })
}

function formatRemainingDays(dateStr: string | null): string {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const remaining = 30 - diffDays
  if (remaining <= 0) return '即将永久删除'
  return `剩余 ${remaining} 天`
}

async function handleRestore(item: RecycleBinItem) {
  isProcessing.value = true
  try {
    await recycleBinStore.restoreItem(item.id, item.type)
    success(`已恢复${getTypeLabel(item.type)}「${item.name}」`)
  } catch (e: any) {
    error(e.message || '恢复失败')
  } finally {
    isProcessing.value = false
  }
}

function confirmPermanentDelete(item: RecycleBinItem) {
  deletingItem.value = item
  showDeleteDialog.value = true
}

async function handlePermanentDelete() {
  if (!deletingItem.value) return
  isProcessing.value = true
  try {
    await recycleBinStore.permanentDelete(deletingItem.value.id, deletingItem.value.type)
    showDeleteDialog.value = false
    success('已永久删除')
  } catch (e: any) {
    error(e.message || '删除失败')
  } finally {
    isProcessing.value = false
  }
}

async function handleEmptyBin() {
  isProcessing.value = true
  try {
    await recycleBinStore.emptyBin()
    showEmptyDialog.value = false
    success('回收站已清空')
  } catch (e: any) {
    error(e.message || '清空失败')
  } finally {
    isProcessing.value = false
  }
}
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="flex items-center justify-between px-6 h-14 border-b border-[var(--color-border)] shrink-0 pr-[170px]">
      <div class="flex items-center gap-2">
        <Trash2 class="w-5 h-5 text-[var(--color-text-secondary)]" />
        <h1 class="text-lg font-semibold text-[var(--color-text-primary)]">回收站</h1>
        <span
          v-if="recycleBinStore.itemCount > 0"
          class="px-2 py-0.5 text-xs font-medium rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)]"
        >
          {{ recycleBinStore.itemCount }}
        </span>
      </div>
      <button
        v-if="recycleBinStore.itemCount > 0"
        class="btn-danger text-sm"
        @click="showEmptyDialog = true"
      >
        <Trash2 class="w-4 h-4 mr-1.5" />
        清空回收站
      </button>
    </div>

    <div class="flex-1 overflow-auto p-6">
      <div v-if="recycleBinStore.loading" class="flex items-center justify-center py-20">
        <div class="text-sm text-[var(--color-text-tertiary)]">加载中...</div>
      </div>

      <EmptyState
        v-else-if="recycleBinStore.deletedItems.length === 0"
        title="回收站为空"
        description="删除的项目、分类、提示词和模板会出现在这里，30天后自动永久删除"
      />

      <div v-else class="space-y-2">
        <div
          v-for="item in recycleBinStore.deletedItems"
          :key="`${item.type}-${item.id}`"
          class="card-base p-4"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                :class="{
                  'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400': item.type === 'project',
                  'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400': item.type === 'category',
                  'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400': item.type === 'prompt',
                  'bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400': item.type === 'template',
                }"
              >
                <component :is="getTypeIcon(item.type)" class="w-5 h-5" />
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <h3 class="text-sm font-medium text-[var(--color-text-primary)] truncate">{{ item.name }}</h3>
                  <span class="px-1.5 py-0.5 text-xs font-medium rounded shrink-0" :class="getTypeColor(item.type)">
                    {{ getTypeLabel(item.type) }}
                  </span>
                </div>
                <div class="flex items-center gap-2 mt-0.5 text-xs text-[var(--color-text-tertiary)]">
                  <span>删除于 {{ formatRelativeTime(item.deletedAt) }}</span>
                  <span class="text-[var(--color-border)]">·</span>
                  <span>{{ formatRemainingDays(item.deletedAt) }}</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0 ml-4">
              <button
                class="btn-secondary text-xs h-7 px-2.5"
                :disabled="isProcessing"
                @click="handleRestore(item)"
              >
                <RotateCcw class="w-3.5 h-3.5 mr-1" />
                恢复
              </button>
              <button
                class="btn-icon h-7 w-7 text-[var(--color-error)]"
                :disabled="isProcessing"
                @click="confirmPermanentDelete(item)"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        v-if="recycleBinStore.deletedItems.length > 0"
        class="mt-6 flex items-center gap-2 text-xs text-[var(--color-text-tertiary)]"
      >
        <AlertTriangle class="w-3.5 h-3.5 shrink-0" />
        <span>回收站中的项目将在30天后自动永久删除</span>
      </div>
    </div>

    <Teleport to="body">
      <ConfirmDialog
        v-if="showEmptyDialog"
        title="清空回收站"
        confirm-label="清空"
        :confirm-danger="true"
        :confirm-loading="isProcessing"
        @confirm="handleEmptyBin"
        @cancel="showEmptyDialog = false"
      >
        <p class="text-sm text-[var(--color-text-secondary)]">
          确定要清空回收站吗？此操作将永久删除所有项目，且不可恢复。
        </p>
      </ConfirmDialog>

      <ConfirmDialog
        v-if="showDeleteDialog && deletingItem"
        :title="`永久删除${getTypeLabel(deletingItem.type)}`"
        confirm-label="永久删除"
        :confirm-danger="true"
        :confirm-loading="isProcessing"
        @confirm="handlePermanentDelete"
        @cancel="showDeleteDialog = false"
      >
        <p class="text-sm text-[var(--color-text-secondary)]">
          确定要永久删除{{ getTypeLabel(deletingItem.type) }}「{{ deletingItem.name }}」吗？此操作不可恢复。
        </p>
      </ConfirmDialog>
    </Teleport>
  </div>
</template>
