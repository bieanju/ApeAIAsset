<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useCreationBrowserStore } from '../../stores/creationBrowser'
import { useToast } from '../../composables/useToast'
import type { CreationPresetPlatform, CreationBrowserProfile, CreationBookmark } from '../../types'
import { unwrapIpcResult } from '../../utils/api'
import { Plus, Trash2, ExternalLink, Pencil, Star, Monitor } from 'lucide-vue-next'
import ConfirmDialog from '../common/ConfirmDialog.vue'
import EmptyState from '../common/EmptyState.vue'

const emit = defineEmits<{
  createProfile: []
}>()

const store = useCreationBrowserStore()
const { error } = useToast()

const customUrl = ref('')
const customUrlError = ref('')

const showPlatformDialog = ref(false)
const editingPlatform = ref<CreationPresetPlatform | null>(null)
const platformForm = ref({ name: '', url: '', icon: '' })

const showBookmarkDialog = ref(false)
const editingBookmark = ref<CreationBookmark | null>(null)
const bookmarkForm = ref({ name: '', url: '' })

const showDeleteConfirm = ref(false)
const deleteTarget = ref<{ type: 'platform' | 'bookmark'; id: string } | null>(null)

const showProfilePopover = ref(false)
const popoverPosition = ref({ x: 0, y: 0 })
const pendingPlatform = ref<{ url: string; name: string } | null>(null)

const platformPage = ref(1)
const platformPageSize = ref(20)

const pagedPlatforms = computed(() => {
  const start = (platformPage.value - 1) * platformPageSize.value
  return store.presetPlatforms.slice(start, start + platformPageSize.value)
})

const totalPlatformPages = computed(() => Math.ceil(store.presetPlatforms.length / platformPageSize.value))

const platformFormValid = computed(() => !!platformForm.value.name.trim() && !!platformForm.value.url.trim())

const bookmarkFormValid = computed(() => !!bookmarkForm.value.name.trim() && !!bookmarkForm.value.url.trim())

function getLastUsedProfileId(): string | null {
  try {
    return localStorage.getItem('lastUsedProfileId')
  } catch {
    return null
  }
}

function setLastUsedProfileId(id: string) {
  try {
    localStorage.setItem('lastUsedProfileId', id)
  } catch {}
}

function findProfileToUse(): CreationBrowserProfile | null {
  const lastId = getLastUsedProfileId()
  if (lastId) {
    const found = store.profiles.find((p) => p.id === lastId)
    if (found) return found
  }
  return store.profiles.length > 0 ? store.profiles[0] : null
}

async function initPlatformSelector() {
  try {
    await Promise.all([store.fetchPresetPlatforms(), store.fetchBookmarks(), store.fetchProfiles()])
  } catch (err: any) {
    error(err.message || '加载平台数据失败', { label: '重试', onClick: () => initPlatformSelector() })
  }
}

onMounted(initPlatformSelector)

function handlePlatformClick(platform: CreationPresetPlatform, event: MouseEvent) {
  if (store.profiles.length === 0) return
  if (store.profiles.length === 1) {
    openWithProfile(store.profiles[0], platform.url, platform.name)
    return
  }
  pendingPlatform.value = { url: platform.url, name: platform.name }
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  popoverPosition.value = { x: rect.left + rect.width / 2, y: rect.bottom + 8 }
  showProfilePopover.value = true
}

function handleBookmarkClick(bookmark: CreationBookmark, event: MouseEvent) {
  if (store.profiles.length === 0) return
  if (store.profiles.length === 1) {
    openWithProfile(store.profiles[0], bookmark.url, bookmark.name)
    return
  }
  pendingPlatform.value = { url: bookmark.url, name: bookmark.name }
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  popoverPosition.value = { x: rect.left + rect.width / 2, y: rect.bottom + 8 }
  showProfilePopover.value = true
}

async function openWithProfile(profile: CreationBrowserProfile, url: string, name: string) {
  setLastUsedProfileId(profile.id)
  showProfilePopover.value = false
  pendingPlatform.value = null
  try {
    await store.openBrowserWindow(profile.id, url, name)
  } catch (err: any) {
    error(err.message || '打开平台失败')
  }
}

function closeProfilePopover() {
  showProfilePopover.value = false
  pendingPlatform.value = null
}

