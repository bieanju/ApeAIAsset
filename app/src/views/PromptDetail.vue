<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { marked } from 'marked'
import { useRoute, useRouter } from 'vue-router'
import { usePromptStore } from '@/stores/prompt'
import { useVersionStore } from '@/stores/version'
import { useAssetStore } from '@/stores/asset'
import { useTemplateStore } from '@/stores/template'
import { useToast } from '@/composables/useToast'
import { useFormValidation } from '@/composables/useFormValidation'
import { useBreakpoint } from '@/composables/useBreakpoint'
import type { Version, Asset, PublicTemplate } from '@/types'
import VersionTimeline from '@/components/prompt/VersionTimeline.vue'
import VersionDiff from '@/components/prompt/VersionDiff.vue'
import TemplateSelector from '@/components/template/TemplateSelector.vue'
import AssetGrid from '@/components/asset/AssetGrid.vue'
import VideoPlayer from '@/components/asset/VideoPlayer.vue'
import ImageViewer from '@/components/asset/ImageViewer.vue'
import AudioPlayer from '@/components/asset/AudioPlayer.vue'
import TextViewer from '@/components/asset/TextViewer.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import SkeletonCard from '@/components/common/SkeletonCard.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import FormField from '@/components/common/FormField.vue'
import { waitForAPI, unwrapIpcResult } from '@/utils/api'
import AssetPreviewModal from '@/components/asset/AssetPreviewModal.vue'
import {
  ArrowLeft,
  Copy,
  Plus,
  Trash2,
  GitCompare,
  Pencil,
  Play,
  Image,
  Music,
  FileText,
  Sparkles,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-vue-next'
import PromptOptimizer from '@/components/ai/PromptOptimizer.vue'
import ImageGenerate from '@/components/ai/ImageGenerate.vue'
import { useAIStore } from '@/stores/ai'

const route = useRoute()
const router = useRouter()
const promptStore = usePromptStore()
const versionStore = useVersionStore()
const assetStore = useAssetStore()
const templateStore = useTemplateStore()
const { success, error } = useToast()

const promptId = computed(() => route.params.id as string)
const selectedVersion = ref<Version | null>(null)

const showCreateVersionDialog = ref(false)
const newVersionContent = ref('')
const newVersionNote = ref('')

const createVersionValidation = useFormValidation({
  content: {
    value: newVersionContent,
    rules: [
      { required: true, message: '请输入版本内容' },
      { maxLength: 5000, message: '版本内容不能超过5000个字符' },
    ],
  },
  note: {
    value: newVersionNote,
    rules: [
      { maxLength: 200, message: '版本备注不能超过200个字符' },
    ],
  },
})

const showDeleteVersionDialog = ref(false)
const deletingVersionId = ref<string | null>(null)

const showEditPromptDialog = ref(false)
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

const showCompareMode = ref(false)
const compareOldId = ref<string | null>(null)
const compareNewId = ref<string | null>(null)
const compareResult = ref<{ oldVersion: Version; newVersion: Version } | null>(null)

const showAssetPreview = ref(false)
const allVersionAssets = ref<Asset[]>([])

const aiStore = useAIStore()
const showAIOptimizer = ref(false)
const aiOptimizerRef = ref<InstanceType<typeof PromptOptimizer> | null>(null)

const { isSm, isMd, isXl } = useBreakpoint()
const showAiDrawer = ref(false)
const versionHistoryCollapsed = ref(false)

const aiPanelInline = computed(() => isXl.value)

watch([isSm, isMd], (sm, md) => {
  if (sm || md) {
    versionHistoryCollapsed.value = true
  }
}, { immediate: true })

const showImageGenerateDialog = ref(false)
const generatingImagePath = ref('')

const isContentExpanded = ref(false)

const loading = ref(true)
const isCreatingVersion = ref(false)
const isDeletingVersion = ref(false)
const isRenamingPrompt = ref(false)

function renderMarkdown(content: string): string {
  return marked.parse(content) as string
}

async function loadAllVersionAssets() {
  const api = await waitForAPI()
  allVersionAssets.value = unwrapIpcResult<Asset[]>(await api.asset.listByPrompt(promptId.value))
}

const assetPreviewIcon = computed(() => {
  if (assetStore.assets.length === 0) return FileText
  const type = assetStore.assets[0].contentType
  if (type === 'video') return Play
  if (type === 'image') return Image
  if (type === 'music') return Music
  return FileText
})

const previewAsset = ref<Asset | null>(null)
const previewAssetUrl = ref('')
const novelContent = ref('')
const isAddingAssets = ref(false)

const showTemplateSelector = ref(false)
const selectedTemplateId = ref<string | null>(null)

async function onPreviewAsset(asset: Asset) {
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

onMounted(async () => {
  await aiStore.fetchProviders()
  await promptStore.fetchPromptById(promptId.value)
  if (promptStore.currentPrompt?.categoryId) {
  }
  await versionStore.fetchVersions(promptId.value)
  if (versionStore.versions.length > 0) {
    selectedVersion.value = versionStore.versions[0]
    await assetStore.fetchAssetsByVersion(selectedVersion.value.id)
  }
  await loadAllVersionAssets()
  loading.value = false
})

watch(promptId, async (newId) => {
  if (newId) {
    selectedVersion.value = null
    await promptStore.fetchPromptById(newId)
    await versionStore.fetchVersions(newId)
    if (versionStore.versions.length > 0) {
      selectedVersion.value = versionStore.versions[0]
      await assetStore.fetchAssetsByVersion(selectedVersion.value.id)
    }
    await loadAllVersionAssets()
  }
})

async function onSelectVersion(version: Version) {
  selectedVersion.value = version
  await assetStore.fetchAssetsByVersion(version.id)
}

async function getCurrentPromptContentType() {
  // 简化处理：不再强制按类型过滤，让用户看到所有模板
  // 这样用户体验更好，选择范围更大
  return undefined
}

async function openCreateVersion() {
  if (selectedVersion.value) {
    newVersionContent.value = selectedVersion.value.content
  } else {
    newVersionContent.value = ''
  }
  newVersionNote.value = ''
  createVersionValidation.resetValidation()
  showCreateVersionDialog.value = true
  const contentType = await getCurrentPromptContentType()
  if (contentType) {
    await templateStore.fetchCategories(contentType)
    await templateStore.fetchTemplates(undefined, contentType)
  }
}

async function openTemplateSelector() {
  const contentType = await getCurrentPromptContentType()
  if (contentType) {
    await templateStore.fetchCategories(contentType)
    await templateStore.fetchTemplates(undefined, contentType)
  }
  showTemplateSelector.value = true
}

function onSelectTemplate(template: PublicTemplate) {
  newVersionContent.value = template.content
  selectedTemplateId.value = template.id
  showTemplateSelector.value = false
}

function clearVersionContent() {
  newVersionContent.value = ''
  selectedTemplateId.value = null
}

async function handleCreateVersion() {
  if (!createVersionValidation.validateAll()) return
  isCreatingVersion.value = true
  try {
    const version = await versionStore.createVersion({
      promptId: promptId.value,
      content: newVersionContent.value.trim(),
      note: newVersionNote.value.trim() || undefined,
    })

    if (selectedTemplateId.value) {
      await templateStore.incrementUseCount(selectedTemplateId.value)
    }

    showCreateVersionDialog.value = false
    selectedVersion.value = version
    await assetStore.fetchAssetsByVersion(version.id)
    success('版本创建成功')
  } catch (e: any) {
    error(e.message || '创建失败')
  } finally {
    isCreatingVersion.value = false
  }
}

function confirmDeleteVersion(id: string) {
  deletingVersionId.value = id
  showDeleteVersionDialog.value = true
}

async function handleDeleteVersion() {
  if (!deletingVersionId.value) return
  isDeletingVersion.value = true
  try {
    await versionStore.deleteVersion(deletingVersionId.value)
    if (selectedVersion.value?.id === deletingVersionId.value) {
      selectedVersion.value = versionStore.versions[0] ?? null
      if (selectedVersion.value) {
        await assetStore.fetchAssetsByVersion(selectedVersion.value.id)
      }
    }
    showDeleteVersionDialog.value = false
    success('版本已删除')
  } catch (e: any) {
    error(e.message || '删除失败')
  } finally {
    isDeletingVersion.value = false
  }
}

async function copyContent() {
  if (!selectedVersion.value) return
  await navigator.clipboard.writeText(selectedVersion.value.content)
  success('内容已复制')
}

async function handleCompare() {
  if (!compareOldId.value || !compareNewId.value) {
    error('请选择两个版本进行对比')
    return
  }
  try {
    compareResult.value = await versionStore.compareVersions(compareOldId.value, compareNewId.value)
  } catch (e: any) {
    error(e.message || '对比失败')
  }
}

async function onDeleteAsset(asset: Asset) {
  try {
    await assetStore.deleteAsset(asset.id)
    success('资产已删除')
  } catch (e: any) {
    error(e.message || '删除失败')
  }
}

async function onCopyImage(asset: Asset) {
  try {
    await assetStore.copyImageToClipboard(asset.id)
    success('图片已复制到剪贴板')
  } catch (e: any) {
    error(e.message || '复制失败')
  }
}

async function onOpenInExplorer(asset: Asset) {
  try {
    await assetStore.openInExplorer(asset.filePath)
  } catch (e: any) {
    error(e.message || '打开失败')
  }
}

async function openAddAssetDialog() {
  if (!selectedVersion.value) {
    error('请先选择一个版本')
    return
  }

  try {
    const result = unwrapIpcResult<{ canceled: boolean; files: { name: string; filePath: string; fileSize: number; fileType: string; contentType: string }[] }>(await window.api.dialog.openAssetFiles())
    if (result.canceled || !result.files.length) return

    isAddingAssets.value = true
    try {
      await assetStore.addAssetsBatch(selectedVersion.value.id, result.files)
      success(`成功添加 ${result.files.length} 个资产`)
    } finally {
      isAddingAssets.value = false
    }
  } catch (e: any) {
    isAddingAssets.value = false
    error(e.message || '添加资产失败')
  }
}

function openEditPrompt() {
  editingPromptName.value = promptStore.currentPrompt?.name ?? ''
  editPromptValidation.resetValidation()
  showEditPromptDialog.value = true
}

async function handleEditPrompt() {
  if (!promptStore.currentPrompt || !editPromptValidation.validateAll()) return
  isRenamingPrompt.value = true
  try {
    await promptStore.updatePrompt(promptStore.currentPrompt.id, { name: editingPromptName.value.trim() })
    await promptStore.fetchPromptById(promptStore.currentPrompt.id)
    showEditPromptDialog.value = false
    success('提示词名称已修改')
  } catch (e: any) {
    error(e.message || '修改失败')
  } finally {
    isRenamingPrompt.value = false
  }
}

async function handleAIApply(content: string) {
  if (!selectedVersion.value) {
    error('请先选择一个版本')
    return
  }
  try {
    const api = await waitForAPI()
    await api.version.updateContent(selectedVersion.value.id, content)
    selectedVersion.value = { ...selectedVersion.value, content }
    success('提示词已保存')
  } catch (e: any) {
    error(e.message || '保存失败')
  }
}

async function handleAICreateVersion(content: string) {
  try {
    const version = await versionStore.createVersion({
      promptId: promptId.value,
      content: content,
      note: 'AI生成版本',
    })
    showAIOptimizer.value = false
    selectedVersion.value = version
    await assetStore.fetchAssetsByVersion(version.id)
    success('AI版本创建成功')
  } catch (e: any) {
    error(e.message || '创建失败')
  }
}

async function handleAssetSaved() {
  if (selectedVersion.value) {
    await assetStore.fetchAssetsByVersion(selectedVersion.value.id)
  }
}

function openImageGenerate() {
  generatingImagePath.value = ''
  showImageGenerateDialog.value = true
}

async function onImageGenerated(imagePath: string) {
  generatingImagePath.value = imagePath
  showImageGenerateDialog.value = false

  if (!selectedVersion.value) {
    error('请先选择或创建一个版本')
    return
  }

  try {
    const fileName = `ai-generated-${Date.now()}.png`
    await assetStore.addAsset({
      versionId: selectedVersion.value.id,
      name: fileName,
      filePath: imagePath,
      fileSize: 0,
      fileType: 'image',
      contentType: 'image',
    })

    success('AI生图已保存为资产')
    await assetStore.fetchAssetsByVersion(selectedVersion.value.id)
    await loadAllVersionAssets()
  } catch (e: any) {
    error(e.message || '保存失败')
  }
}

function onImageGenerateCancel() {
  showImageGenerateDialog.value = false
}

function handleAddToAI() {
  if (!selectedVersion.value) {
    error('请先选择一个版本')
    return
  }
  if (!aiPanelInline.value) {
    showAiDrawer.value = true
    setTimeout(() => {
      aiOptimizerRef.value?.addToInput(selectedVersion.value!.content)
    }, 100)
    return
  }
  if (!showAIOptimizer.value) {
    showAIOptimizer.value = true
    setTimeout(() => {
      aiOptimizerRef.value?.addToInput(selectedVersion.value!.content)
    }, 100)
    return
  }
  aiOptimizerRef.value?.addToInput(selectedVersion.value.content)
}
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="flex items-center gap-3 px-6 h-14 border-b border-[var(--color-border)] shrink-0 pr-[100px]">
      <button class="btn-icon" @click="router.back()">
        <ArrowLeft class="w-5 h-5" />
      </button>
      <h1 class="text-lg font-semibold text-[var(--color-text-primary)] truncate">
        {{ promptStore.currentPrompt?.name ?? '提示词详情' }}
      </h1>
      <button class="btn-icon ml-auto" @click="openEditPrompt">
        <Pencil class="w-4 h-4" />
      </button>
    </div>

    <SkeletonCard v-if="loading" :count="4" />
    <div v-else class="flex-1 flex overflow-hidden">
      <div
        class="border-r border-[var(--color-border)] overflow-auto transition-all duration-300"
        :class="versionHistoryCollapsed ? 'w-12 p-2' : 'w-72 p-3'"
      >
        <div class="flex items-center justify-between mb-3" :class="versionHistoryCollapsed && 'flex-col gap-2'">
          <button
            class="btn-icon h-6 w-6 text-[var(--color-text-tertiary)] shrink-0"
            :title="versionHistoryCollapsed ? '展开版本历史' : '收起版本历史'"
            @click="versionHistoryCollapsed = !versionHistoryCollapsed"
          >
            <component :is="versionHistoryCollapsed ? PanelLeftOpen : PanelLeftClose" class="w-4 h-4" />
          </button>
          <template v-if="!versionHistoryCollapsed">
            <span class="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider">
              版本历史
            </span>
            <button class="btn-primary text-xs h-7 px-2.5" @click="openCreateVersion">
              <Plus class="w-3.5 h-3.5 mr-1" />
              新版本
            </button>
          </template>
        </div>

        <VersionTimeline
          v-if="!versionHistoryCollapsed"
          :versions="versionStore.versions"
          :selected-id="selectedVersion?.id"
          @select="onSelectVersion"
        />
        <div v-else class="flex flex-col items-center gap-1">
          <button
            v-for="version in versionStore.versions"
            :key="version.id"
            class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors"
            :class="
              selectedVersion?.id === version.id
                ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                : 'text-[var(--color-text-tertiary)] hover:bg-[var(--color-surface-raised)]'
            "
            :title="`v${version.versionNumber}`"
            @click="onSelectVersion(version)"
          >
            {{ version.versionNumber }}
          </button>
        </div>
      </div>

      <div class="flex-1 flex overflow-hidden">
        <div class="flex-1 flex flex-col overflow-hidden">
          <template v-if="selectedVersion">
          <div class="flex items-center justify-between px-6 py-3 border-b border-[var(--color-border)] shrink-0">
            <div class="flex items-center gap-3">
              <span class="text-base font-semibold text-[var(--color-text-primary)]">
                v{{ selectedVersion.versionNumber }}
              </span>
              <span class="text-xs text-[var(--color-text-tertiary)]">
                {{ new Date(selectedVersion.createdAt).toLocaleString('zh-CN') }}
              </span>
            </div>
            <div class="flex items-center gap-2">
              <button
                class="btn-secondary text-xs h-7 px-2.5"
                :class="{ 'border-[var(--color-primary)] text-[var(--color-primary)]': aiPanelInline ? showAIOptimizer : showAiDrawer }"
                :disabled="!aiStore.hasEnabledProvider"
                :title="!aiStore.hasEnabledProvider ? '请先在设置中配置AI服务' : 'AI助手'"
                @click="aiPanelInline ? showAIOptimizer = !showAIOptimizer : showAiDrawer = !showAiDrawer"
              >
                <Sparkles class="w-3.5 h-3.5 mr-1" />
                AI
              </button>
              <button
                class="btn-secondary text-xs h-7 px-2.5"
                :disabled="!aiStore.hasEnabledProvider"
                :title="!aiStore.hasEnabledProvider ? '请先在设置中配置AI服务' : 'AI生图'"
                @click="openImageGenerate"
              >
                <Image class="w-3.5 h-3.5 mr-1" />
                AI生图
              </button>
              <button class="btn-secondary text-xs h-7 px-2.5" @click="showAssetPreview = true">
                <component :is="assetPreviewIcon" class="w-3.5 h-3.5 mr-1" />
                资产 ({{ allVersionAssets.length }})
              </button>
              <button class="btn-secondary text-xs h-7 px-2.5" @click="copyContent">
                <Copy class="w-3.5 h-3.5 mr-1" />
                复制
              </button>
              <button
                class="btn-secondary text-xs h-7 px-2.5"
                @click="showCompareMode = !showCompareMode"
              >
                <GitCompare class="w-3.5 h-3.5 mr-1" />
                对比
              </button>
              <button
                class="btn-icon h-7 w-7 text-[var(--color-error)]"
                @click="confirmDeleteVersion(selectedVersion.id)"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div v-if="showCompareMode" class="px-6 py-3 border-b border-[var(--color-border)] shrink-0">
            <div class="flex items-center gap-3">
              <select v-model="compareOldId" class="input-base w-auto text-xs">
                <option :value="null" disabled>旧版本</option>
                <option
                  v-for="v in versionStore.versions"
                  :key="v.id"
                  :value="v.id"
                >
                  v{{ v.versionNumber }}
                </option>
              </select>
              <span class="text-[var(--color-text-tertiary)]">→</span>
              <select v-model="compareNewId" class="input-base w-auto text-xs">
                <option :value="null" disabled>新版本</option>
                <option
                  v-for="v in versionStore.versions"
                  :key="v.id"
                  :value="v.id"
                >
                  v{{ v.versionNumber }}
                </option>
              </select>
              <button class="btn-primary text-xs h-7 px-2.5" @click="handleCompare">对比</button>
            </div>
            <VersionDiff
              v-if="compareResult"
              :old-content="compareResult.oldVersion.content"
              :new-content="compareResult.newVersion.content"
              :old-label="`v${compareResult.oldVersion.versionNumber}`"
              :new-label="`v${compareResult.newVersion.versionNumber}`"
              class="mt-3"
            />
          </div>

          <div class="flex-1 overflow-auto">
            <div class="p-6">
              <div class="mb-6">
                <div class="flex items-center justify-between mb-2">
                  <h3 class="text-sm font-medium text-[var(--color-text-secondary)]">提示词内容</h3>
                  <div class="flex items-center gap-2">
                    <button
                      v-if="selectedVersion.content.length > 300 && !isContentExpanded"
                      class="text-xs text-[var(--color-primary)] hover:underline"
                      @click="isContentExpanded = true"
                    >
                      展开全文
                    </button>
                    <button
                      v-if="selectedVersion.content.length > 300 && isContentExpanded"
                      class="text-xs text-[var(--color-primary)] hover:underline"
                      @click="isContentExpanded = false"
                    >
                      收起
                    </button>
                    <button
                      v-if="aiPanelInline ? showAIOptimizer : showAiDrawer"
                      class="btn-secondary text-xs h-6 px-2"
                      @click="handleAddToAI"
                    >
                      <MessageSquare class="w-3 h-3 mr-1" />
                      添加到AI助手
                    </button>
                  </div>
                </div>
                <div class="relative">
                  <div
                    v-html="renderMarkdown(selectedVersion.content)"
                    class="prompt-content-pre markdown-body bg-[var(--color-surface)] rounded-lg p-4 border border-[var(--color-border)] text-sm text-[var(--color-text-primary)] leading-relaxed"
                    :class="{ 'max-h-[200px] overflow-hidden': !isContentExpanded && selectedVersion.content.length > 300 }"
                  >
                  </div>
                  <div
                    v-if="!isContentExpanded && selectedVersion.content.length > 300"
                    class="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[var(--color-surface)] to-transparent rounded-b-lg pointer-events-none"
                  >
                  </div>
                </div>
              </div>

              <div v-if="selectedVersion.note" class="mb-6">
                <h3 class="text-sm font-medium text-[var(--color-text-secondary)] mb-2">备注</h3>
                <p class="text-sm text-[var(--color-text-primary)]">{{ selectedVersion.note }}</p>
              </div>

              <div>
                <div class="flex items-center justify-between mb-3">
                  <h3 class="text-sm font-medium text-[var(--color-text-secondary)]">
                    资产 ({{ assetStore.assets.length }})
                  </h3>
                  <button
                    class="btn-primary text-xs h-7 px-2.5"
                    :disabled="isAddingAssets || assetStore.loading"
                    @click="openAddAssetDialog"
                  >
                    <Plus class="w-3.5 h-3.5 mr-1" />
                    {{ isAddingAssets ? '添加中...' : '添加资产' }}
                  </button>
                </div>

                <EmptyState
                  v-if="assetStore.assets.length === 0"
                  title="暂无资产"
                  description="此版本下还没有关联的资产文件"
                />

                <AssetGrid
                  v-else
                  :assets="assetStore.assets"
                  @preview="onPreviewAsset"
                  @delete="onDeleteAsset"
                  @copy-image="onCopyImage"
                  @open-in-explorer="onOpenInExplorer"
                />
              </div>
            </div>
          </div>
        </template>

        <EmptyState
          v-else
          title="暂无版本"
          description="创建第一个版本来开始记录提示词"
          action-label="创建版本"
          @action="openCreateVersion"
        />
        </div>

        <PromptOptimizer
          v-if="aiPanelInline && showAIOptimizer && selectedVersion"
          ref="aiOptimizerRef"
          :content="selectedVersion.content"
          :content-type="assetStore.assets[0]?.contentType"
          :prompt-id="promptId"
          @apply="handleAIApply"
          @create-version="handleAICreateVersion"
          @asset-saved="handleAssetSaved"
          @close="showAIOptimizer = false"
        />
      </div>
    </div>

    <button
      v-if="!aiPanelInline && !showAiDrawer"
      class="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[var(--color-primary)] text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 z-50 flex items-center justify-center"
      :disabled="!aiStore.hasEnabledProvider"
      :title="!aiStore.hasEnabledProvider ? '请先在设置中配置AI服务' : '打开AI助手'"
      @click="showAiDrawer = true"
    >
      <Sparkles class="w-6 h-6" />
    </button>

    <Teleport to="body">
      <Transition name="ai-drawer">
        <div
          v-if="!aiPanelInline && showAiDrawer && selectedVersion"
          class="fixed inset-0 z-[var(--z-overlay)] flex justify-end"
        >
          <div class="absolute inset-0 bg-black/40" @click="showAiDrawer = false" />
          <PromptOptimizer
            ref="aiOptimizerRef"
            :floating="true"
            :content="selectedVersion.content"
            :content-type="assetStore.assets[0]?.contentType"
            :prompt-id="promptId"
            class="relative z-10 h-full"
            @apply="handleAIApply"
            @create-version="handleAICreateVersion"
            @asset-saved="handleAssetSaved"
            @close="showAiDrawer = false"
          />
        </div>
      </Transition>
    </Teleport>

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

    <AssetPreviewModal
      :assets="allVersionAssets"
      :prompt-name="promptStore.currentPrompt?.name ?? ''"
      :show="showAssetPreview"
      @close="showAssetPreview = false"
    />

    <Teleport to="body">
      <div
        v-if="showCreateVersionDialog"
        class="fixed inset-0 z-[var(--z-overlay)] bg-black/50 flex items-center justify-center"
        @click.self="showCreateVersionDialog = false"
        @keydown.escape="showCreateVersionDialog = false"
      >
        <div class="w-[600px] bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)]">
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">创建新版本</h2>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <div class="flex items-center gap-2 mb-2">
                <button class="btn-secondary text-xs h-7 px-2.5" @click="openTemplateSelector">
                  <Plus class="w-3.5 h-3.5 mr-1" />
                  从模板选择
                </button>
                <button v-if="newVersionContent" class="btn-secondary text-xs h-7 px-2.5" @click="clearVersionContent">
                  清空内容
                </button>
              </div>
              <FormField
                v-model="newVersionContent"
                type="textarea"
                label="版本内容"
                :required="true"
                :errors="createVersionValidation.fieldStates.content.errors.value"
                :max-length="5000"
                placeholder="输入提示词内容"
                :rows="8"
                :mono="true"
                @input="createVersionValidation.onFieldInput('content')"
                @blur="createVersionValidation.onFieldBlur('content')"
              />
            </div>
            <FormField
              v-model="newVersionNote"
              label="版本备注"
              :errors="createVersionValidation.fieldStates.note.errors.value"
              :max-length="200"
              placeholder="输入版本备注（可选）"
              @input="createVersionValidation.onFieldInput('note')"
              @blur="createVersionValidation.onFieldBlur('note')"
            />
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)]">
            <button class="btn-secondary" @click="showCreateVersionDialog = false">取消</button>
            <button class="btn-primary" :disabled="isCreatingVersion" @click="handleCreateVersion">{{ isCreatingVersion ? '创建中...' : '创建' }}</button>
          </div>
        </div>
      </div>

      <TemplateSelector
        v-if="showTemplateSelector"
        :templates="templateStore.templates"
        :categories="templateStore.categories"
        @select="onSelectTemplate"
        @close="showTemplateSelector = false"
      />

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
        v-if="showDeleteVersionDialog"
        title="删除版本"
        confirm-label="删除"
        :confirm-danger="true"
        :confirm-loading="isDeletingVersion"
        @confirm="handleDeleteVersion"
        @cancel="showDeleteVersionDialog = false"
      >
        <p class="text-sm text-[var(--color-text-secondary)]">
          确定要删除此版本吗？此操作不可撤销，版本及其关联的所有资产将被永久删除。
        </p>
      </ConfirmDialog>

      <div
        v-if="showImageGenerateDialog"
        class="fixed inset-0 z-[var(--z-overlay)] bg-black/50 flex items-center justify-center"
        @click.self="showImageGenerateDialog = false"
      >
        <div class="w-[600px] max-h-[90vh] overflow-auto bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)] sticky top-0 bg-[var(--color-bg)] z-10">
            <Sparkles class="w-5 h-5 text-[var(--color-primary)] mr-2" />
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">AI生成图片</h2>
            <p v-if="promptStore.currentPrompt" class="text-xs text-[var(--color-text-tertiary)] ml-2 truncate max-w-[300px]">
              {{ promptStore.currentPrompt.name }}
            </p>
          </div>
          <div class="p-6">
            <ImageGenerate
              :initial-prompt="selectedVersion?.content"
              @generated="onImageGenerated"
              @cancel="onImageGenerateCancel"
            />
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.ai-drawer-enter-active {
  transition: all 300ms var(--ease-smooth, cubic-bezier(0.4, 0, 0.2, 1));
}
.ai-drawer-leave-active {
  transition: all 200ms var(--ease-smooth, cubic-bezier(0.4, 0, 0.2, 1));
}
.ai-drawer-enter-from,
.ai-drawer-leave-to {
  opacity: 0;
}
.ai-drawer-enter-from > :deep(.ai-optimizer-panel),
.ai-drawer-leave-to > :deep(.ai-optimizer-panel) {
  transform: translateX(100%);
}
.ai-drawer-enter-to > :deep(.ai-optimizer-panel),
.ai-drawer-leave-from > :deep(.ai-optimizer-panel) {
  transform: translateX(0);
}

