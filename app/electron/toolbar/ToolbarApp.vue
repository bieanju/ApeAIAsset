<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'

const api = () => (window as any).toolbarApi

const activeTab = ref<'prompts' | 'assets' | 'bookmarks'>('prompts')
const isCollapsed = ref(false)
const searchQuery = ref('')
const searchResults = ref<any[]>([])
const isSearching = ref(false)

const projects = ref<any[]>([])
const selectedProjectId = ref<string | null>(null)
const projectDetails = ref<any>(null)

// 直接用后端返回的 flatList，前端不用处理了！
const flattenedItems = computed(() => {
  return projectDetails.value?.flatList || []
})

function hasAnyPrompt(categories: any[] | undefined): boolean {
  if (!categories) return false
  for (const cat of categories) {
    if (cat.prompts && cat.prompts.length > 0) return true
    if (cat.children && cat.children.length > 0) {
      if (hasAnyPrompt(cat.children)) return true
    }
  }
  return false
}

const assets = ref<any[]>([])
const bookmarks = ref<any[]>([])
const presets = ref<any[]>([])

const toast = ref({ show: false, message: '', type: 'success' })
let toastTimer: any = null

function showToast(message: string, type = 'success') {
  toast.value = { show: true, message, type }
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value.show = false }, 2000)
}

async function copyText(text: string) {
  try {
    await api().clipboard.writeText(text)
    showToast('已复制到剪贴板')
  } catch { showToast('复制失败', 'error') }
}

async function getFullPromptContent(promptId: string): Promise<string | null> {
  try {
    const full = await api().prompt.getById(promptId)
    if (full?.latest_version_id) {
      const versions = await api().version.list(promptId)
      if (versions?.length > 0) {
        return versions[0].content
      }
    }
  } catch {
    console.error('Failed to get prompt content')
  }
  return null
}

async function handleCopyPrompt(prompt: any) {
  let content = prompt.content || null
  if (!content) {
    content = await getFullPromptContent(prompt.id)
  }
  
  if (content) {
    await copyText(content)
  } else {
    showToast('暂无内容', 'error')
  }
}

async function quickCreate(prompt: any) {
  let content = prompt.content || null
  if (!content && prompt.id) {
    content = await getFullPromptContent(prompt.id)
  }
  
  if (!content) {
    content = prompt.title || ''
  }
  
  try {
    const result = await api().toolbar.fillPlatformInput(content)
    if (result.success) showToast('已填充到输入框')
    else showToast('未找到输入框，请手动粘贴', 'error')
  } catch { 
    showToast('填充失败', 'error')
  }
}

async function loadProjects() {
  try {
    projects.value = await api().project.list() || []
    if (projects.value.length > 0 && !selectedProjectId.value) {
      selectedProjectId.value = projects.value[0].id
      await loadProjectDetails()
    }
  } catch (e) { console.error('Failed to load projects:', e) }
}

async function loadProjectDetails() {
  if (!selectedProjectId.value) return
  try {
    console.log('>>> loadProjectDetails 开始加载，项目ID:', selectedProjectId.value)
    const data = await api().project.getWithDetails(selectedProjectId.value)
    console.log('>>> 收到后端返回数据:', data)
    console.log('>>> 有 flatList 字段吗:', !!data?.flatList)
    console.log('>>> flatList 内容:', data?.flatList)
    
    projectDetails.value = data
    assets.value = await api().asset.listByProject(selectedProjectId.value) || []
  } catch (e) { console.error('Failed to load project details:', e) }
}

async function loadBookmarks() {
  try {
    bookmarks.value = await api().creationPlatform.listBookmarks() || []
    presets.value = await api().creationPlatform.listPresets() || []
  } catch (e) { console.error('Failed to load bookmarks:', e) }
}