async function handleOpenCustomUrl() {
  if (!customUrl.value.trim()) return
  if (store.profiles.length === 0) return
  const url = normalizeUrl(customUrl.value.trim())
  customUrl.value = ''
  customUrlError.value = ''
  const profile = findProfileToUse()
  if (profile) {
    await openWithProfile(profile, url, '自定义页面')
  }
}

function normalizeUrl(url: string): string {
  if (!url) return url
  if (!/^https?:\/\//i.test(url)) {
    return 'https://' + url
  }
  return url
}

function onCustomUrlBlur() {
  if (customUrl.value.trim() && !isValidUrl(customUrl.value.trim())) {
    customUrlError.value = '请输入有效的网址格式'
  } else {
    customUrlError.value = ''
  }
}

function isValidUrl(url: string): boolean {
  try {
    const normalized = /^https?:\/\//i.test(url) ? url : 'https://' + url
    new URL(normalized)
    return true
  } catch {
    return false
  }
}

function openAddPlatformDialog() {
  editingPlatform.value = null
  platformForm.value = { name: '', url: '', icon: '' }
  showPlatformDialog.value = true
}

function openEditPlatformDialog(platform: CreationPresetPlatform) {
  editingPlatform.value = platform
  platformForm.value = { name: platform.name, url: platform.url, icon: platform.icon || '' }
  showPlatformDialog.value = true
}

async function handleSavePlatform() {
  if (!platformFormValid.value) return
  try {
    if (editingPlatform.value) {
      await store.updatePresetPlatform(editingPlatform.value.id, {
        name: platformForm.value.name,
        url: platformForm.value.url,
        icon: platformForm.value.icon || undefined,
      })
    } else {
      await store.createPresetPlatform({
        name: platformForm.value.name,
        url: platformForm.value.url,
        icon: platformForm.value.icon || undefined,
        sortOrder: store.presetPlatforms.length,
      })
    }
    showPlatformDialog.value = false
  } catch (err: any) {
    error(err.message || '保存平台失败')
  }
}

function requestDeletePlatform(id: string) {
  deleteTarget.value = { type: 'platform', id }
  showDeleteConfirm.value = true
}

function requestDeleteBookmark(id: string) {
  deleteTarget.value = { type: 'bookmark', id }
  showDeleteConfirm.value = true
}

async function handleConfirmDelete() {
  if (!deleteTarget.value) return
  try {
    if (deleteTarget.value.type === 'platform') {
      await store.deletePresetPlatform(deleteTarget.value.id)
      if (platformPage.value > totalPlatformPages.value && totalPlatformPages.value > 0) {
        platformPage.value = totalPlatformPages.value
      }
    } else {
      await store.deleteBookmark(deleteTarget.value.id)
    }
  } catch (err: any) {
    error(err.message || '删除失败')
  }
  showDeleteConfirm.value = false
  deleteTarget.value = null
}

function openAddBookmarkDialog() {
  editingBookmark.value = null
  bookmarkForm.value = { name: '', url: '' }
  showBookmarkDialog.value = true
}

function openEditBookmarkDialog(bookmark: CreationBookmark) {
  editingBookmark.value = bookmark
  bookmarkForm.value = { name: bookmark.name, url: bookmark.url }
  showBookmarkDialog.value = true
}

async function handleSaveBookmark() {
  if (!bookmarkFormValid.value) return
  try {
    if (editingBookmark.value) {
      await store.deleteBookmark(editingBookmark.value.id)
      await store.createBookmark({ name: bookmarkForm.value.name, url: bookmarkForm.value.url })
    } else {
      await store.createBookmark({ name: bookmarkForm.value.name, url: bookmarkForm.value.url })
    }
    showBookmarkDialog.value = false
  } catch (err: any) {
    error(err.message || '保存收藏失败')
  }
}

function getPlatformIconUrl(icon: string | undefined) {
  if (!icon) return ''
  if (icon.startsWith('data:') || icon.startsWith('http') || icon.startsWith('file://')) return icon
  return `file://${icon.replace(/\\/g, '/')}`
}

const iconPreviewUrl = computed(() => {
  if (!platformForm.value.icon) return ''
  if (platformForm.value.icon.startsWith('data:') || platformForm.value.icon.startsWith('http')) {
    return platformForm.value.icon
  }
  return `file://${platformForm.value.icon.replace(/\\/g, '/')}`
})

