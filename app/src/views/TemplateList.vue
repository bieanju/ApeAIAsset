<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useTemplateStore } from '@/stores/template'
import { useToast } from '@/composables/useToast'
import type { PublicTemplate } from '@/types'
import EmptyState from '@/components/common/EmptyState.vue'
import SkeletonCard from '@/components/common/SkeletonCard.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Video,
  Image,
  XCircle,
} from 'lucide-vue-next'

const templateStore = useTemplateStore()
const { success, error } = useToast()

const searchQuery = ref('')
const selectedContentType = ref<string | null>(null)
const selectedCategoryId = ref<string | null>(null)

const showCreateDialog = ref(false)
const newTemplateName = ref('')
const newTemplateContent = ref('')
const newTemplateDesc = ref('')
const newTemplateCategoryId = ref('')
const newTemplateContentType = ref('video')

const showEditDialog = ref(false)
const editingTemplate = ref<PublicTemplate | null>(null)

const showDeleteDialog = ref(false)
const deletingTemplateId = ref<string | null>(null)

const isCreating = ref(false)
const isEditing = ref(false)
const isDeleting = ref(false)

onMounted(async () => {
  await templateStore.fetchCategories()
  await templateStore.fetchTemplates()
})

const isSearchActive = computed(() => searchQuery.value.length > 0)

const filteredTemplates = computed(() => {
  let result = templateStore.templates
  if (selectedContentType.value) {
    result = result.filter((t) => t.contentType === selectedContentType.value)
  }
  if (selectedCategoryId.value) {
    result = result.filter((t) => t.categoryId === selectedCategoryId.value)
  }
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.content.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q))
    )
  }
  return result
})

function openCreateDialog() {
  if (templateStore.categories.length === 0) {
    error('请先在「系统设置」中创建模板分类后再添加模板')
    return
  }
  newTemplateName.value = ''
  newTemplateContent.value = ''
  newTemplateDesc.value = ''
  newTemplateCategoryId.value = templateStore.categories[0]?.id ?? ''
  newTemplateContentType.value = 'video'
  showCreateDialog.value = true
}

async function handleCreate() {
  if (!newTemplateName.value.trim() || !newTemplateContent.value.trim()) {
    error('请填写模板名称和内容')
    return
  }
  isCreating.value = true
  try {
    await templateStore.createTemplate({
      categoryId: newTemplateCategoryId.value,
      name: newTemplateName.value.trim(),
      contentType: newTemplateContentType.value,
      content: newTemplateContent.value.trim(),
      description: newTemplateDesc.value.trim() || undefined,
    })
    showCreateDialog.value = false
    success('模板创建成功')
  } catch (e: any) {
    error(e.message || '创建失败')
  } finally {
    isCreating.value = false
  }
}

function openEditDialog(template: PublicTemplate) {
  editingTemplate.value = template
  newTemplateName.value = template.name
  newTemplateContent.value = template.content
  newTemplateDesc.value = template.description ?? ''
  newTemplateCategoryId.value = template.categoryId
  showEditDialog.value = true
}

async function handleEdit() {
  if (!editingTemplate.value) return
  isEditing.value = true
  try {
    await templateStore.updateTemplate(editingTemplate.value.id, {
      name: newTemplateName.value.trim(),
      content: newTemplateContent.value.trim(),
      description: newTemplateDesc.value.trim() || null,
      categoryId: newTemplateCategoryId.value,
    })
    showEditDialog.value = false
    success('模板已更新')
  } catch (e: any) {
    error(e.message || '更新失败')
  } finally {
    isEditing.value = false
  }
}

function confirmDelete(id: string) {
  deletingTemplateId.value = id
  showDeleteDialog.value = true
}

async function handleDelete() {
  if (!deletingTemplateId.value) return
  isDeleting.value = true
  try {
    await templateStore.deleteTemplate(deletingTemplateId.value)
    showDeleteDialog.value = false
    success('模板已删除')
  } catch (e: any) {
    error(e.message || '删除失败')
  } finally {
    isDeleting.value = false
  }
}