let searchTimer: any = null
async function handleSearch() {
  if (searchTimer) clearTimeout(searchTimer)
  if (!searchQuery.value.trim()) {
    searchResults.value = []
    isSearching.value = false
    return
  }
  isSearching.value = true
  searchTimer = setTimeout(async () => {
    try {
      searchResults.value = await api().prompt.searchFullText(searchQuery.value, selectedProjectId.value || undefined) || []
    } catch (e) { console.error('Search failed:', e) }
    isSearching.value = false
  }, 300)
}

async function handleSelectProject(id: string) {
  selectedProjectId.value = id
  await loadProjectDetails()
}

async function handleCopyImage(asset: any) {
  try {
    await api().asset.copyImage(asset.id)
    showToast('图片已复制到剪贴板')
  } catch { showToast('复制图片失败', 'error') }
}

async function handleViewPromptAssets(promptId: string) {
  try {
    assets.value = await api().asset.listByPrompt(promptId) || []
    activeTab.value = 'assets'
  } catch (e) { console.error('Failed to load prompt assets:', e) }
}

async function handleViewAssetPrompt(assetId: string) {
  try {
    const result = await api().asset.getPromptByAsset(assetId)
    if (result) {
      await copyText(result.content || result.name)
    } else showToast('未找到关联提示词', 'error')
  } catch (e) { console.error('Failed to get prompt:', e) }
}

function formatSize(bytes: number) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function contentTypeLabel(type: string) {
  const map: Record<string, string> = { video: '视频', image: '图片', music: '音乐', novel: '小说' }
  return map[type] || type
}

function contentTypeColor(type: string) {
  const map: Record<string, string> = { video: '#8B5CF6', image: '#EC4899', music: '#14B8A6', novel: '#F97316' }
  return map[type] || '#6366F1'
}

function openLink(url: string) {
  window.open(url, '_blank')
}

onMounted(() => {
  loadProjects()
  loadBookmarks()
})
</script>

