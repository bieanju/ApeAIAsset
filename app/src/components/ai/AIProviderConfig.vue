<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAIStore } from '@/stores/ai'
import { useToast } from '@/composables/useToast'
import { useFormValidation } from '@/composables/useFormValidation'
import EmptyState from '@/components/common/EmptyState.vue'
import FormField from '@/components/common/FormField.vue'
import type { AIProvider } from '@/types'
import {
  Plus,
  Trash2,
  Check,
  X,
  Loader2,
  Settings2,
  Eye,
  EyeOff,
  StarOff,
  Power,
  PowerOff,
} from 'lucide-vue-next'

const aiStore = useAIStore()
const { success, error, warning } = useToast()

const editingProvider = ref<string | null>(null)
const showAddDialog = ref(false)
const testingId = ref<string | null>(null)
const showApiKey = ref<Record<string, boolean>>({})

const newProvider = ref({
  name: '',
  apiBase: '',
  apiKey: '',
  models: [{ id: '', name: '', type: 'chat' as string, imageApiType: '', maxTokens: 4096 }],
  defaultModel: '',
})

const addProviderValidation = useFormValidation({
  name: {
    value: ref(''),
    rules: [
      { required: true, message: '请输入服务商名称' },
      { maxLength: 50, message: '服务商名称不能超过50个字符' },
    ],
  },
  apiBase: {
    value: ref(''),
    rules: [
      { required: true, message: '请输入API地址' },
      {
        message: '请输入有效的URL地址',
        validator: (val: string) => {
          try { new URL(val); return true } catch { return false }
        },
      },
    ],
  },
  apiKey: {
    value: ref(''),
    rules: [
      { required: true, message: '请输入API Key' },
    ],
  },
})

const editForm = ref<Record<string, {
  name: string
  apiBase: string
  apiKey: string
  defaultModel: string
  models: { id: string, name: string, type: string, imageApiType?: string, maxTokens: number }[]
}>>({})

const editProviderValidation = useFormValidation({
  name: {
    value: ref(''),
    rules: [
      { required: true, message: '请输入服务商名称' },
      { maxLength: 50, message: '服务商名称不能超过50个字符' },
    ],
  },
  apiBase: {
    value: ref(''),
    rules: [
      { required: true, message: '请输入API地址' },
      {
        message: '请输入有效的URL地址',
        validator: (val: string) => {
          try { new URL(val); return true } catch { return false }
        },
      },
    ],
  },
})

onMounted(() => {
  aiStore.fetchProviders()
})

function toggleApiKeyVisibility(id: string) {
  showApiKey.value[id] = !showApiKey.value[id]
}

function startEdit(provider: AIProvider) {
  editingProvider.value = provider.id
  editForm.value[provider.id] = {
    name: provider.name,
    apiBase: provider.apiBase,
    apiKey: '',
    defaultModel: provider.defaultModel || '',
    models: JSON.parse(JSON.stringify(provider.models)),
  }
  editProviderValidation.fieldStates.name.value.value = provider.name
  editProviderValidation.fieldStates.apiBase.value.value = provider.apiBase
  editProviderValidation.resetValidation()
}

function cancelEdit() {
  editingProvider.value = null
}

async function saveEdit(provider: AIProvider) {
  const form = editForm.value[provider.id]
  editProviderValidation.fieldStates.name.value.value = form.name
  editProviderValidation.fieldStates.apiBase.value.value = form.apiBase
  if (!editProviderValidation.validateAll()) return
  const validModels = form.models.filter(m => m.id.trim())
  if (validModels.length === 0) {
    error('请至少添加一个模型')
    return
  }
  const updateData: any = {
    name: form.name.trim(),
    apiBase: form.apiBase.trim(),
    models: validModels,
    defaultModel: form.defaultModel || validModels[0]?.id,
  }
  if (form.apiKey) {
    updateData.apiKey = form.apiKey
  }
  try {
    await aiStore.updateProvider(provider.id, updateData)
    success('配置已保存')
    editingProvider.value = null
  } catch (e: any) {
    error(e.message || '保存失败')
  }
}

async function toggleEnabled(provider: AIProvider) {
  try {
    await aiStore.updateProvider(provider.id, { enabled: !provider.enabled })
    success(provider.enabled ? '已禁用' : '已启用')
  } catch (e: any) {
    error(e.message || '操作失败')
  }
}

async function setDefault(provider: AIProvider) {
  try {
    await aiStore.setDefaultProvider(provider.id)
    success(`已将 ${provider.name} 设为默认`)
  } catch (e: any) {
    error(e.message || '设置失败')
  }
}

