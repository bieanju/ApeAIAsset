<script setup lang="ts">
import { ref, onMounted, onActivated, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useProjectStore } from '@/stores/project'
import { useToast } from '@/composables/useToast'
import { useFormValidation } from '@/composables/useFormValidation'
import { Plus, Search, FolderKanban, Trash2, Pencil, XCircle } from 'lucide-vue-next'
import EmptyState from '@/components/common/EmptyState.vue'
import SkeletonCard from '@/components/common/SkeletonCard.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import FormField from '@/components/common/FormField.vue'

const router = useRouter()
const projectStore = useProjectStore()
const { success, error } = useToast()

const searchQuery = ref('')
const searchFocused = ref(false)
const showCreateDialog = ref(false)
const showDeleteDialog = ref(false)
const deletingProjectId = ref<string | null>(null)
const newProjectName = ref('')
const newProjectDesc = ref('')

const { fieldStates, validateAll, resetValidation, onFieldInput, onFieldBlur } = useFormValidation({
  name: {
    value: newProjectName,
    rules: [
      { required: true, message: '请输入项目名称' },
      { maxLength: 50, message: '项目名称不能超过50个字符' },
    ],
  },
  description: {
    value: newProjectDesc,
    rules: [
      { maxLength: 200, message: '项目描述不能超过200个字符' },
    ],
  },
})

const isSearchActive = computed(() => searchQuery.value.length > 0)

const filteredProjects = computed(() => {
  if (!searchQuery.value) return projectStore.projects
  const q = searchQuery.value.toLowerCase()
  return projectStore.projects.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
  )
})

onMounted(() => {
  projectStore.fetchProjects()
})

onActivated(() => {
  projectStore.fetchProjects()
})

const deletingProjectName = computed(() => {
  if (!deletingProjectId.value) return ''
  const project = projectStore.projects.find((p) => p.id === deletingProjectId.value)
  return project?.name ?? ''
})

function openCreateDialog() {
  newProjectName.value = ''
  newProjectDesc.value = ''
  resetValidation()
  showCreateDialog.value = true
}

async function handleCreate() {
  if (!validateAll()) return
  try {
    const project = await projectStore.createProject({
      name: newProjectName.value.trim(),
      description: newProjectDesc.value.trim() || undefined,
      storagePath: '',
    })
    showCreateDialog.value = false
    success('项目创建成功')
    router.push(`/projects/${project.id}`)
  } catch (e: any) {
    error(e.message || '创建失败')
  }
}

function confirmDelete(id: string) {
  deletingProjectId.value = id
  showDeleteDialog.value = true
}

async function handleDelete() {
  if (!deletingProjectId.value) return
  try {
    await projectStore.deleteProject(deletingProjectId.value)
    showDeleteDialog.value = false
    success('项目已删除')
  } catch (e: any) {
    error(e.message || '删除失败')
  }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="flex items-center justify-between px-6 h-14 border-b border-[var(--color-border)] shrink-0 pr-[170px]">
      <h1 class="text-lg font-semibold text-[var(--color-text-primary)]">项目列表</h1>
      <div class="flex items-center gap-3">
        <div class="relative">
          <Search
            class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-all duration-300 z-10"
            :class="searchFocused ? 'text-[var(--color-primary)] scale-110' : 'text-[var(--color-text-tertiary)]'"
          />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索项目..."
            class="input-base pl-9 w-64 rounded-xl"
            :class="{ 'pr-8': isSearchActive }"
            @focus="searchFocused = true"
            @blur="searchFocused = false"
          />
          <button
            v-if="isSearchActive"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
            @click="searchQuery = ''"
          >
            <XCircle class="w-4 h-4" />
          </button>
        </div>
        <button class="btn-primary rounded-xl shadow-[var(--shadow-glow)] hover:shadow-[var(--shadow-glow-lg)] transition-shadow" @click="openCreateDialog">
          <Plus class="w-4 h-4 mr-1.5" />
          新建项目
        </button>
      </div>
    </div>

    <div class="flex-1 overflow-auto p-6">
      <SkeletonCard v-if="projectStore.loading" :count="6" />

      <EmptyState
        v-else-if="filteredProjects.length === 0 && isSearchActive"
        title="未找到匹配的项目"
        description="尝试使用其他关键词搜索，或清空搜索查看所有项目"
        action-label="清空搜索"
        @action="searchQuery = ''"
      />

      <EmptyState
        v-else-if="filteredProjects.length === 0"
        title="暂无项目"
        description="创建一个新项目来开始管理你的AI资产"
        action-label="新建项目"
        @action="openCreateDialog"
      />

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="project in filteredProjects"
          :key="project.id"
          class="card-base p-4 cursor-pointer"
          @click="router.push(`/projects/${project.id}`)"
        >
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-center gap-2">
              <FolderKanban class="w-5 h-5 text-[var(--color-primary)]" />
              <h3 class="text-sm font-semibold text-[var(--color-text-primary)] truncate">
                {{ project.name }}
              </h3>
            </div>
            <div class="flex items-center gap-1">
              <button
                class="btn-icon h-7 w-7"
                @click.stop="router.push(`/projects/${project.id}`)"
              >
                <Pencil class="w-3.5 h-3.5" />
              </button>
              <button
                class="btn-icon h-7 w-7 text-[var(--color-error)]"
                @click.stop="confirmDelete(project.id)"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p
            v-if="project.description"
            class="text-xs text-[var(--color-text-secondary)] mb-3 line-clamp-2"
          >
            {{ project.description }}
          </p>

          <div class="text-xs text-[var(--color-text-tertiary)]">
            更新于 {{ formatDate(project.updatedAt) }}
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showCreateDialog"
        class="fixed inset-0 z-[var(--z-overlay)] bg-black/40 backdrop-blur-sm flex items-center justify-center"
        @click.self="showCreateDialog = false"
        @keydown.escape="showCreateDialog = false"
      >
        <div class="w-[440px] bg-[var(--color-bg)] rounded-2xl shadow-2xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)]">
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">新建项目</h2>
          </div>
          <div class="p-6 space-y-4">
            <FormField
              v-model="newProjectName"
              label="项目名称"
              :required="true"
              :errors="fieldStates.name.errors.value"
              :max-length="50"
              placeholder="输入项目名称"
              :autofocus="true"
              @input="onFieldInput('name')"
              @blur="onFieldBlur('name')"
            />
            <FormField
              v-model="newProjectDesc"
              type="textarea"
              label="项目描述"
              :errors="fieldStates.description.errors.value"
              :max-length="200"
              placeholder="输入项目描述（可选）"
              :rows="3"
              @input="onFieldInput('description')"
              @blur="onFieldBlur('description')"
            />
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)]">
            <button class="btn-secondary" @click="showCreateDialog = false">取消</button>
            <button class="btn-primary" @click="handleCreate">创建</button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        v-if="showDeleteDialog"
        :title="`删除项目: ${deletingProjectName}`"
        confirm-label="删除"
        :confirm-danger="true"
        @confirm="handleDelete"
        @cancel="showDeleteDialog = false"
      >
        <p class="text-sm text-[var(--color-text-secondary)]">
          确定要删除项目「{{ deletingProjectName }}」吗？此操作将删除项目下的所有分类、提示词、版本和资产，将移至回收站，30天后自动永久删除。
        </p>
      </ConfirmDialog>

    </Teleport>
  </div>
</template>
