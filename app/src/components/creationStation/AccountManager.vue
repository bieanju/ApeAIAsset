<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useCreationBrowserStore } from '../../stores/creationBrowser'
import { useToast } from '../../composables/useToast'
import { Plus, Play, Trash2, Pencil, ChevronDown, ChevronRight, Users } from 'lucide-vue-next'
import ConfirmDialog from '../common/ConfirmDialog.vue'
import EmptyState from '../common/EmptyState.vue'
import LoadingSpinner from '../common/LoadingSpinner.vue'
import type { CreationAccount } from '../../types'

const store = useCreationBrowserStore()
const { error } = useToast()

const showCreateProfileDialog = ref(false)
const newProfileName = ref('')

const showRenameProfileDialog = ref(false)
const renameProfileId = ref('')
const renameProfileName = ref('')

const showAccountDialog = ref(false)
const editingAccount = ref<CreationAccount | null>(null)
const accountForm = ref({
  platform: '',
  accountName: '',
  profileId: '',
  remarks: '',
})

const showDeleteProfileDialog = ref(false)
const deletingProfileId = ref('')
const deletingProfileName = ref('')

const showDeleteAccountDialog = ref(false)
const deletingAccountId = ref('')

const expandedProfiles = ref<Set<string>>(new Set())

const accountFormValid = computed(() => {
  const f = accountForm.value
  return !!f.platform && !!f.accountName && !!f.profileId
})

async function initAccountManager() {
  try {
    await Promise.all([
      store.fetchProfiles(),
      store.fetchAccounts(),
      store.fetchPresetPlatforms(),
    ])
  } catch (err: any) {
    error(err.message || '初始化失败', { label: '重试', onClick: () => initAccountManager() })
  }
}

onMounted(initAccountManager)

function getPlatformUrl(platformId: string): string {
  const preset = store.presetPlatforms.find((p) => p.id === platformId)
  return preset ? preset.url : ''
}

function getProfileAccounts(profileId: string): CreationAccount[] {
  return store.accounts.filter((a) => a.profileId === profileId)
}

function toggleProfileExpand(profileId: string) {
  if (expandedProfiles.value.has(profileId)) {
    expandedProfiles.value.delete(profileId)
  } else {
    expandedProfiles.value.add(profileId)
  }
}

function openCreateProfileDialog() {
  newProfileName.value = ''
  showCreateProfileDialog.value = true
}

async function handleCreateProfile() {
  if (!newProfileName.value.trim()) return
  try {
    await store.createProfile(newProfileName.value)
    newProfileName.value = ''
    showCreateProfileDialog.value = false
  } catch (err: any) {
    error(err.message || '创建配置失败')
  }
}

function openRenameProfileDialog(id: string, name: string) {
  renameProfileId.value = id
  renameProfileName.value = name
  showRenameProfileDialog.value = true
}

async function handleRenameProfile() {
  if (!renameProfileName.value.trim()) return
  try {
    await store.updateProfile(renameProfileId.value, renameProfileName.value)
    showRenameProfileDialog.value = false
  } catch (err: any) {
    error(err.message || '重命名配置失败')
  }
}

function openDeleteProfileDialog(id: string, name: string) {
  deletingProfileId.value = id
  deletingProfileName.value = name
  showDeleteProfileDialog.value = true
}

async function handleDeleteProfile() {
  try {
    await store.deleteProfile(deletingProfileId.value)
    showDeleteProfileDialog.value = false
  } catch (err: any) {
    error(err.message || '删除配置失败')
  }
}

function openCreateAccountDialog(profileId?: string) {
  editingAccount.value = null
  accountForm.value = {
    platform: '',
    accountName: '',
    profileId: profileId || '',
    remarks: '',
  }
  showAccountDialog.value = true
}

function openEditAccountDialog(account: CreationAccount) {
  editingAccount.value = account
  accountForm.value = {
    platform: account.platform,
    accountName: account.accountName,
    profileId: account.profileId,
    remarks: account.remarks || '',
  }
  showAccountDialog.value = true
}

async function handleSaveAccount() {
  if (!accountFormValid.value) return
  const f = accountForm.value
  const preset = store.presetPlatforms.find((p) => p.id === f.platform)
  const platformName = preset ? preset.name : f.platform
  try {
    if (editingAccount.value) {
      await store.updateAccount(editingAccount.value.id, {
        platform: f.platform,
        platformName,
        accountName: f.accountName,
        profileId: f.profileId,
        remarks: f.remarks || undefined,
      })
    } else {
      await store.createAccount({
        platform: f.platform,
        platformName,
        accountName: f.accountName,
        profileId: f.profileId,
        remarks: f.remarks || undefined,
      })
    }
    showAccountDialog.value = false
  } catch (err: any) {
    error(err.message || '保存账号失败')
  }
}

