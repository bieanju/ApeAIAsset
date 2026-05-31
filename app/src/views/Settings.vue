<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useTheme } from '@/composables/useTheme'
import { useToast } from '@/composables/useToast'
import { Sun, Moon, Monitor, Download, Upload, FolderOpen, RefreshCw, AlertCircle, Settings2, Database, Sparkles, Brain, Lock } from 'lucide-vue-next'
import { waitForAPI, unwrapIpcResult } from '@/utils/api'
import AIProviderConfig from '@/components/ai/AIProviderConfig.vue'
import AIRoleConfig from '@/components/ai/AIRoleConfig.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const { theme, setTheme } = useTheme()
const { success, error, warning } = useToast()

type SettingsTab = 'basic' | 'data' | 'ai' | 'aiRoles'

const activeTab = ref<SettingsTab>('basic')

const tabs = [
  { key: 'basic' as const, label: '基础设置', icon: Settings2 },
  { key: 'data' as const, label: '数据管理', icon: Database },
  { key: 'ai' as const, label: '大模型服务商', icon: Sparkles },
  { key: 'aiRoles' as const, label: '智能体', icon: Brain },
]

const storagePath = ref('')
const tempStoragePath = ref('')
const isBackingUp = ref(false)
const isRestoring = ref(false)
const isMigrating = ref(false)
const loading = ref(true)
const needsMigration = ref(false)
const isEditingPath = ref(false)
const storageStats = ref<{ totalSize: number; totalFiles: number } | null>(null)

const themeOptions = [
  { value: 'light' as const, label: '亮色', icon: Sun },
  { value: 'dark' as const, label: '暗色', icon: Moon },
  { value: 'system' as const, label: '跟随系统', icon: Monitor },
]

const formattedFileSize = computed(() => {
  if (!storageStats.value) return '-'
  const bytes = storageStats.value.totalSize
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
})

async function loadSettings() {
  try {
    const api = await waitForAPI()
    const settings = unwrapIpcResult<{ storagePath: string }>(await api.settings.get())
    storagePath.value = settings.storagePath
    tempStoragePath.value = settings.storagePath

    await checkMigrationNeeded()
    await loadStorageStats()
  } catch (e: any) {
    error(e.message || '加载设置失败', { label: '重试', onClick: () => loadSettings() })
  }
}

async function checkMigrationNeeded() {
  try {
    const api = await waitForAPI()
    needsMigration.value = unwrapIpcResult<boolean>(await api.settings.checkMigrationNeeded())
  } catch (e: any) {
    error(e.message || '检查迁移状态失败', { label: '重试', onClick: () => checkMigrationNeeded() })
  }
}

async function loadStorageStats() {
  try {
    const api = await waitForAPI()
    storageStats.value = unwrapIpcResult<{ totalSize: number; totalFiles: number }>(await api.settings.getStorageStatistics())
  } catch (e: any) {
    error(e.message || '获取存储统计失败', { label: '重试', onClick: () => loadStorageStats() })
  }
}

async function handleThemeChange(value: 'light' | 'dark' | 'system') {
  setTheme(value)
  try {
    const api = await waitForAPI()
    await api.settings.update('theme', value)
  } catch (e: any) {
    error(e.message || '保存主题设置失败')
  }
}

async function handleSelectStoragePath() {
  try {
    const api = await waitForAPI()
    const path = unwrapIpcResult<string | null>(await api.settings.selectStoragePath())
    if (path) {
      tempStoragePath.value = path
      isEditingPath.value = true
    }
  } catch (e: any) {
    error('选择存储路径失败')
  }
}

async function handleApplyStoragePath() {
  if (!tempStoragePath.value) {
    error('请选择有效的存储路径')
    return
  }

  try {
    const api = await waitForAPI()
    const result = unwrapIpcResult<{ success: boolean; error?: string }>(await api.settings.updateStoragePath(tempStoragePath.value))

    if (result.success) {
      storagePath.value = tempStoragePath.value
      isEditingPath.value = false
      success('存储路径已更新')

      needsMigration.value = true
      warning('请点击"同步资产"来移动现有资产到新路径')
    } else {
      error(result.error || '更新存储路径失败')
    }
  } catch (e: any) {
    error(e.message || '更新存储路径失败')
  }
}

function handleCancelEditPath() {
  tempStoragePath.value = storagePath.value
  isEditingPath.value = false
}

async function handleMigrateAssets() {
  if (!confirm('确定要同步所有资产到存储路径吗？\n\n这可能需要一些时间，取决于资产数量和大小。')) {
    return
  }

  isMigrating.value = true
  try {
    const api = await waitForAPI()
    const result = unwrapIpcResult<{ success: number; failed: number }>(await api.settings.migrateAssets())

    if (result.failed > 0) {
      warning(`同步完成：成功 ${result.success} 个，失败 ${result.failed} 个`)
    } else {
      success(`同步完成：成功 ${result.success} 个资产`)
    }

    await loadStorageStats()
  } catch (e: any) {
    error(e.message || '同步资产失败')
  } finally {
    isMigrating.value = false
    needsMigration.value = false
  }
}

async function handleBackup() {
  isBackingUp.value = true
  try {
    const api = await waitForAPI()
    const path = unwrapIpcResult<string | null>(await api.settings.backup())
    if (path) {
      success('数据库已备份')
    }
  } catch (e: any) {
    error(e.message || '备份失败')
  } finally {
    isBackingUp.value = false
  }
}

async function handleRestore() {
  if (!confirm('确定要恢复数据库吗？\n\n这将覆盖当前所有数据！')) {
    return
  }

  isRestoring.value = true
  try {
    const api = await waitForAPI()
    const result = unwrapIpcResult<boolean>(await api.settings.restore())
    if (result) {
      success('数据库已恢复，请重启应用')
    }
  } catch (e: any) {
    error(e.message || '恢复失败')
  } finally {
    isRestoring.value = false
  }
}

