<script setup lang="ts">
import { ref } from 'vue'
import { FolderKanban, FileText, Image, History, GripVertical } from 'lucide-vue-next'

const isCollapsed = ref(false)
const activeTab = ref<'projects' | 'prompts' | 'assets' | 'history'>('projects')

const position = ref({ right: 20, top: '50%' })
</script>

<template>
  <div
    class="floating-toolbar"
    :class="{ collapsed: isCollapsed }"
    :style="{ right: position.right + 'px', top: position.top }"
  >
    <div class="toolbar-header">
      <div class="drag-handle">
        <GripVertical class="w-4 h-4" />
      </div>
      <button class="toggle-btn" @click="isCollapsed = !isCollapsed">
        {{ isCollapsed ? '→' : '←' }}
      </button>
    </div>

    <div v-if="!isCollapsed" class="toolbar-content">
      <div class="tabs">
        <button
          :class="{ active: activeTab === 'projects' }"
          @click="activeTab = 'projects'"
        >
          <FolderKanban class="w-4 h-4" />
          <span>项目</span>
        </button>
        <button
          :class="{ active: activeTab === 'prompts' }"
          @click="activeTab = 'prompts'"
        >
          <FileText class="w-4 h-4" />
          <span>提示词</span>
        </button>
        <button
          :class="{ active: activeTab === 'assets' }"
          @click="activeTab = 'assets'"
        >
          <Image class="w-4 h-4" />
          <span>资产</span>
        </button>
        <button
          :class="{ active: activeTab === 'history' }"
          @click="activeTab = 'history'"
        >
          <History class="w-4 h-4" />
          <span>历史</span>
        </button>
      </div>

      <div class="panel">
        <div class="panel-content">
          <div class="empty-state">
            <p class="text-sm text-gray-500">功能开发中...</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.floating-toolbar {
  position: fixed;
  transform: translateY(-50%);
  width: 320px;
  max-height: 80vh;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  z-index: 99999;
  overflow: hidden;
  transition: width 0.2s ease;
}

.floating-toolbar.collapsed {
  width: 56px;
}

.toolbar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: var(--color-surface-raised);
  border-bottom: 1px solid var(--color-border);
}

.drag-handle {
  cursor: grab;
  color: var(--color-text-tertiary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.toggle-btn {
  background: none;
  border: none;
  color: var(--color-text-secondary);
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
}

.toggle-btn:hover {
  background: var(--color-surface-raised);
}

.toolbar-content {
  display: flex;
  flex-direction: column;
  height: calc(80vh - 56px);
}

.tabs {
  display: flex;
  border-bottom: 1px solid var(--color-border);
}

.tabs button {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 8px;
  background: none;
  border: none;
  color: var(--color-text-secondary);
  cursor: pointer;
  font-size: 12px;
  transition: all 0.15s ease;
}

.tabs button:hover {
  background: var(--color-surface-raised);
}

.tabs button.active {
  color: var(--color-primary);
  border-bottom: 2px solid var(--color-primary);
  margin-bottom: -1px;
}

.panel {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.panel-content {
  height: 100%;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 8px;
  text-align: center;
  color: var(--color-text-tertiary);
}

.empty-state p {
  margin: 0;
}

.text-sm {
  font-size: 13px;
}

.text-gray-500 {
  color: var(--color-text-tertiary);
}
</style>