<template>
  <div class="toolbar-root" :class="{ collapsed: isCollapsed }">
    <div class="toolbar-header">
      <span class="toolbar-title" v-if="!isCollapsed">AI 工具箱</span>
      <button class="toolbar-toggle" @click="isCollapsed = !isCollapsed">
        {{ isCollapsed ? '◀' : '▶' }}
      </button>
    </div>

    <template v-if="!isCollapsed">
      <div class="toolbar-project">
        <select
          class="project-select"
          :value="selectedProjectId || ''"
          @change="handleSelectProject(($event.target as HTMLSelectElement).value)"
        >
          <option value="" disabled>选择项目</option>
          <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
      </div>

      <div class="toolbar-search">
        <input
          type="text"
          class="search-input"
          placeholder="搜索提示词..."
          v-model="searchQuery"
          @input="handleSearch"
        />
      </div>

      <div v-if="searchQuery.trim()" class="toolbar-panel">
        <div v-if="isSearching" class="panel-empty">搜索中...</div>
        <div v-else-if="searchResults.length === 0" class="panel-empty">未找到结果</div>
        <div v-else class="item-list">
          <div v-for="r in searchResults" :key="r.id" class="item-card">
            <div class="item-main">
              <div class="item-title">{{ r.title }}</div>
              <div class="item-meta">{{ r.projectName }} / {{ r.categoryName }}</div>
              <div v-if="r.content" class="item-preview">{{ r.content.substring(0, 100) }}...</div>
            </div>
            <div class="item-actions">
              <button class="action-btn copy" @click="copyText(r.content || r.title)">复制</button>
              <button class="action-btn create" @click="quickCreate(r)">创作</button>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="toolbar-tabs">
        <button :class="{ active: activeTab === 'prompts' }" @click="activeTab = 'prompts'">提示词</button>
        <button :class="{ active: activeTab === 'assets' }" @click="activeTab = 'assets'">资产</button>
        <button :class="{ active: activeTab === 'bookmarks' }" @click="activeTab = 'bookmarks'">收藏</button>
      </div>

      <div v-if="!searchQuery.trim()" class="toolbar-panel">
        <div v-if="activeTab === 'prompts'">
          <div v-if="!selectedProjectId" class="panel-empty">请先选择项目</div>
          <div v-else class="item-list">
            <!-- 调试区域 - 直接显示原始数据 -->
            <div style="background: #1a1a2e; color: #00ff00; padding: 8px; font-size: 10px; margin-bottom: 8px;">
              <div>=== 调试信息 ===</div>
              <div>项目ID: {{ selectedProjectId }}</div>
              <div>有 projectDetails: {{ !!projectDetails }}</div>
              <div>有 flatList: {{ !!projectDetails?.flatList }}</div>
              <div v-if="projectDetails?.flatList">flatList 数量: {{ projectDetails.flatList.length }}</div>
            </div>
            
            <!-- 直接用后端返回的 flatList 渲染！ -->
            <template v-for="item in flattenedItems" :key="`${item.type}-${item.id}`">
              <!-- 分类项 -->
              <div v-if="item.type === 'category'" class="category-group" :style="{ marginLeft: (item.level * 16) + 'px' }">
                <div class="category-label">
                  <span class="category-dot" :style="{ background: contentTypeColor(item.contentType) }"></span>
                  {{ item.name }} [L{{ item.level }}]
                </div>
              </div>
              
              <!-- 提示词项 -->
              <div v-else class="item-card" :style="{ marginLeft: (item.level * 16) + 'px' }">
                <div class="item-main">
                  <div class="item-title">{{ item.title }}</div>
                  <div v-if="item.contentPreview" class="item-preview">{{ item.contentPreview.substring(0, 80) }}...</div>
                </div>
                <div class="item-actions">
                  <button class="action-btn copy" @click="handleCopyPrompt(item)">复制</button>
                  <button class="action-btn create" @click="quickCreate(item)">创作</button>
                  <button class="action-btn link" @click="handleViewPromptAssets(item.id)">资产</button>
                </div>
              </div>
            </template>
            
            <!-- 检查是否有任何提示词 -->
            <div v-if="!hasAnyPrompt(projectDetails?.categories)" class="panel-empty">暂无提示词</div>
          </div>
        </div>

        <div v-if="activeTab === 'assets'">
          <div v-if="!selectedProjectId" class="panel-empty">请先选择项目</div>
          <div v-else-if="assets.length === 0" class="panel-empty">暂无资产</div>
          <div v-else class="item-list">
            <div v-for="a in assets" :key="a.id" class="item-card">
              <div class="item-main">
                <div class="item-title">{{ a.name }}</div>
                <div class="item-meta">
                  <span class="type-badge" :style="{ background: contentTypeColor(a.contentType) + '22', color: contentTypeColor(a.contentType) }">
                    {{ contentTypeLabel(a.contentType) }}
                  </span>
                  <span>{{ formatSize(a.fileSize) }}</span>
                </div>
              </div>
              <div class="item-actions">
                <button v-if="a.contentType === 'image'" class="action-btn copy" @click="handleCopyImage(a)">复制图</button>
                <button class="action-btn link" @click="handleViewAssetPrompt(a.id)">提示词</button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'bookmarks'">
          <div v-if="presets.length" class="category-group">
            <div class="category-label">平台</div>
            <div class="platform-grid">
              <div v-for="p in presets" :key="p.id" class="platform-card" @click="openLink(p.url)">
                <div class="platform-icon">{{ p.name.charAt(0) }}</div>
                <span>{{ p.name }}</span>
              </div>
            </div>
          </div>
          <div v-if="bookmarks.length" class="category-group">
            <div class="category-label">书签</div>
            <div class="item-list">
              <div v-for="b in bookmarks" :key="b.id" class="item-card" @click="openLink(b.url)">
                <div class="item-main">
                  <div class="item-title">{{ b.name }}</div>
                  <div class="item-meta">{{ b.url }}</div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="!presets.length && !bookmarks.length" class="panel-empty">暂无收藏</div>
        </div>
      </div>
    </template>

    <Transition name="toast">
      <div v-if="toast.show" class="toast" :class="toast.type">{{ toast.message }}</div>
    </Transition>
  </div>
</template>

<style>
@import './styles/toolbar.css';
</style>
