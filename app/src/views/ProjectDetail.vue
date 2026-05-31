<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProjectStore } from '@/stores/project'
import { useCategoryStore } from '@/stores/category'
import { usePromptStore } from '../stores/prompt'
import { useTemplateStore } from '../stores/template'
import { useToast } from '../composables/useToast'
import { useFormValidation } from '../composables/useFormValidation'
import type { CategoryNode, PublicTemplate, Asset, PromptListItem } from '../types'
import CategoryTree from '../components/category/CategoryTree.vue'
import TemplateSelector from '../components/template/TemplateSelector.vue'
import EmptyState from '../components/common/EmptyState.vue'
import SkeletonCard from '../components/common/SkeletonCard.vue'
import ConfirmDialog from '../components/common/ConfirmDialog.vue'
import FormField from '../components/common/FormField.vue'
import AssetPreviewModal from '@/components/asset/AssetPreviewModal.vue'
import { waitForAPI, unwrapIpcResult } from '@/utils/api'
import {
  Plus,
  ArrowLeft,
  Video,
  Image,
  Music,
  FileText,
  Pencil,
  Trash2,
  Search,
  X,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const projectStore = useProjectStore()
const categoryStore = useCategoryStore()
const promptStore = usePromptStore()
const templateStore = useTemplateStore()
const { success, error } = useToast()

const projectId = computed(() => route.params.id as string)
const selectedCategory = ref<CategoryNode | null>(null)

const showCreateCategoryDialog = ref(false)
const newCategoryName = ref('')
const newCategoryType = ref('video')
const newCategoryParentId = ref<string | null>(null)

const createCategoryValidation = useFormValidation({
  name: {
    value: newCategoryName,
    rules: [
      { required: true, message: '请输入分类名称' },
      { maxLength: 50, message: '分类名称不能超过50个字符' },
    ],
  },
})

const showRenameCategoryDialog = ref(false)
const renamingCategory = ref<CategoryNode | null>(null)
const renameCategoryName = ref('')

const renameCategoryValidation = useFormValidation({
  name: {
    value: renameCategoryName,
    rules: [
      { required: true, message: '请输入分类名称' },
      { maxLength: 50, message: '分类名称不能超过50个字符' },
    ],
  },
})

const showDeleteCategoryDialog = ref(false)
const deletingCategoryId = ref<string | null>(null)

const showEditProjectDialog = ref(false)
const editProjectName = ref('')
const editProjectDesc = ref('')

const editProjectValidation = useFormValidation({
  name: {
    value: editProjectName,
    rules: [
      { required: true, message: '请输入项目名称' },
      { maxLength: 50, message: '项目名称不能超过50个字符' },
    ],
  },
  description: {
    value: editProjectDesc,
    rules: [
      { maxLength: 200, message: '项目描述不能超过200个字符' },
    ],
  },
})

const showCreatePromptDialog = ref(false)
const newPromptName = ref('')
const newPromptContent = ref('')

const createPromptValidation = useFormValidation({
  name: {
    value: newPromptName,
    rules: [
      { required: true, message: '请输入提示词名称' },
      { maxLength: 50, message: '提示词名称不能超过50个字符' },
    ],
  },
})

const showTemplateSelector = ref(false)
const selectedTemplateId = ref<string | null>(null)

const showDeletePromptDialog = ref(false)
const deletingPromptId = ref<string | null>(null)
const deletingPromptName = ref('')

const showEditPromptDialog = ref(false)
const editingPromptId = ref<string | null>(null)
const editingPromptName = ref('')

const editPromptValidation = useFormValidation({
  name: {
    value: editingPromptName,
    rules: [
      { required: true, message: '请输入提示词名称' },
      { maxLength: 50, message: '提示词名称不能超过50个字符' },
    ],
  },
})

const searchInput = ref('')
let debounceTimer: ReturnType<typeof setTimeout> | null = null

const loading = ref(true)
const isCreatingCategory = ref(false)
const isRenamingCategory = ref(false)
const isDeletingCategory = ref(false)
const isCreatingPrompt = ref(false)
const isRenamingPrompt = ref(false)
const isDeletingPrompt = ref(false)
const isEditingProject = ref(false)
const isMovingCategory = ref(false)

const autoExpandCategoryId = ref<string | null>(null)

const previewPromptAssets = ref<Asset[]>([])
const showAssetModal = ref(false)
const assetModalTitle = ref('')

async function openPromptAssets(prompt: PromptListItem) {
  const api = await waitForAPI()
  previewPromptAssets.value = unwrapIpcResult<Asset[]>(await api.asset.listByPrompt(prompt.id))
  assetModalTitle.value = prompt.name
  showAssetModal.value = true
}

const contentTypeOptions = [
  { value: 'video', label: 'AI视频', icon: Video },
  { value: 'image', label: 'AI绘图', icon: Image },
  { value: 'music', label: 'AI音乐', icon: Music },
  { value: 'novel', label: 'AI小说', icon: FileText },
]

const statsItems = computed(() => {
  const stats = projectStore.currentStats
  if (!stats) return []
  return [
    { label: '提示词', value: stats.promptCount },
    { label: '版本', value: stats.versionCount },
    { label: '资产', value: stats.assetCount },
    { label: '视频', value: stats.videoCount },
    { label: '图片', value: stats.imageCount },
    { label: '音乐', value: stats.musicCount },
    { label: '小说', value: stats.novelCount },
  ]
})

const deletingCategoryName = computed(() => {
  if (!deletingCategoryId.value) return ''
  const findName = (nodes: CategoryNode[]): string => {
    for (const node of nodes) {
      if (node.id === deletingCategoryId.value) return node.name
      if (node.children.length > 0) {
        const found = findName(node.children)
        if (found) return found
      }
    }
    return ''
  }
  return findName(categoryStore.categoryTree)
})

onMounted(async () => {
  await projectStore.fetchProjectById(projectId.value)
  await categoryStore.fetchCategoryTree(projectId.value)
  loading.value = false
})

watch(projectId, async (newId) => {
  if (newId) {
    selectedCategory.value = null
    await projectStore.fetchProjectById(newId)
    await categoryStore.fetchCategoryTree(newId)
    promptStore.prompts = []
  }
})

async function onSelectCategory(node: CategoryNode) {
  selectedCategory.value = node
  const allIds = getCategoryAndDescendantIds(node)
  await promptStore.fetchPromptsByCategory(allIds, 1)
}

function getCategoryAndDescendantIds(node: CategoryNode): string[] {
  const ids = [node.id]
  for (const child of node.children) {
    ids.push(...getCategoryAndDescendantIds(child))
  }
  return ids
}

function onPageChange(page: number) {
  if (!selectedCategory.value) return
  const allIds = getCategoryAndDescendantIds(selectedCategory.value)
  promptStore.fetchPromptsByCategory(allIds, page)
}

function openCreateCategory(parentId: string | null) {
  newCategoryName.value = ''
  newCategoryType.value = 'video'
  newCategoryParentId.value = parentId
  createCategoryValidation.resetValidation()
  showCreateCategoryDialog.value = true
}

async function handleCreateCategory() {
  if (!createCategoryValidation.validateAll()) return
  isCreatingCategory.value = true
  try {
    const newCategory = await categoryStore.createCategory({
      projectId: projectId.value,
      parentId: newCategoryParentId.value ?? undefined,
      name: newCategoryName.value.trim(),
      contentType: newCategoryType.value,
    })
    autoExpandCategoryId.value = newCategoryParentId.value
    await categoryStore.fetchCategoryTree(projectId.value)
    await projectStore.fetchProjectById(projectId.value)
    autoExpandCategoryId.value = null
    showCreateCategoryDialog.value = false

    const findNode = (nodes: CategoryNode[]): CategoryNode | null => {
      for (const node of nodes) {
        if (node.id === newCategory.id) return node
        const found = findNode(node.children)
        if (found) return found
      }
      return null
    }
    const newNode = findNode(categoryStore.categoryTree)
    if (newNode) {
      await onSelectCategory(newNode)
    }

    success('分类创建成功')
  } catch (e: any) {
    error(e.message || '创建失败')
  } finally {
    isCreatingCategory.value = false
  }
}

function openRenameCategory(node: CategoryNode) {
  renamingCategory.value = node
  renameCategoryName.value = node.name
  renameCategoryValidation.resetValidation()
  showRenameCategoryDialog.value = true
}

async function handleRenameCategory() {
  if (!renamingCategory.value || !renameCategoryValidation.validateAll()) return
  isRenamingCategory.value = true
  try {
    await categoryStore.updateCategory(renamingCategory.value.id, {
      name: renameCategoryName.value.trim(),
    })
    await categoryStore.fetchCategoryTree(projectId.value)
    await projectStore.fetchProjectById(projectId.value)
    showRenameCategoryDialog.value = false
    success('分类已重命名')
  } catch (e: any) {
    error(e.message || '重命名失败')
  } finally {
    isRenamingCategory.value = false
  }
}

function openDeleteCategory(node: CategoryNode) {
  deletingCategoryId.value = node.id
  showDeleteCategoryDialog.value = true
}

async function handleDeleteCategory() {
  if (!deletingCategoryId.value) return
  isDeletingCategory.value = true
  try {
    await categoryStore.deleteCategory(deletingCategoryId.value)
    await categoryStore.fetchCategoryTree(projectId.value)
    await projectStore.fetchProjectById(projectId.value)
    if (selectedCategory.value?.id === deletingCategoryId.value) {
      selectedCategory.value = null
      promptStore.prompts = []
    }
    showDeleteCategoryDialog.value = false
    success('分类已删除')
  } catch (e: any) {
    error(e.message || '删除失败')
  } finally {
    isDeletingCategory.value = false
  }
}

async function handleMoveCategory(id: string, newParentId: string | null, sortOrder: number) {
  isMovingCategory.value = true
  try {
    await categoryStore.moveCategory(id, newParentId, sortOrder)
    await categoryStore.fetchCategoryTree(projectId.value)
    await projectStore.fetchProjectById(projectId.value)
  } catch (e: any) {
    error(e.message || '移动失败')
  } finally {
    isMovingCategory.value = false
  }
}

async function openCreatePrompt() {
  newPromptName.value = ''
  newPromptContent.value = ''
  createPromptValidation.resetValidation()
  showCreatePromptDialog.value = true
  // 加载所有模板和分类，不限制类型
  await templateStore.fetchCategories()
  await templateStore.fetchTemplates()
}

async function openTemplateSelector() {
  // 加载所有模板和分类，不限制类型
  await templateStore.fetchCategories()
  await templateStore.fetchTemplates()
  showTemplateSelector.value = true
}

function onSelectTemplate(template: PublicTemplate) {
  newPromptContent.value = template.content
  selectedTemplateId.value = template.id
  showTemplateSelector.value = false
}

function clearPromptContent() {
  newPromptContent.value = ''
  selectedTemplateId.value = null
}

async function handleCreatePrompt() {
  if (!selectedCategory.value) {
    error('请先在左侧选择或创建一个分类')
    return
  }
  if (!createPromptValidation.validateAll()) return
  isCreatingPrompt.value = true
  try {
    await promptStore.createPrompt({
      categoryId: selectedCategory.value.id,
      name: newPromptName.value.trim(),
      initialContent: newPromptContent.value.trim() || undefined,
    })

    if (selectedTemplateId.value) {
      await templateStore.incrementUseCount(selectedTemplateId.value)
    }

    showCreatePromptDialog.value = false
    await projectStore.fetchProjectById(projectId.value)
    await categoryStore.fetchCategoryTree(projectId.value)
    const allIds = getCategoryAndDescendantIds(selectedCategory.value)
    await promptStore.fetchPromptsByCategory(allIds, 1)
    success('提示词创建成功')
  } catch (e: any) {
    error(e.message || '创建失败')
  } finally {
    isCreatingPrompt.value = false
  }
}

function openDeletePrompt(promptId: string, promptName: string) {
  deletingPromptId.value = promptId
  deletingPromptName.value = promptName
  showDeletePromptDialog.value = true
}

async function handleSearch(query: string) {
  if (!query.trim()) {
    if (selectedCategory.value) {
      const allIds = getCategoryAndDescendantIds(selectedCategory.value)
      await promptStore.fetchPromptsByCategory(allIds, 1)
    } else {
      promptStore.prompts = []
      promptStore.totalPrompts = 0
    }
    return
  }
  await promptStore.searchPrompts(query.trim(), projectId.value)
}

function onSearchInput() {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    handleSearch(searchInput.value)
  }, 300)
}

