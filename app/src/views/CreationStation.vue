<script setup lang="ts">
import { ref } from 'vue'
import AccountManager from '../components/creationStation/AccountManager.vue'
import PlatformSelector from '../components/creationStation/PlatformSelector.vue'
import HeaderAnimation from '../components/creationStation/HeaderAnimation.vue'
import { Snail } from 'lucide-vue-next'

const accountManagerRef = ref<InstanceType<typeof AccountManager> | null>(null)

function handleCreateProfile() {
  accountManagerRef.value?.openCreateProfileDialog()
}
</script>

<template>
  <div class="creation-station">
    <div class="page-header">
      <div class="header-title">
        <Snail class="w-8 h-8 text-indigo-500" />
        <h1>AI创作台</h1>
      </div>
      <p class="header-desc">AI创作平台模块，内置指纹浏览器，实现多账号环境隔离与独立管理，一键快速触达主流AI创作工具。</p>
      <HeaderAnimation />
    </div>

    <div class="page-content">
      <div class="sidebar">
        <AccountManager ref="accountManagerRef" />
      </div>
      <div class="main-area">
        <PlatformSelector @create-profile="handleCreateProfile" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.creation-station {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--color-background);
}

.page-header {
  padding: 24px 32px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg);
}

.header-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.header-title h1 {
  font-size: 24px;
  font-weight: 700;
  margin: 0;
  color: var(--color-text-primary);
}

.header-desc {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 14px;
}

.page-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.sidebar {
  flex: 3;
  border-right: 1px solid var(--color-border);
  overflow-y: auto;
  min-width: 280px;
}

.main-area {
  flex: 7;
  overflow-y: auto;
  min-width: 0;
}
</style>