async function testConn(provider: AIProvider) {
  if (!provider.enabled) {
    warning('请先启用该服务商')
    return
  }
  testingId.value = provider.id
  try {
    const result = await aiStore.testConnection(provider.id)
    if (result.success) {
      success(result.message)
    } else {
      error(result.message)
    }
  } catch (e: any) {
    error(e.message || '测试失败')
  } finally {
    testingId.value = null
  }
}

async function deleteProv(provider: AIProvider) {
  if (!confirm(`确定要删除服务商 "${provider.name}" 吗？`)) return
  try {
    await aiStore.deleteProvider(provider.id)
    success('已删除')
  } catch (e: any) {
    error(e.message || '删除失败')
  }
}

function addModelField() {
  newProvider.value.models.push({ id: '', name: '', type: 'chat', imageApiType: '', maxTokens: 4096 })
}

function removeModelField(index: number) {
  newProvider.value.models.splice(index, 1)
}

function addEditModelField(providerId: string) {
  editForm.value[providerId].models.push({ id: '', name: '', type: 'chat', imageApiType: '', maxTokens: 4096 })
}

function removeEditModelField(providerId: string, index: number) {
  editForm.value[providerId].models.splice(index, 1)
}

async function handleAddProvider() {
  addProviderValidation.fieldStates.name.value.value = newProvider.value.name
  addProviderValidation.fieldStates.apiBase.value.value = newProvider.value.apiBase
  addProviderValidation.fieldStates.apiKey.value.value = newProvider.value.apiKey
  if (!addProviderValidation.validateAll()) return
  const validModels = newProvider.value.models.filter(m => m.id.trim()) as any[]
  if (validModels.length === 0) {
    error('请至少添加一个模型')
    return
  }
  try {
    await aiStore.createProvider({
      name: newProvider.value.name.trim(),
      apiBase: newProvider.value.apiBase.trim(),
      apiKey: newProvider.value.apiKey.trim(),
      models: validModels,
      defaultModel: newProvider.value.defaultModel || validModels[0]?.id,
    })
    success('服务商添加成功')
    showAddDialog.value = false
    newProvider.value = {
      name: '',
      apiBase: '',
      apiKey: '',
      models: [{ id: '', name: '', type: 'chat', imageApiType: '', maxTokens: 4096 }],
      defaultModel: '',
    }
    addProviderValidation.resetValidation()
  } catch (e: any) {
    error(e.message || '添加失败')
  }
}
</script>