function clearSearch() {
  searchInput.value = ''
  if (debounceTimer) clearTimeout(debounceTimer)
  handleSearch('')
}

function openEditPrompt(prompt: any) {
  editingPromptId.value = prompt.id
  editingPromptName.value = prompt.name
  editPromptValidation.resetValidation()
  showEditPromptDialog.value = true
}

async function handleEditPrompt() {
  if (!editingPromptId.value || !editPromptValidation.validateAll()) return
  isRenamingPrompt.value = true
  try {
    await promptStore.updatePrompt(editingPromptId.value, { name: editingPromptName.value.trim() })
    if (selectedCategory.value) {
      const allIds = getCategoryAndDescendantIds(selectedCategory.value)
      await promptStore.fetchPromptsByCategory(allIds)
    }
    showEditPromptDialog.value = false
    success('提示词名称已修改')
  } catch (e: any) {
    error(e.message || '修改失败')
  } finally {
    isRenamingPrompt.value = false
  }
}

async function handleDeletePrompt() {
  if (!deletingPromptId.value) return
  isDeletingPrompt.value = true
  try {
    await promptStore.deletePrompt(deletingPromptId.value)
    await projectStore.fetchProjectById(projectId.value)
    await categoryStore.fetchCategoryTree(projectId.value)
    if (selectedCategory.value) {
      const allIds = getCategoryAndDescendantIds(selectedCategory.value)
      await promptStore.fetchPromptsByCategory(allIds)
    }
    showDeletePromptDialog.value = false
    success('提示词已删除')
  } catch (e: any) {
    error(e.message || '删除失败')
  } finally {
    isDeletingPrompt.value = false
  }
}