function openDeleteAccountDialog(id: string) {
  deletingAccountId.value = id
  showDeleteAccountDialog.value = true
}

async function handleDeleteAccount() {
  try {
    await store.deleteAccount(deletingAccountId.value)
    showDeleteAccountDialog.value = false
  } catch (err: any) {
    error(err.message || '删除账号失败')
  }
}

async function handleOpenBrowser(profileId: string, url: string, profileName?: string, accountId?: string) {
  try {
    await store.openBrowserWindow(profileId, url || 'about:blank', profileName, accountId)
  } catch (err: any) {
    error(err.message || '打开浏览器失败')
  }
}

defineExpose({ openCreateProfileDialog })
</script>

<template>
  <div class="account-manager">
    <div class="section-header">
      <h3>账号管理</h3>
      <button class="btn-primary" @click="openCreateProfileDialog">
        <Plus class="w-3.5 h-3.5" />
        新建配置
      </button>
    </div>

    <LoadingSpinner v-if="store.loading" size="lg" />

    <EmptyState
      v-else-if="store.profiles.length === 0"
      title="暂无浏览器配置"
      description="创建一个浏览器配置来开始管理你的账号"
      action-label="新建配置"
      @action="openCreateProfileDialog"
    >
      <template #icon>
        <Users class="w-8 h-8 text-[var(--color-text-tertiary)]" />
      </template>
    </EmptyState>

    <div v-else class="profile-list">
      <div v-for="profile in store.profiles" :key="profile.id" class="profile-card">
        <div class="profile-header" @click="toggleProfileExpand(profile.id)">
          <div class="profile-header-left">
            <component :is="expandedProfiles.has(profile.id) ? ChevronDown : ChevronRight" class="w-4 h-4 text-[var(--color-text-tertiary)]" />
            <h4>{{ profile.name }}</h4>
            <span class="account-count">{{ getProfileAccounts(profile.id).length }} 个账号</span>
          </div>
          <div class="profile-actions" @click.stop>
            <button class="btn-icon h-7 w-7" @click="openRenameProfileDialog(profile.id, profile.name)">
              <Pencil class="w-3.5 h-3.5" />
            </button>
            <button class="btn-icon h-7 w-7 text-[var(--color-error)]" @click="openDeleteProfileDialog(profile.id, profile.name)">
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div v-if="expandedProfiles.has(profile.id)" class="profile-accounts">
          <div
            v-for="account in getProfileAccounts(profile.id)"
            :key="account.id"
            class="account-item"
          >
            <div class="account-info">
              <span class="account-platform">{{ account.platformName }}</span>
              <span class="account-name">{{ account.accountName }}</span>
            </div>
            <div class="account-actions">
              <button
                class="btn-icon h-7 w-7"
                @click="handleOpenBrowser(profile.id, getPlatformUrl(account.platform), account.accountName, account.id)"
              >
                <Play class="w-3.5 h-3.5" />
              </button>
              <button class="btn-icon h-7 w-7" @click="openEditAccountDialog(account)">
                <Pencil class="w-3.5 h-3.5" />
              </button>
              <button class="btn-icon h-7 w-7 text-[var(--color-error)]" @click="openDeleteAccountDialog(account.id)">
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div v-if="getProfileAccounts(profile.id).length === 0" class="empty-hint">
            暂无账号
          </div>

          <button class="add-account-btn" @click="openCreateAccountDialog(profile.id)">
            <Plus class="w-3.5 h-3.5" />
            添加账号
          </button>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showCreateProfileDialog"
        class="dialog-overlay"
        @click.self="showCreateProfileDialog = false"
        @keydown.esc="showCreateProfileDialog = false"
      >
        <div class="w-[400px] bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)]">
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">新建浏览器配置</h2>
          </div>
          <div class="p-6">
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                配置名称 <span class="text-[var(--color-error)]">*</span>
              </label>
              <input v-model="newProfileName" type="text" placeholder="例如：账号1" class="input-base" autofocus />
            </div>
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)]">
            <button class="btn-secondary" @click="showCreateProfileDialog = false">取消</button>
            <button class="btn-primary" :disabled="!newProfileName.trim()" @click="handleCreateProfile">创建</button>
          </div>
        </div>
      </div>

      <div
        v-if="showRenameProfileDialog"
        class="dialog-overlay"
        @click.self="showRenameProfileDialog = false"
        @keydown.esc="showRenameProfileDialog = false"
      >
        <div class="w-[400px] bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)]">
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">重命名配置</h2>
          </div>
          <div class="p-6">
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                配置名称 <span class="text-[var(--color-error)]">*</span>
              </label>
              <input v-model="renameProfileName" type="text" class="input-base" @keydown.enter="handleRenameProfile" autofocus />
            </div>
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)]">
            <button class="btn-secondary" @click="showRenameProfileDialog = false">取消</button>
            <button class="btn-primary" :disabled="!renameProfileName.trim()" @click="handleRenameProfile">确认</button>
          </div>
        </div>
      </div>

      <div
        v-if="showAccountDialog"
        class="dialog-overlay"
        @click.self="showAccountDialog = false"
        @keydown.esc="showAccountDialog = false"
      >
        <div class="w-[400px] bg-[var(--color-bg)] rounded-xl shadow-xl border border-[var(--color-border)]">
          <div class="flex items-center h-14 px-6 border-b border-[var(--color-border)]">
            <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">{{ editingAccount ? '编辑账号' : '添加账号' }}</h2>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                平台 <span class="text-[var(--color-error)]">*</span>
              </label>
              <select v-model="accountForm.platform" class="input-base">
                <option value="">选择平台</option>
                <option v-for="p in store.presetPlatforms" :key="p.id" :value="p.id">
                  {{ p.name }} ({{ p.url }})
                </option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                账号标识 <span class="text-[var(--color-error)]">*</span>
              </label>
              <input v-model="accountForm.accountName" type="text" placeholder="例如：账号A" class="input-base" />
            </div>
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                关联配置 <span class="text-[var(--color-error)]">*</span>
              </label>
              <select v-model="accountForm.profileId" class="input-base">
                <option value="">选择配置</option>
                <option v-for="profile in store.profiles" :key="profile.id" :value="profile.id">
                  {{ profile.name }}
                </option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                备注（可选）
              </label>
              <input v-model="accountForm.remarks" type="text" placeholder="备注信息" class="input-base" />
            </div>
          </div>
          <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)]">
            <button class="btn-secondary" @click="showAccountDialog = false">取消</button>
            <button class="btn-primary" :disabled="!accountFormValid" @click="handleSaveAccount">
              {{ editingAccount ? '保存' : '添加' }}
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        v-if="showDeleteProfileDialog"
        :title="`删除配置: ${deletingProfileName}`"
        confirm-label="删除"
        :confirm-danger="true"
        @confirm="handleDeleteProfile"
        @cancel="showDeleteProfileDialog = false"
      >
        <p class="text-sm text-[var(--color-text-secondary)]">
          确定删除配置「{{ deletingProfileName }}」？该配置下的账号也将无法使用。
        </p>
      </ConfirmDialog>

      <ConfirmDialog
        v-if="showDeleteAccountDialog"
        title="删除账号"
        confirm-label="删除"
        :confirm-danger="true"
        @confirm="handleDeleteAccount"
        @cancel="showDeleteAccountDialog = false"
      >
        <p class="text-sm text-[var(--color-text-secondary)]">
          确定要删除此账号吗？此操作不可恢复。
        </p>
      </ConfirmDialog>
    </Teleport>
  </div>