async function handleUploadIcon() {
  try {
    const api = (window as any).api
    if (!api) return
    const result = unwrapIpcResult<{ canceled: boolean; filePaths: string[] }>(await api.dialog.openImageFile())
    if (result.canceled || !result.filePaths?.length) return
    const filePath = result.filePaths[0]
    const savedPath = await store.uploadPlatformIcon(filePath)
    platformForm.value.icon = savedPath
  } catch (err: any) {
    error(err.message || '上传图标失败')
  }
}

onUnmounted(() => {
  showProfilePopover.value = false
  showPlatformDialog.value = false
  showBookmarkDialog.value = false
  showDeleteConfirm.value = false
})
</script>

<template>
  <div class="platform-selector">
    <div v-if="store.loading" class="flex items-center justify-center py-16">
      <svg class="w-8 h-8 animate-spin text-[var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
    </div>

    <template v-else>
      <div class="section-header">
        <h3>常用平台</h3>
      </div>

      <div v-if="store.profiles.length === 0 && store.presetPlatforms.length === 0">
        <EmptyState
          title="开始使用创作台"
          description="请先创建浏览器配置，然后添加常用平台快速访问"
          actionLabel="创建配置"
          @action="emit('createProfile')"
        >
          <template #icon>
            <Monitor class="w-8 h-8 text-[var(--color-text-tertiary)]" />
          </template>
        </EmptyState>
      </div>

      <template v-else>
        <div v-if="store.profiles.length === 0" class="no-profile-hint">
          <p>请先创建浏览器配置才能打开平台</p>
          <button class="btn-primary" @click="emit('createProfile')">创建配置</button>
        </div>

        <div class="platform-grid">
          <button
            v-for="platform in pagedPlatforms"
            :key="platform.id"
            class="platform-card"
            @click="handlePlatformClick(platform, $event)"
          >
            <div class="platform-icon">
              <img v-if="platform.icon" :src="getPlatformIconUrl(platform.icon)" class="platform-img" />
              <span v-else>{{ platform.name.charAt(0) }}</span>
            </div>
            <span class="platform-name">{{ platform.name }}</span>
            <div class="card-actions" @click.stop>
              <button class="action-btn" @click="openEditPlatformDialog(platform)">
                <Pencil class="w-4 h-4" />
              </button>
              <button class="action-btn danger" @click="requestDeletePlatform(platform.id)">
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </button>

          <button class="platform-card add-card" @click="openAddPlatformDialog">
            <Plus class="w-8 h-8 text-[var(--color-text-tertiary)]" />
            <span class="platform-name">添加平台</span>
          </button>
        </div>

        <div v-if="totalPlatformPages > 1" class="pagination">
          <button class="btn-secondary pagination-btn" :disabled="platformPage <= 1" @click="platformPage--">上一页</button>
          <span class="page-info">{{ platformPage }} / {{ totalPlatformPages }}</span>
          <button class="btn-secondary pagination-btn" :disabled="platformPage >= totalPlatformPages" @click="platformPage++">下一页</button>
        </div>
      </template>

      <div class="section-header mt-6">
        <h3>自定义访问</h3>
      </div>

      <div class="custom-url-section">
        <div class="custom-url-input-wrap">
          <input
            v-model="customUrl"
            type="text"
            class="input-base"
            placeholder="输入网址，例如：www.doubao.com"
            :class="{ 'border-[var(--color-error)]': customUrlError }"
            @keypress.enter="handleOpenCustomUrl"
            @blur="onCustomUrlBlur"
          />
          <p v-if="customUrlError" class="field-error">{{ customUrlError }}</p>
        </div>
        <button class="btn-primary" :disabled="!customUrl.trim() || store.profiles.length === 0" @click="handleOpenCustomUrl">
          <ExternalLink class="w-4 h-4" />
          打开
        </button>
      </div>

      <div class="section-header mt-6">
        <h3>收藏夹</h3>
        <button class="btn-secondary" @click="openAddBookmarkDialog">
          <Plus class="w-3.5 h-3.5" />
          收藏
        </button>
      </div>

      <div v-if="store.bookmarks.length === 0" class="mt-2">
        <EmptyState
          title="暂无收藏"
          description="收藏常用网址，方便快速访问"
          actionLabel="添加收藏"
          @action="openAddBookmarkDialog"
        >
          <template #icon>
            <Star class="w-8 h-8 text-[var(--color-text-tertiary)]" />
          </template>
        </EmptyState>
      </div>

      <div v-else class="bookmark-list">
        <div v-for="bookmark in store.bookmarks" :key="bookmark.id" class="bookmark-item">
          <button class="bookmark-link" @click="handleBookmarkClick(bookmark, $event)">
            <ExternalLink class="w-4 h-4" />
            <span>{{ bookmark.name }}</span>
          </button>
          <div class="bookmark-actions">
            <button class="btn-icon" @click="openEditBookmarkDialog(bookmark)">
              <Pencil class="w-4 h-4" />
            </button>
            <button class="btn-icon bookmark-delete-btn" @click="requestDeleteBookmark(bookmark.id)">
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </template>

    <Teleport to="body">
      <div
        v-if="showProfilePopover"
        class="popover-overlay"
        @click.self="closeProfilePopover"
        @keydown.esc="closeProfilePopover"
      >
        <div
          class="profile-popover"
          :style="{ left: popoverPosition.x + 'px', top: popoverPosition.y + 'px' }"
          @keydown.esc="closeProfilePopover"
        >
          <div class="popover-title">选择配置环境</div>
          <div class="popover-list">
            <button
              v-for="profile in store.profiles"
              :key="profile.id"
              class="popover-item"
              :class="{ active: profile.id === getLastUsedProfileId() }"
              @click="pendingPlatform && openWithProfile(profile, pendingPlatform.url, pendingPlatform.name)"
            >
              <Monitor class="w-4 h-4" />
              <span class="popover-item-name">{{ profile.name }}</span>
              <span v-if="profile.id === getLastUsedProfileId()" class="popover-item-badge">上次使用</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <div
        v-if="showPlatformDialog"
        class="dialog-overlay"
        @click.self="showPlatformDialog = false"
        @keydown.esc="showPlatformDialog = false"
      >
        <div class="dialog" @keydown.esc="showPlatformDialog = false">
          <div class="dialog-header">
            <h3>{{ editingPlatform ? '编辑平台' : '添加平台' }}</h3>
            <button class="btn-icon" @click="showPlatformDialog = false">
              <span class="text-lg leading-none">&times;</span>
            </button>
          </div>
          <div class="dialog-body">
            <div class="form-group">
              <label>平台名称 <span class="required-star">*</span></label>
              <input v-model="platformForm.name" type="text" class="input-base" placeholder="例如：豆包" />
            </div>
            <div class="form-group">
              <label>平台地址 <span class="required-star">*</span></label>
              <input v-model="platformForm.url" type="text" class="input-base" placeholder="https://..." />
            </div>
            <div class="form-group">
              <label>平台Logo图（可选）</label>
              <div class="icon-upload-row">
                <button class="btn-secondary" @click="handleUploadIcon">
                  <Plus class="w-3.5 h-3.5" />
                  上传图片
                </button>
                <button v-if="platformForm.icon" class="btn-danger" @click="platformForm.icon = ''">
                  <Trash2 class="w-3.5 h-3.5" />
                  移除
                </button>
              </div>
            </div>
            <div v-if="platformForm.icon" class="icon-preview">
              <img :src="iconPreviewUrl" alt="预览" class="w-10 h-10 rounded-lg object-contain border border-[var(--color-border)]" />
              <span class="text-xs text-[var(--color-text-tertiary)]">Logo预览</span>
            </div>
          </div>
          <div class="dialog-footer">
            <button class="btn-secondary" @click="showPlatformDialog = false">取消</button>
            <button class="btn-primary" :disabled="!platformFormValid" @click="handleSavePlatform">{{ editingPlatform ? '保存' : '添加' }}</button>
          </div>
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <div
        v-if="showBookmarkDialog"
        class="dialog-overlay"
        @click.self="showBookmarkDialog = false"
        @keydown.esc="showBookmarkDialog = false"
      >
        <div class="dialog" @keydown.esc="showBookmarkDialog = false">
          <div class="dialog-header">
            <h3>{{ editingBookmark ? '编辑收藏' : '添加收藏' }}</h3>
            <button class="btn-icon" @click="showBookmarkDialog = false">
              <span class="text-lg leading-none">&times;</span>
            </button>
          </div>
          <div class="dialog-body">
            <div class="form-group">
              <label>名称 <span class="required-star">*</span></label>
              <input v-model="bookmarkForm.name" type="text" class="input-base" placeholder="例如：豆包" />
            </div>
            <div class="form-group">
              <label>网址 <span class="required-star">*</span></label>
              <input v-model="bookmarkForm.url" type="text" class="input-base" placeholder="https://..." />
            </div>
          </div>
          <div class="dialog-footer">
            <button class="btn-secondary" @click="showBookmarkDialog = false">取消</button>
            <button class="btn-primary" :disabled="!bookmarkFormValid" @click="handleSaveBookmark">{{ editingBookmark ? '保存' : '添加' }}</button>
          </div>
        </div>
      </div>
    </Teleport>

    <ConfirmDialog
      v-if="showDeleteConfirm"
      title="确认删除"
      :confirmDanger="true"
      confirmLabel="删除"
      @confirm="handleConfirmDelete"
      @cancel="showDeleteConfirm = false; deleteTarget = null"
    >
      <p>{{ deleteTarget?.type === 'platform' ? '确定删除此平台？此操作不可撤销。' : '确定删除此收藏？此操作不可撤销。' }}</p>
    </ConfirmDialog>
  </div>