function openEditProject() {
  const project = projectStore.currentProject
  if (!project) return
  editProjectName.value = project.name
  editProjectDesc.value = project.description ?? ''
  editProjectValidation.resetValidation()
  showEditProjectDialog.value = true
}

async function handleEditProject() {
  if (!editProjectValidation.validateAll()) return
  isEditingProject.value = true
  try {
    await projectStore.updateProject(projectId.value, {
      name: editProjectName.value.trim(),
      description: editProjectDesc.value.trim() || null,
    })
    showEditProjectDialog.value = false
    success('项目已更新')
  } catch (e: any) {
    error(e.message || '更新失败')
  } finally {
    isEditingProject.value = false
  }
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
  <div class="flex flex-col h-full">
    <div class="flex items-center gap-3 px-6 h-14 border-b border-[var(--color-border)] shrink-0 pr-[170px]">
      <button class="btn-icon" @click="router.push('/projects')">
        <ArrowLeft class="w-5 h-5" />
      </button>
      <h1 class="text-lg font-semibold text-[var(--color-text-primary)] truncate">
        {{ projectStore.currentProject?.name ?? '项目详情' }}
      </h1>
      <button class="btn-icon ml-auto" @click="openEditProject">
        <Pencil class="w-4 h-4" />
      </button>
    </div>

    <SkeletonCard v-if="loading" :count="4" />
    <div v-else class="flex-1 flex overflow-hidden">
      <div class="w-64 border-r border-[var(--color-border)] overflow-auto p-2">
        <CategoryTree
          :categories="categoryStore.categoryTree"
          :selected-id="selectedCategory?.id"
          :auto-expand-id="autoExpandCategoryId"
          @select="onSelectCategory"
          @create="openCreateCategory"
          @rename="openRenameCategory"
          @delete="openDeleteCategory"
          @move="handleMoveCategory"
        />
      </div>

      <div class="flex-1 flex flex-col overflow-hidden">
        <div v-if="projectStore.currentStats" class="flex items-center gap-4 px-6 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
          <div
            v-for="item in statsItems"
            :key="item.label"
            class="text-center"
          >
            <div class="text-lg font-semibold text-[var(--color-text-primary)] tabular-nums">
              {{ item.value }}
            </div>
            <div class="text-xs text-[var(--color-text-tertiary)]">{{ item.label }}</div>
          </div>
          <div
            v-if="projectStore.currentStats.totalSize > 0"
            class="text-center"
          >
            <div class="text-lg font-semibold text-[var(--color-text-primary)] tabular-nums">
              {{ formatFileSize(projectStore.currentStats.totalSize) }}
            </div>
            <div class="text-xs text-[var(--color-text-tertiary)]">总大小</div>
          </div>
        </div>

        <!-- 搜索框 -->
        <div class="px-6 py-3 border-b border-[var(--color-border)]">
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-tertiary)]" />
            <input
              v-model="searchInput"
              type="text"
              placeholder="搜索提示词..."
              class="input-base pl-10 pr-10"
              @input="onSearchInput"
              @keydown.enter="handleSearch(searchInput)"
            />
            <button
              v-if="searchInput"
              class="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-[var(--color-surface)] rounded"
              @click="clearSearch"
            >
              <X class="w-4 h-4 text-[var(--color-text-tertiary)]" />
            </button>
          </div>
        </div>

        <div class="flex-1 overflow-auto p-6">
          <EmptyState
            v-if="!selectedCategory && !promptStore.isSearching"
            title="选择分类"
            description="在左侧选择一个分类来查看提示词"
          />

          <template v-else>
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-base font-semibold text-[var(--color-text-primary)]">
                {{ promptStore.isSearching ? `搜索结果 (${promptStore.prompts.length})` : selectedCategory?.name }}
              </h2>
              <template v-if="!promptStore.isSearching && selectedCategory">
                <button class="btn-primary" @click="openCreatePrompt">
                  <Plus class="w-4 h-4 mr-1.5" />
                  新建提示词
                </button>
              </template>
            </div>

            <EmptyState
              v-if="promptStore.prompts.length === 0 && !promptStore.loading"
              :title="promptStore.isSearching ? '未找到匹配的提示词' : '暂无提示词'"
              :description="promptStore.isSearching ? '尝试使用其他关键词搜索' : '在此分类下创建提示词'"
              :action-label="promptStore.isSearching ? undefined : '新建提示词'"
              @action="openCreatePrompt"
            />

            <div v-else class="space-y-2">
              <div
                v-for="prompt in promptStore.prompts"
                :key="prompt.id"
                class="card-base p-4 cursor-pointer group"
                @click="router.push(`/prompts/${prompt.id}`)"
              >
                <div class="flex items-center justify-between">
                  <h3 class="text-sm font-medium text-[var(--color-text-primary)]">{{ prompt.name }}</h3>
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-[var(--color-text-tertiary)]">
                      {{ new Date(prompt.updatedAt).toLocaleDateString('zh-CN') }}
                    </span>
                    <button
                      class="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--color-surface)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-opacity"
                      @click.stop="openEditPrompt(prompt)"
                    >
                      <Pencil class="w-4 h-4" />
                    </button>
                    <button
                      class="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--color-error-light)] text-[var(--color-text-tertiary)] hover:text-[var(--color-error)] transition-opacity"
                      @click.stop="openDeletePrompt(prompt.id, prompt.name)"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div class="flex items-center gap-3 mt-1.5 text-xs text-[var(--color-text-tertiary)]">
                  <span class="flex items-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-[var(--color-text-tertiary)]" />
                    {{ prompt.categoryName }}
                  </span>
                  <span class="text-[var(--color-border)]">|</span>
                  <span>版本: {{ prompt.versionCount }}</span>
                  <span class="text-[var(--color-border)]">|</span>
                  <span
                    class="flex items-center gap-1 cursor-pointer hover:text-[var(--color-primary)] transition-colors"
                    @click.stop="openPromptAssets(prompt)"
                  >
                    <component :is="Image" class="w-3.5 h-3.5" />
                    {{ prompt.assetCount }}
                  </span>
                </div>
              </div>
            </div>

            <div
              v-if="promptStore.totalPages > 1 && promptStore.prompts.length > 0 && !promptStore.isSearching"
              class="flex items-center justify-center gap-2 pt-4 pb-2"
            >
              <button
                class="px-3 py-1.5 text-xs rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-raised)] hover:text-[var(--color-text-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                :disabled="promptStore.currentPage <= 1"
                @click="onPageChange(promptStore.currentPage - 1)"
              >
                上一页
              </button>
              <template v-for="p in promptStore.totalPages" :key="p">
                <button
                  v-if="p === 1 || p === promptStore.totalPages || Math.abs(p - promptStore.currentPage) <= 1"
                  class="min-w-[32px] h-8 text-xs rounded-md border transition-colors"
                  :class="p === promptStore.currentPage
                    ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] font-medium'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-raised)] hover:text-[var(--color-text-primary)]'"
                  @click="onPageChange(p)"
                >
                  {{ p }}
                </button>
                <span
                  v-else-if="p === promptStore.currentPage - 2 || p === promptStore.currentPage + 2"
                  class="text-[var(--color-text-tertiary)] px-1"
                >...</span>
              </template>
              <button
                class="px-3 py-1.5 text-xs rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-raised)] hover:text-[var(--color-text-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                :disabled="promptStore.currentPage >= promptStore.totalPages"
                @click="onPageChange(promptStore.currentPage + 1)"
              >
                下一页
              </button>
            </div>
          </template>
        </div>
      </div>
    </div>

    <AssetPreviewModal
      :assets="previewPromptAssets"
      :prompt-name="assetModalTitle"
      :show="showAssetModal"
      @close="showAssetModal = false"
    />

    <Teleport to="body">
      <div
        v-if="showCreateCategoryDialog"
        class="fixed inset-0 z-[var(--z-overlay)] bg-black/50 flex items-center justify-center"
        @click.self="showCreateCategoryDialog = false"
        @keydown.escape="showCreateCategoryDialog = false"
      >
        <div class="w-[400px] bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)]">
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">新建分类</h2>
          </div>
          <div class="p-6 space-y-4">
            <FormField
              v-model="newCategoryName"
              label="分类名称"
              :required="true"
              :errors="createCategoryValidation.fieldStates.name.errors.value"
              :max-length="50"
              placeholder="输入分类名称"
              @input="createCategoryValidation.onFieldInput('name')"
              @blur="createCategoryValidation.onFieldBlur('name')"
            />
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                内容类型
              </label>
              <div class="grid grid-cols-2 gap-2">
                <button
                  v-for="opt in contentTypeOptions"
                  :key="opt.value"
                  class="flex items-center gap-2 px-3 py-2 rounded-md border text-sm transition-colors"
                  :class="
                    newCategoryType === opt.value
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                      : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-text-tertiary)]'
                  "
                  @click="newCategoryType = opt.value"
                >
                  <component :is="opt.icon" class="w-4 h-4" />
                  {{ opt.label }}
                </button>
              </div>
            </div>
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)]">
            <button class="btn-secondary" @click="showCreateCategoryDialog = false">取消</button>
            <button class="btn-primary" :disabled="isCreatingCategory" @click="handleCreateCategory">{{ isCreatingCategory ? '创建中...' : '创建' }}</button>
          </div>
        </div>
      </div>

      <div
        v-if="showRenameCategoryDialog"
        class="fixed inset-0 z-[var(--z-overlay)] bg-black/50 flex items-center justify-center"
        @click.self="showRenameCategoryDialog = false"
        @keydown.escape="showRenameCategoryDialog = false"
      >
        <div class="w-[400px] bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)]">
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">重命名分类</h2>
          </div>
          <div class="p-6">
            <FormField
              v-model="renameCategoryName"
              label="分类名称"
              :required="true"
              :errors="renameCategoryValidation.fieldStates.name.errors.value"
              :max-length="50"
              placeholder="输入分类名称"
              @input="renameCategoryValidation.onFieldInput('name')"
              @blur="renameCategoryValidation.onFieldBlur('name')"
            />
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)]">
            <button class="btn-secondary" @click="showRenameCategoryDialog = false">取消</button>
            <button class="btn-primary" :disabled="isRenamingCategory" @click="handleRenameCategory">{{ isRenamingCategory ? '处理中...' : '确认' }}</button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        v-if="showDeleteCategoryDialog"
        :title="`删除分类: ${deletingCategoryName}`"
        confirm-label="删除"
        :confirm-danger="true"
        :confirm-loading="isDeletingCategory"
        @confirm="handleDeleteCategory"
        @cancel="showDeleteCategoryDialog = false"
      >
        <p class="text-sm text-[var(--color-text-secondary)]">
          确定要删除分类「{{ deletingCategoryName }}」吗？此操作将删除分类下的所有提示词、版本和资产，将移至回收站，30天后自动永久删除。
        </p>
      </ConfirmDialog>

      <div
        v-if="showCreatePromptDialog"
        class="fixed inset-0 z-[var(--z-overlay)] bg-black/50 flex items-center justify-center"
        @click.self="showCreatePromptDialog = false"
        @keydown.escape="showCreatePromptDialog = false"
      >
        <div class="w-[500px] bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)]">
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">新建提示词</h2>
          </div>
          <div class="p-6 space-y-4">
            <FormField
              v-model="newPromptName"
              label="提示词名称"
              :required="true"
              :errors="createPromptValidation.fieldStates.name.errors.value"
              :max-length="50"
              placeholder="输入提示词名称"
              @input="createPromptValidation.onFieldInput('name')"
              @blur="createPromptValidation.onFieldBlur('name')"
            />
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                初始内容
              </label>
              <div class="flex items-center gap-2 mb-2">
                <button class="btn-secondary text-xs h-7 px-2.5" @click="openTemplateSelector">
                  <Plus class="w-3.5 h-3.5 mr-1" />
                  从模板选择
                </button>
                <button v-if="newPromptContent" class="btn-secondary text-xs h-7 px-2.5" @click="clearPromptContent">
                  清空内容
                </button>
              </div>
              <textarea
                v-model="newPromptContent"
                placeholder="输入提示词内容（可选，创建后可添加版本）"
                class="input-base h-32 resize-none font-mono text-sm"
              />
            </div>
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)]">
            <button class="btn-secondary" @click="showCreatePromptDialog = false">取消</button>
            <button class="btn-primary" :disabled="isCreatingPrompt" @click="handleCreatePrompt">{{ isCreatingPrompt ? '创建中...' : '创建' }}</button>
          </div>
        </div>
      </div>

      <TemplateSelector
        v-if="showTemplateSelector"
        :templates="templateStore.templates"
        :categories="templateStore.categories"
        :content-type="selectedCategory?.contentType"
        @select="onSelectTemplate"
        @close="showTemplateSelector = false"
      />

      <div
        v-if="showEditProjectDialog"
        class="fixed inset-0 z-[var(--z-overlay)] bg-black/50 flex items-center justify-center"
        @click.self="showEditProjectDialog = false"
        @keydown.escape="showEditProjectDialog = false"
      >
        <div class="w-[440px] bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)]">
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">编辑项目</h2>
          </div>
          <div class="p-6 space-y-4">
            <FormField
              v-model="editProjectName"
              label="项目名称"
              :required="true"
              :errors="editProjectValidation.fieldStates.name.errors.value"
              :max-length="50"
              placeholder="输入项目名称"
              :autofocus="true"
              @input="editProjectValidation.onFieldInput('name')"
              @blur="editProjectValidation.onFieldBlur('name')"
            />
            <FormField
              v-model="editProjectDesc"
              type="textarea"
              label="项目描述"
              :errors="editProjectValidation.fieldStates.description.errors.value"
              :max-length="200"
              placeholder="输入项目描述（可选）"
              :rows="3"
              @input="editProjectValidation.onFieldInput('description')"
              @blur="editProjectValidation.onFieldBlur('description')"
            />
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)]">
            <button class="btn-secondary" @click="showEditProjectDialog = false">取消</button>
            <button class="btn-primary" :disabled="isEditingProject" @click="handleEditProject">{{ isEditingProject ? '保存中...' : '保存' }}</button>
          </div>
        </div>
      </div>

      <div
        v-if="showEditPromptDialog"
        class="fixed inset-0 z-[var(--z-overlay)] bg-black/50 flex items-center justify-center"
        @click.self="showEditPromptDialog = false"
        @keydown.escape="showEditPromptDialog = false"
      >
        <div class="w-[400px] bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)]">
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">重命名提示词</h2>
          </div>
          <div class="p-6">
            <FormField
              v-model="editingPromptName"
              label="提示词名称"
              :required="true"
              :errors="editPromptValidation.fieldStates.name.errors.value"
              :max-length="50"
              placeholder="输入新的提示词名称"
              :autofocus="true"
              @input="editPromptValidation.onFieldInput('name')"
              @blur="editPromptValidation.onFieldBlur('name')"
            />
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)]">
            <button class="btn-secondary" @click="showEditPromptDialog = false">取消</button>
            <button class="btn-primary" :disabled="isRenamingPrompt" @click="handleEditPrompt">{{ isRenamingPrompt ? '处理中...' : '确认' }}</button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        v-if="showDeletePromptDialog"
        :title="`删除提示词: ${deletingPromptName}`"
        confirm-label="删除"
        :confirm-danger="true"
        :confirm-loading="isDeletingPrompt"
        @confirm="handleDeletePrompt"
        @cancel="showDeletePromptDialog = false"
      >
        <p class="text-sm text-[var(--color-text-secondary)]">
          确定要删除提示词「{{ deletingPromptName }}」吗？此操作将同时删除该提示词下的所有版本和关联资产，将移至回收站，30天后自动永久删除。
        </p>
      </ConfirmDialog>

    </Teleport>
  </div>
</template>
