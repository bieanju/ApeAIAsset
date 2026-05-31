<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { waitForAPI, unwrapIpcResult } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import {
  Plus,
  Trash2,
  Pencil,
  X,
  Brain,
  FileText,
  Image,
  Eye,
  Loader2,
} from 'lucide-vue-next'

interface AIRole {
  id: string
  name: string
  type: 'text' | 'vision'
  category: string
  systemPrompt: string
  description: string | null
  isBuiltin: boolean
  isEnabled: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

const { success, error } = useToast()

const roles = ref<AIRole[]>([])
const loading = ref(false)
const activeTab = ref<'text' | 'vision'>('text')
const editingRole = ref<string | null>(null)
const editForm = ref<Record<string, { name: string; systemPrompt: string; description: string }>>({})
const showAddDialog = ref(false)
const newRole = ref<{
  name: string
  type: 'text' | 'vision'
  category: string
  systemPrompt: string
  description: string
}>({
  name: '',
  type: 'text',
  category: '',
  systemPrompt: '',
  description: '',
})

onMounted(() => {
  fetchRoles()
})

async function fetchRoles() {
  loading.value = true
  try {
    const api = await waitForAPI()
    const allRoles = unwrapIpcResult<AIRole[]>(await api.aiRole.list())
    roles.value = allRoles
  } catch (e: any) {
    error('获取智能体列表失败')
  } finally {
    loading.value = false
  }
}

const filteredRoles = computed(() => {
  return roles.value.filter(r => r.type === activeTab.value).sort((a, b) => a.sortOrder - b.sortOrder)
})

const textRoleCount = computed(() => roles.value.filter(r => r.type === 'text').length)
const visionRoleCount = computed(() => roles.value.filter(r => r.type === 'vision').length)

function startEdit(role: AIRole) {
  editingRole.value = role.id
  editForm.value[role.id] = {
    name: role.name,
    systemPrompt: role.systemPrompt,
    description: role.description || '',
  }
}

function cancelEdit(roleId: string) {
  editingRole.value = null
  delete editForm.value[roleId]
}

async function saveEdit(role: AIRole) {
  const form = editForm.value[role.id]
  if (!form.name.trim()) {
    error('请输入智能体名称')
    return
  }
  if (!form.systemPrompt.trim()) {
    error('请输入系统提示词')
    return
  }
  try {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.aiRole.update(role.id, {
      name: form.name.trim(),
      systemPrompt: form.systemPrompt.trim(),
      description: form.description.trim() || null,
    }))
    success('智能体已更新')
    editingRole.value = null
    await fetchRoles()
  } catch (e: any) {
    error(e.message || '更新失败')
  }
}

async function toggleEnabled(role: AIRole) {
  try {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.aiRole.update(role.id, { isEnabled: !role.isEnabled }))
    success(role.isEnabled ? '已禁用' : '已启用')
    await fetchRoles()
  } catch (e: any) {
    error(e.message || '操作失败')
  }
}

async function deleteRole(role: AIRole) {
  if (role.isBuiltin) {
    error('内置智能体不可删除')
    return
  }
  if (!confirm(`确定要删除智能体 "${role.name}" 吗？`)) return
  try {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.aiRole.delete(role.id))
    success('已删除')
    await fetchRoles()
  } catch (e: any) {
    error(e.message || '删除失败')
  }
}