</template>

<style scoped>
.platform-selector {
  padding: 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-header h3 {
  font-size: 16px;
  font-weight: 600;
}

.platform-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 10px;
}

.platform-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 14px 8px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
  cursor: pointer;
  transition: all 0.15s ease;
}

.platform-card:hover {
  border-color: var(--color-primary);
  background: var(--color-surface-raised);
}

.platform-card:hover .card-actions {
  opacity: 1;
}

.platform-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 16px;
  overflow: hidden;
}

.platform-img {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  object-fit: contain;
}

.platform-name {
  font-size: 13px;
  font-weight: 500;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}

.card-actions {
  position: absolute;
  top: 4px;
  right: 4px;
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.15s;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  border: none;
  background: var(--color-surface-raised);
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: all 0.15s;
}

.action-btn:hover {
  background: var(--color-primary-light);
  color: var(--color-primary);
}

.action-btn.danger:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.add-card {
  border-style: dashed;
  border-color: var(--color-border);
  background: transparent;
}

.add-card:hover {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
}

.no-profile-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px;
  margin-bottom: 16px;
  border: 1px dashed var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
  text-align: center;
}

.no-profile-hint p {
  font-size: 13px;
  color: var(--color-text-secondary);
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
}

.pagination-btn {
  height: auto;
  padding: 4px 12px;
  font-size: 12px;
}