</template>

<style scoped>
.account-manager {
  padding: 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h3 {
  font-size: 16px;
  font-weight: 600;
}

.profile-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.profile-card {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
  overflow: hidden;
}

.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  cursor: pointer;
  user-select: none;
  transition: background 0.15s;
}

.profile-header:hover {
  background: var(--color-surface-raised);
}

.profile-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.profile-header-left h4 {
  font-size: 14px;
  font-weight: 500;
}

.account-count {
  font-size: 12px;
  color: var(--color-text-tertiary);
}

.profile-actions {
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.15s;
}

.profile-header:hover .profile-actions {
  opacity: 1;
}

.profile-accounts {
  padding: 0 12px 12px;
  border-top: 1px solid var(--color-border);
}

.account-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  border-radius: 6px;
  background: var(--color-bg);
  margin-top: 8px;
}

.account-info {
  display: flex;
  gap: 8px;
  align-items: center;
}

.account-platform {
  font-weight: 500;
  font-size: 13px;
  color: var(--color-primary);
}

.account-name {
  font-size: 13px;
  color: var(--color-text-secondary);
}

.account-actions {
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.15s;
}

.account-item:hover .account-actions {
  opacity: 1;
}

.empty-hint {
  color: var(--color-text-tertiary);
  font-size: 13px;
  padding: 12px 8px;
  text-align: center;
}

.add-account-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 8px;
  margin-top: 8px;
  border: 1px dashed var(--color-border);
  border-radius: 6px;
  background: transparent;
  color: var(--color-text-secondary);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
}

.add-account-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
  background: var(--color-primary-light);
}
</style>