async function handleAddRole() {
  if (!newRole.value.name.trim()) {
    error('请输入智能体名称')
    return
  }
  if (!newRole.value.systemPrompt.trim()) {
    error('请输入系统提示词')
    return
  }
  try {
    const api = await waitForAPI()
    unwrapIpcResult<void>(await api.aiRole.create({
      name: newRole.value.name.trim(),
      type: newRole.value.type,
      category: newRole.value.category.trim() || 'custom',
      systemPrompt: newRole.value.systemPrompt.trim(),
      description: newRole.value.description.trim() || null,
    }))
    success('智能体已添加')
    showAddDialog.value = false
    newRole.value = {
      name: '',
      type: 'text',
      category: '',
      systemPrompt: '',
      description: '',
    }
    await fetchRoles()
  } catch (e: any) {
    error(e.message || '添加失败')
  }
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-1">
        <button
          class="flex items-center gap-1.5 px-3 h-8 rounded-md text-sm transition-colors"
          :class="activeTab === 'text'
            ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)] font-medium'
            : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'"
          @click="activeTab = 'text'"
        >
          <FileText class="w-4 h-4" />
          文本智能体
          <span class="text-xs opacity-60">({{ textRoleCount }})</span>
        </button>
        <button
          class="flex items-center gap-1.5 px-3 h-8 rounded-md text-sm transition-colors"
          :class="activeTab === 'vision'
            ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)] font-medium'
            : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'"
          @click="activeTab = 'vision'"
        >
          <Image class="w-4 h-4" />
          视觉智能体
          <span class="text-xs opacity-60">({{ visionRoleCount }})</span>
        </button>
      </div>
      <button class="btn-secondary text-xs h-7 px-2.5" @click="showAddDialog = true">
        <Plus class="w-3.5 h-3.5 mr-1" />
        添加智能体
      </button>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-8">
      <Loader2 class="w-6 h-6 animate-spin text-[var(--color-text-tertiary)]" />
    </div>

    <div v-else-if="filteredRoles.length === 0" class="text-center py-8">
      <p class="text-sm text-[var(--color-text-tertiary)]">暂无{{ activeTab === 'text' ? '文本' : '视觉' }}智能体配置</p>
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="role in filteredRoles"
        :key="role.id"
        class="rounded-lg border border-[var(--color-border)] overflow-hidden"
        :class="{ 'opacity-50': !role.isEnabled }"
      >
        <div class="flex items-center justify-between px-4 py-3 bg-[var(--color-surface)]">
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-2">
              <component :is="role.type === 'text' ? FileText : Image" class="w-4 h-4 text-[var(--color-text-secondary)]" />
              <span class="text-sm font-medium text-[var(--color-text-primary)]">{{ role.name }}</span>
              <span
                v-if="role.isBuiltin"
                class="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-surface-raised)] text-[var(--color-text-tertiary)] font-medium"
              >
                内置
              </span>
            </div>
            <span v-if="role.description" class="text-xs text-[var(--color-text-tertiary)]">
              {{ role.description }}
            </span>
          </div>
          <div class="flex items-center gap-1.5">
            <button
              class="btn-icon h-7 w-7"
              :title="role.isEnabled ? '禁用' : '启用'"
              @click="toggleEnabled(role)"
            >
              <component :is="role.isEnabled ? Eye : X" class="w-3.5 h-3.5" :class="role.isEnabled ? 'text-green-500' : 'text-[var(--color-text-tertiary)]'" />
            </button>
            <button
              class="btn-icon h-7 w-7"
              title="编辑"
              @click="editingRole === role.id ? cancelEdit(role.id) : startEdit(role)"
            >
              <component :is="editingRole === role.id ? X : Pencil" class="w-3.5 h-3.5" :class="editingRole === role.id ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-tertiary)]'" />
            </button>
            <button
              v-if="!role.isBuiltin"
              class="btn-icon h-7 w-7 text-[var(--color-error)]"
              title="删除"
              @click="deleteRole(role)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div v-if="editingRole === role.id" class="px-4 py-3 border-t border-[var(--color-border)] space-y-3 bg-[var(--color-bg)]">
          <div>
            <label class="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">智能体名称</label>
            <input
              v-model="editForm[role.id].name"
              type="text"
              placeholder="如：提示词优化"
              class="input-base flex-1 text-xs"
            />
          </div>

          <div>
            <label class="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">描述</label>
            <input
              v-model="editForm[role.id].description"
              type="text"
              placeholder="简短描述该智能体的用途"
              class="input-base flex-1 text-xs"
            />
          </div>

          <div>
            <label class="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">系统提示词</label>
            <textarea
              v-model="editForm[role.id].systemPrompt"
              placeholder="输入系统提示词内容..."
              class="input-base text-xs h-32 resize-none font-mono"
            />
          </div>

          <div class="flex items-center gap-2 pt-1">
            <button class="btn-primary text-xs h-7 px-3" @click="saveEdit(role)">保存</button>
            <button class="btn-secondary text-xs h-7 px-3" @click="cancelEdit(role.id)">取消</button>
          </div>
        </div>

        <div v-else class="px-4 py-2 border-t border-[var(--color-border)] bg-[var(--color-surface)]">
          <pre class="text-[10px] text-[var(--color-text-secondary)] whitespace-pre-wrap font-mono line-clamp-2">{{ role.systemPrompt }}</pre>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showAddDialog"
        class="fixed inset-0 z-[var(--z-overlay)] bg-black/50 flex items-center justify-center"
        @click.self="showAddDialog = false"
      >
        <div class="w-[560px] max-h-[80vh] overflow-auto bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)] sticky top-0 bg-[var(--color-bg)] z-10">
            <Brain class="w-5 h-5 text-[var(--color-primary)] mr-2" />
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">添加智能体</h2>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                智能体名称 <span class="text-[var(--color-error)]">*</span>
              </label>
              <input v-model="newRole.name" type="text" placeholder="如：提示词优化" class="input-base" />
            </div>

            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                智能体类型 <span class="text-[var(--color-error)]">*</span>
              </label>
              <div class="flex gap-3">
                <button
                  class="flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-colors flex-1 justify-center"
                  :class="newRole.type === 'text'
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                    : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-text-tertiary)]'"
                  @click="newRole.type = 'text'"
                >
                  <FileText class="w-4 h-4" />
                  文本智能体
                </button>
                <button
                  class="flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-colors flex-1 justify-center"
                  :class="newRole.type === 'vision'
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                    : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-text-tertiary)]'"
                  @click="newRole.type = 'vision'"
                >
                  <Image class="w-4 h-4" />
                  视觉智能体
                </button>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                描述
              </label>
              <input v-model="newRole.description" type="text" placeholder="简短描述该智能体的用途" class="input-base" />
            </div>

            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                系统提示词 <span class="text-[var(--color-error)]">*</span>
              </label>
              <textarea
                v-model="newRole.systemPrompt"
                placeholder="输入系统提示词内容，定义该智能体的角色和行为..."
                class="input-base h-40 resize-none font-mono text-sm"
              />
            </div>
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)] sticky bottom-0 bg-[var(--color-bg)]">
            <button class="btn-secondary" @click="showAddDialog = false">取消</button>
            <button class="btn-primary" @click="handleAddRole">添加</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