const contentTypeConfig: Record<string, { label: string; icon: typeof Video }> = {
  video: { label: 'AI视频', icon: Video },
  image: { label: 'AI绘图', icon: Image },
}
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="flex items-center justify-between px-6 h-14 border-b border-[var(--color-border)] shrink-0 pr-[170px]">
      <h1 class="text-lg font-semibold text-[var(--color-text-primary)]">提示词模板</h1>
      <div class="flex items-center gap-3">
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-tertiary)]" />
          <input v-model="searchQuery" type="text" placeholder="搜索模板..." class="input-base pl-9 w-56 rounded-xl" :class="{ 'pr-8': isSearchActive }" />
          <button
            v-if="isSearchActive"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
            @click="searchQuery = ''"
          >
            <XCircle class="w-4 h-4" />
          </button>
        </div>
        <select v-model="selectedContentType" class="input-base w-auto rounded-xl">
          <option :value="null">全部类型</option>
          <option value="video">AI视频</option>
          <option value="image">AI绘图</option>
        </select>
        <button class="btn-primary rounded-xl shadow-[var(--shadow-glow)] hover:shadow-[var(--shadow-glow-lg)] transition-shadow" @click="openCreateDialog">
          <Plus class="w-4 h-4 mr-1.5" />
          新建模板
        </button>
      </div>
    </div>

    <div class="flex-1 overflow-auto p-6">
      <SkeletonCard v-if="templateStore.loading" :count="6" />

      <EmptyState
        v-else-if="filteredTemplates.length === 0 && isSearchActive && !templateStore.loading"
        title="未找到匹配的模板"
        description="尝试使用其他关键词搜索，或清空搜索查看所有模板"
        action-label="清空搜索"
        @action="searchQuery = ''"
      />

      <EmptyState
        v-else-if="filteredTemplates.length === 0 && !templateStore.loading"
        title="暂无模板"
        description="创建公共提示词模板，方便在项目中快速复用"
        action-label="新建模板"
        @action="openCreateDialog"
      />

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="template in filteredTemplates"
          :key="template.id"
          class="card-base p-4"
        >
          <div class="flex items-start justify-between mb-2">
            <div class="flex items-center gap-2">
              <component
                :is="contentTypeConfig[template.contentType]?.icon ?? Video"
                class="w-4 h-4"
                :style="{ color: template.contentType === 'video' ? 'var(--color-type-video)' : 'var(--color-type-image)' }"
              />
              <h3 class="text-sm font-semibold text-[var(--color-text-primary)] truncate">
                {{ template.name }}
              </h3>
            </div>
            <div class="flex items-center gap-1">
              <button class="btn-icon h-7 w-7" @click="openEditDialog(template)">
                <Pencil class="w-3.5 h-3.5" />
              </button>
              <button class="btn-icon h-7 w-7 text-[var(--color-error)]" @click="confirmDelete(template.id)">
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p
            v-if="template.description"
            class="text-xs text-[var(--color-text-secondary)] mb-2 line-clamp-2"
          >
            {{ template.description }}
          </p>

          <pre class="text-xs text-[var(--color-text-tertiary)] font-mono line-clamp-3 whitespace-pre-wrap mb-2">{{ template.content }}</pre>

          <div class="flex items-center justify-between text-xs text-[var(--color-text-tertiary)]">
            <span>使用 {{ template.useCount }} 次</span>
            <span>{{ new Date(template.updatedAt).toLocaleDateString('zh-CN') }}</span>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showCreateDialog || showEditDialog"
        class="fixed inset-0 z-[var(--z-overlay)] bg-black/40 backdrop-blur-sm flex items-center justify-center"
        @click.self="showCreateDialog = false; showEditDialog = false"
      >
        <div class="w-[560px] bg-[var(--color-bg)] rounded-2xl shadow-2xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)]">
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">
              {{ showEditDialog ? '编辑模板' : '新建模板' }}
            </h2>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                模板名称 <span class="text-[var(--color-error)]">*</span>
              </label>
              <input v-model="newTemplateName" type="text" placeholder="输入模板名称" class="input-base" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">类型</label>
                <select v-model="newTemplateContentType" class="input-base">
                  <option value="video">AI视频</option>
                  <option value="image">AI绘图</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">分类</label>
                <select v-model="newTemplateCategoryId" class="input-base">
                  <option v-for="cat in templateStore.categories" :key="cat.id" :value="cat.id">
                    {{ cat.name }}
                  </option>
                </select>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                模板内容 <span class="text-[var(--color-error)]">*</span>
              </label>
              <textarea
                v-model="newTemplateContent"
                placeholder="输入提示词模板内容"
                class="input-base h-32 resize-none font-mono text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">描述</label>
              <input v-model="newTemplateDesc" type="text" placeholder="输入模板描述（可选）" class="input-base" />
            </div>
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)]">
            <button
              class="btn-secondary"
              @click="showCreateDialog = false; showEditDialog = false"
            >
              取消
            </button>
            <button class="btn-primary" :disabled="isCreating || isEditing" @click="showEditDialog ? handleEdit() : handleCreate()">
              {{ showEditDialog ? (isEditing ? '保存中...' : '保存') : (isCreating ? '创建中...' : '创建') }}
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        v-if="showDeleteDialog"
        title="删除模板"
        confirm-label="删除"
        :confirm-danger="true"
        :confirm-loading="isDeleting"
        @confirm="handleDelete"
        @cancel="showDeleteDialog = false"
      >
        <p class="text-sm text-[var(--color-text-secondary)]">将移至回收站，30天后自动永久删除</p>
      </ConfirmDialog>
    </Teleport>
  </div>
</template>