onMounted(async () => {
  await loadSettings()
  loading.value = false
})
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="flex items-center px-6 h-14 border-b border-[var(--color-border)] shrink-0 pr-[170px]">
      <h1 class="text-lg font-semibold text-[var(--color-text-primary)]">系统设置</h1>
    </div>

    <div class="flex items-center gap-1 px-6 h-11 border-b border-[var(--color-border)] shrink-0">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="flex items-center gap-1.5 px-3 h-8 rounded-md text-sm transition-colors"
        :class="
          activeTab === tab.key
            ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)] font-medium'
            : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
        "
        @click="activeTab = tab.key"
      >
        <component :is="tab.icon" class="w-4 h-4" />
        {{ tab.label }}
      </button>
    </div>

    <div v-if="loading" class="flex-1 flex items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
    <div v-else class="flex-1 overflow-auto p-6 max-w-2xl">
      <div v-if="activeTab === 'basic'" class="space-y-8">
        <section>
          <h2 class="text-base font-semibold text-[var(--color-text-primary)] mb-4">外观</h2>
          <div class="space-y-3">
            <label class="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">主题</label>
            <div class="flex gap-3">
              <button
                v-for="opt in themeOptions"
                :key="opt.value"
                class="flex items-center gap-2 px-4 py-3 rounded-lg border text-sm transition-colors"
                :class="
                  theme === opt.value
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                    : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-text-tertiary)]'
                "
                @click="handleThemeChange(opt.value)"
              >
                <component :is="opt.icon" class="w-4 h-4" />
                {{ opt.label }}
              </button>
            </div>
          </div>
        </section>

        <section>
          <h2 class="text-base font-semibold text-[var(--color-text-primary)] mb-4">存储</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                资产存储路径
              </label>
              <div class="flex items-center gap-2">
                <input
                  :value="isEditingPath ? tempStoragePath : storagePath"
                  type="text"
                  class="input-base flex-1"
                  :readonly="!isEditingPath"
                />
                <button
                  v-if="!isEditingPath"
                  class="btn-secondary flex items-center gap-1"
                  @click="handleSelectStoragePath"
                >
                  <FolderOpen class="w-4 h-4" />
                  选择
                </button>
                <template v-else>
                  <button class="btn-secondary" @click="handleCancelEditPath">
                    取消
                  </button>
                  <button class="btn-primary" @click="handleApplyStoragePath">
                    应用
                  </button>
                </template>
              </div>
            </div>

            <div class="p-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm text-[var(--color-text-secondary)]">存储使用量</p>
                  <p class="text-lg font-semibold text-[var(--color-text-primary)] mt-1">
                    {{ formattedFileSize }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="text-sm text-[var(--color-text-secondary)]">资产文件</p>
                  <p class="text-lg font-semibold text-[var(--color-text-primary)] mt-1">
                    {{ storageStats?.totalFiles ?? 0 }} 个
                  </p>
                </div>
              </div>
            </div>

            <div
              v-if="needsMigration"
              class="p-4 rounded-lg border border-yellow-500 bg-yellow-50 dark:bg-yellow-950/30"
            >
              <div class="flex items-start gap-2">
                <AlertCircle class="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                <div class="flex-1">
                  <p class="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                    需要同步资产
                  </p>
                  <p class="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                    点击下方按钮将所有资产文件移动到当前存储路径。
                  </p>
                </div>
              </div>
              <button
                class="mt-3 btn-primary flex items-center gap-1"
                :disabled="isMigrating"
                @click="handleMigrateAssets"
              >
                <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': isMigrating }" />
                {{ isMigrating ? '同步中...' : '同步资产' }}
              </button>
            </div>
          </div>
        </section>
      </div>

      <div v-if="activeTab === 'data'">
        <section>
          <div class="space-y-3">
            <div class="flex items-center justify-between p-4 rounded-lg border border-[var(--color-border)]">
              <div class="flex items-center gap-3">
                <Download class="w-5 h-5 text-[var(--color-text-secondary)]" />
                <div>
                  <p class="text-sm font-medium text-[var(--color-text-primary)]">备份数据库</p>
                  <p class="text-xs text-[var(--color-text-tertiary)]">将数据库加密导出为备份文件</p>
                </div>
              </div>
              <button
                class="btn-secondary"
                :disabled="isBackingUp"
                @click="handleBackup"
              >
                {{ isBackingUp ? '备份中...' : '备份' }}
              </button>
            </div>

            <div class="flex items-center justify-between p-4 rounded-lg border border-[var(--color-border)]">
              <div class="flex items-center gap-3">
                <Upload class="w-5 h-5 text-[var(--color-text-secondary)]" />
                <div>
                  <p class="text-sm font-medium text-[var(--color-text-primary)]">恢复数据库</p>
                  <p class="text-xs text-[var(--color-text-tertiary)]">从加密备份文件恢复数据</p>
                </div>
              </div>
              <button
                class="btn-secondary"
                :disabled="isRestoring"
                @click="handleRestore"
              >
                {{ isRestoring ? '恢复中...' : '恢复' }}
              </button>
            </div>

            <div class="p-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
              <div class="flex items-start gap-2">
                <Lock class="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0 mt-0.5" />
                <div>
                  <p class="text-xs text-[var(--color-text-secondary)]">
                    备份文件已加密保护，仅支持通过本应用恢复数据。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div v-if="activeTab === 'ai'">
        <AIProviderConfig />
      </div>

      <div v-if="activeTab === 'aiRoles'">
        <AIRoleConfig />
      </div>
    </div>

  </div>
</template>