<template>
  <div>
    <div class="flex items-center justify-end mb-4">
      <button class="btn-secondary text-xs h-7 px-2.5" @click="showAddDialog = true">
        <Plus class="w-3.5 h-3.5 mr-1" />
        添加服务商
      </button>
    </div>

    <div v-if="aiStore.loading" class="flex items-center justify-center py-8">
      <Loader2 class="w-6 h-6 animate-spin text-[var(--color-text-tertiary)]" />
    </div>

    <EmptyState v-else-if="aiStore.providers.length === 0" title="暂无AI服务商" description="添加AI服务商配置后，即可使用AI助手功能" action-label="添加服务商" @action="showAddDialog = true" />

    <div v-else class="space-y-3">
      <div
        v-for="provider in aiStore.providers"
        :key="provider.id"
        class="rounded-lg border border-[var(--color-border)] overflow-hidden"
        :class="{ 'opacity-50': !provider.enabled }"
      >
        <div class="flex items-center justify-between px-4 py-3 bg-[var(--color-surface)]">
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-2">
              <span class="text-sm font-medium text-[var(--color-text-primary)]">{{ provider.name }}</span>
              <span
                v-if="provider.isDefault"
                class="text-[10px] px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-medium"
              >
                默认
              </span>
              <span
                v-if="provider.isBuiltin"
                class="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-surface-raised)] text-[var(--color-text-tertiary)] font-medium"
              >
                内置
              </span>
            </div>
            <span class="text-xs text-[var(--color-text-tertiary)]">
              {{ provider.models.length }} 个模型
            </span>
          </div>
          <div class="flex items-center gap-1.5">
            <button
              class="btn-icon h-7 w-7"
              :title="provider.enabled ? '禁用' : '启用'"
              @click="toggleEnabled(provider)"
            >
              <component :is="provider.enabled ? Power : PowerOff" class="w-3.5 h-3.5" :class="provider.enabled ? 'text-green-500' : 'text-[var(--color-text-tertiary)]'" />
            </button>
            <button
              v-if="!provider.isDefault && provider.enabled"
              class="btn-icon h-7 w-7"
              title="设为默认"
              @click="setDefault(provider)"
            >
              <StarOff class="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
            </button>
            <button
              class="btn-icon h-7 w-7"
              title="配置"
              @click="editingProvider === provider.id ? cancelEdit() : startEdit(provider)"
            >
              <Settings2 class="w-3.5 h-3.5" :class="editingProvider === provider.id ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-tertiary)]'" />
            </button>
            <button
              v-if="provider.enabled"
              class="btn-icon h-7 w-7"
              title="测试连接"
              :disabled="testingId === provider.id"
              @click="testConn(provider)"
            >
              <Loader2 v-if="testingId === provider.id" class="w-3.5 h-3.5 animate-spin" />
              <Check v-else class="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
            </button>
            <button
              v-if="!provider.isBuiltin"
              class="btn-icon h-7 w-7 text-[var(--color-error)]"
              title="删除"
              @click="deleteProv(provider)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div v-if="editingProvider === provider.id" class="px-4 py-3 border-t border-[var(--color-border)] space-y-3 bg-[var(--color-bg)]">
          <div class="grid grid-cols-2 gap-3">
            <FormField
              v-model="editForm[provider.id].name"
              label="服务商名称"
              :required="true"
              :errors="editProviderValidation.fieldStates.name.errors.value"
              :max-length="50"
              placeholder="如：DeepSeek"
              @input="editProviderValidation.onFieldInput('name'); editProviderValidation.fieldStates.name.value.value = editForm[provider.id].name"
              @blur="editProviderValidation.onFieldBlur('name'); editProviderValidation.fieldStates.name.value.value = editForm[provider.id].name"
            />
            <FormField
              v-model="editForm[provider.id].apiBase"
              label="API 地址"
              :required="true"
              :errors="editProviderValidation.fieldStates.apiBase.errors.value"
              placeholder="如：https://api.deepseek.com"
              @input="editProviderValidation.onFieldInput('apiBase'); editProviderValidation.fieldStates.apiBase.value.value = editForm[provider.id].apiBase"
              @blur="editProviderValidation.onFieldBlur('apiBase'); editProviderValidation.fieldStates.apiBase.value.value = editForm[provider.id].apiBase"
            />
          </div>

          <div>
            <label class="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">API Key</label>
            <div class="flex items-center gap-2">
              <input
                v-model="editForm[provider.id].apiKey"
                type="text"
                :placeholder="provider.apiKey ? '留空则保持不变' : '输入API Key'"
                class="input-base flex-1 text-xs"
              />
              <button
                class="btn-icon h-7 w-7"
                @click="toggleApiKeyVisibility(provider.id)"
              >
                <component :is="showApiKey[provider.id] ? EyeOff : Eye" class="w-3.5 h-3.5" />
              </button>
            </div>
            <p v-if="provider.apiKey && !editForm[provider.id].apiKey" class="text-[10px] text-[var(--color-text-tertiary)] mt-1">
              已配置 API Key，留空则保持不变
            </p>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block text-xs font-medium text-[var(--color-text-secondary)]">模型列表</label>
              <button class="btn-secondary text-[10px] h-5 px-1.5" @click="addEditModelField(provider.id)">+ 添加模型</button>
            </div>
            <div class="space-y-1.5">
              <div
                v-for="(model, index) in editForm[provider.id].models"
                :key="index"
                class="flex items-center gap-1.5"
              >
                <input v-model="model.id" type="text" placeholder="模型ID" class="input-base flex-1 text-[10px]" />
                <input v-model="model.name" type="text" placeholder="模型名称" class="input-base flex-1 text-[10px]" />
                <select v-model="model.type" class="input-base w-16 text-[10px]">
                  <option value="chat">对话</option>
                  <option value="vision">视觉</option>
                  <option value="image_generation">生图</option>
                </select>
                <select
                  v-if="model.type === 'image_generation'"
                  v-model="(model as any).imageApiType"
                  class="input-base w-24 text-[10px]"
                >
                  <option value="">API模式</option>
                  <option value="openai_images">OpenAI</option>
                  <option value="chat_completions">Chat</option>
                </select>
                <button
                  v-if="editForm[provider.id].models.length > 1"
                  class="btn-icon h-5 w-5 text-[var(--color-error)]"
                  @click="removeEditModelField(provider.id, index)"
                >
                  <X class="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          <div>
            <label class="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">默认模型</label>
            <select v-model="editForm[provider.id].defaultModel" class="input-base text-xs">
              <option value="">自动选择</option>
              <option v-for="model in editForm[provider.id].models.filter(m => m.id.trim())" :key="model.id" :value="model.id">
                {{ model.name }} ({{ model.id }})
              </option>
            </select>
          </div>

          <div class="flex items-center gap-2 pt-1">
            <button class="btn-primary text-xs h-7 px-3" @click="saveEdit(provider)">保存</button>
            <button class="btn-secondary text-xs h-7 px-3" @click="cancelEdit">取消</button>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showAddDialog"
        class="fixed inset-0 z-[var(--z-overlay)] bg-black/50 flex items-center justify-center"
        @click.self="showAddDialog = false"
        @keydown.escape="showAddDialog = false"
      >
        <div class="w-[520px] max-h-[80vh] overflow-auto bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)] sticky top-0 bg-[var(--color-bg)] z-10">
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">添加AI服务商</h2>
          </div>
          <div class="p-6 space-y-4">
            <FormField
              v-model="newProvider.name"
              label="服务商名称"
              :required="true"
              :errors="addProviderValidation.fieldStates.name.errors.value"
              :max-length="50"
              placeholder="如：DeepSeek"
              @input="addProviderValidation.onFieldInput('name'); addProviderValidation.fieldStates.name.value.value = newProvider.name"
              @blur="addProviderValidation.onFieldBlur('name'); addProviderValidation.fieldStates.name.value.value = newProvider.name"
            />

            <FormField
              v-model="newProvider.apiBase"
              label="API 地址"
              :required="true"
              :errors="addProviderValidation.fieldStates.apiBase.errors.value"
              placeholder="如：https://api.deepseek.com"
              @input="addProviderValidation.onFieldInput('apiBase'); addProviderValidation.fieldStates.apiBase.value.value = newProvider.apiBase"
              @blur="addProviderValidation.onFieldBlur('apiBase'); addProviderValidation.fieldStates.apiBase.value.value = newProvider.apiBase"
            />
            <p class="text-xs text-[var(--color-text-tertiary)] -mt-2">需兼容 OpenAI API 格式</p>

            <FormField
              v-model="newProvider.apiKey"
              label="API Key"
              :required="true"
              :errors="addProviderValidation.fieldStates.apiKey.errors.value"
              placeholder="输入API Key"
              @input="addProviderValidation.onFieldInput('apiKey'); addProviderValidation.fieldStates.apiKey.value.value = newProvider.apiKey"
              @blur="addProviderValidation.onFieldBlur('apiKey'); addProviderValidation.fieldStates.apiKey.value.value = newProvider.apiKey"
            />

            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="block text-sm font-medium text-[var(--color-text-primary)]">
                  模型列表 <span class="text-[var(--color-error)]">*</span>
                </label>
                <button class="btn-secondary text-xs h-6 px-2" @click="addModelField">+ 添加模型</button>
              </div>
              <div class="space-y-2">
                <div
                  v-for="(model, index) in newProvider.models"
                  :key="index"
                  class="flex items-center gap-2"
                >
                  <input v-model="model.id" type="text" placeholder="模型ID" class="input-base flex-1 text-xs" />
                  <input v-model="model.name" type="text" placeholder="模型名称" class="input-base flex-1 text-xs" />
                  <select v-model="model.type" class="input-base w-20 text-xs">
                    <option value="chat">对话</option>
                    <option value="vision">视觉</option>
                    <option value="image_generation">生图</option>
                  </select>
                  <select
                    v-if="model.type === 'image_generation'"
                    v-model="(model as any).imageApiType"
                    class="input-base w-28 text-xs"
                  >
                    <option value="">API模式</option>
                    <option value="openai_images">OpenAI</option>
                    <option value="chat_completions">Chat</option>
                  </select>
                  <button
                    v-if="newProvider.models.length > 1"
                    class="btn-icon h-7 w-7 text-[var(--color-error)]"
                    @click="removeModelField(index)"
                  >
                    <X class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">默认模型</label>
              <input v-model="newProvider.defaultModel" type="text" placeholder="留空则使用第一个模型" class="input-base" />
            </div>
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)] sticky bottom-0 bg-[var(--color-bg)]">
            <button class="btn-secondary" @click="showAddDialog = false">取消</button>
            <button class="btn-primary" @click="handleAddProvider">添加</button>
          </div>
        </div>
      </div>
    </Teleport>

  </div>
</template>