.ai-optimizer-panel {
  transition: transform 300ms var(--ease-smooth, cubic-bezier(0.4, 0, 0.2, 1));
}

.prompt-content-pre::selection {
  background: var(--color-primary);
  color: white;
}

.markdown-body {
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.markdown-body :deep(p) {
  margin-bottom: 0.5em;
  line-height: 1.6;
}

.markdown-body :deep(p:last-child) {
  margin-bottom: 0;
}

.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4),
.markdown-body :deep(h5),
.markdown-body :deep(h6) {
  margin-top: 1em;
  margin-bottom: 0.5em;
  font-weight: 600;
  color: var(--color-text-primary);
  line-height: 1.4;
}

.markdown-body :deep(h1) { font-size: 1.5em; }
.markdown-body :deep(h2) { font-size: 1.25em; }
.markdown-body :deep(h3) { font-size: 1.125em; }
.markdown-body :deep(h4) { font-size: 1em; }

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  margin-bottom: 0.5em;
  padding-left: 1.5em;
}

.markdown-body :deep(li) {
  margin-bottom: 0.25em;
  line-height: 1.5;
}

.markdown-body :deep(code) {
  background: var(--color-bg);
  padding: 0.1em 0.4em;
  border-radius: 3px;
  font-family: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.9em;
  color: var(--color-text-primary);
}

.markdown-body :deep(pre) {
  background: var(--color-bg);
  padding: 0.75em;
  border-radius: 6px;
  overflow-x: auto;
  margin-bottom: 0.5em;
}

.markdown-body :deep(pre code) {
  background: none;
  padding: 0;
}

.markdown-body :deep(blockquote) {
  border-left: 3px solid var(--color-primary);
  padding-left: 0.75em;
  margin: 0.5em 0;
  color: var(--color-text-secondary);
}

.markdown-body :deep(a) {
  color: var(--color-primary);
  text-decoration: underline;
}

.markdown-body :deep(a:hover) {
  opacity: 0.8;
}

.markdown-body :deep(hr) {
  border: none;
  border-top: 1px solid var(--color-border);
  margin: 1em 0;
}

.markdown-body :deep(img) {
  max-width: 100%;
  border-radius: 6px;
}

.markdown-body :deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin-bottom: 0.5em;
}

.markdown-body :deep(th),
.markdown-body :deep(td) {
  border: 1px solid var(--color-border);
  padding: 0.5em;
  text-align: left;
}

.markdown-body :deep(th) {
  background: var(--color-bg);
  font-weight: 600;
}
</style>