.page-info {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.custom-url-section {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}

.custom-url-input-wrap {
  flex: 1;
}

.field-error {
  font-size: 12px;
  color: var(--color-error);
  margin-top: 4px;
}

.bookmark-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.bookmark-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-surface);
}

.bookmark-link {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: var(--color-primary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.bookmark-actions {
  display: flex;
  gap: 2px;
}

.bookmark-delete-btn {
  color: var(--color-text-tertiary);
}

.bookmark-delete-btn:hover {
  color: var(--color-error);
  background: var(--color-error-light);
}

.icon-upload-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

.popover-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-overlay);
}

.profile-popover {
  position: fixed;
  z-index: var(--z-dropdown);
  min-width: 200px;
  background: var(--color-surface-raised);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  box-shadow: var(--shadow-lg);
  transform: translateX(-50%);
  overflow: hidden;
}

.popover-title {
  padding: 10px 14px;
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text-tertiary);
  border-bottom: 1px solid var(--color-border);
}

.popover-list {
  padding: 4px;
}

.popover-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: 4px;
  background: none;
  color: var(--color-text-primary);
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s;
}

.popover-item:hover {
  background: var(--color-primary-light);
  color: var(--color-primary);
}

.popover-item.active {
  background: var(--color-primary-light);
}

.popover-item-name {
  flex: 1;
  text-align: left;
}

.popover-item-badge {
  font-size: 11px;
  color: var(--color-primary);
  background: var(--color-primary-light);
  padding: 1px 6px;
  border-radius: 4px;
}

.dialog {
  background: var(--color-bg);
  border-radius: 12px;
  width: 90%;
  max-width: 480px;
  box-shadow: var(--shadow-xl);
  border: 1px solid var(--color-border);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid var(--color-border);
}

.dialog-header h3 {
  font-size: 16px;
  font-weight: 600;
}

.dialog-body {
  padding: 16px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 16px;
  border-top: 1px solid var(--color-border);
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 6px;
  color: var(--color-text-secondary);
}

.required-star {
  color: var(--color-error);
}

.mt-6 {
  margin-top: 24px;
}
</style>
