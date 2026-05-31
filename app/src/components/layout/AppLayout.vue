<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTheme } from '@/composables/useTheme'
import { useWindowDrag } from '@/composables/useWindowDrag'
import { useRecycleBinStore } from '@/stores/recycleBin'
import logoSrc from '@/assets/ai/logo.png'
import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  Snail,
  Settings,
  Sun,
  Moon,
  Monitor,
  ChevronLeft,
  ChevronRight,
  UserStar,
  Trash2,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const { theme, setTheme } = useTheme()
const recycleBinStore = useRecycleBinStore()

const sidebarCollapsed = ref(false)

const mainRef = ref<HTMLElement>()

useWindowDrag(mainRef)

const navItems = [
  { icon: LayoutDashboard, label: '资产看板', route: '/' },
  { icon: FolderKanban, label: '资产管理', route: '/projects' },
  { icon: FileText, label: '提示词模板', route: '/templates' },
  { icon: Snail, label: 'AI创作台', route: '/creation-station' },
  { icon: Settings, label: '系统设置', route: '/settings' },
  { icon: Trash2, label: '回收站', route: '/recycle-bin' },
  { icon: UserStar, label: '关于我', route: '/about' },
]

function isActive(routePath: string) {
  if (routePath === '/') return route.path === '/'
  return route.path.startsWith(routePath)
}

function toggleTheme() {
  const next = theme.value === 'light' ? 'dark' : theme.value === 'dark' ? 'system' : 'light'
  setTheme(next)
}

const themeIcon = {
  light: Sun,
  dark: Moon,
  system: Monitor,
}

const themeLabel = {
  light: '亮色',
  dark: '暗色',
  system: '跟随系统',
}
</script>

<template>
  <div class="flex h-screen bg-[var(--color-bg)] overflow-hidden">
    <aside
      class="flex flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] transition-all duration-300 relative shadow-[var(--shadow-sm)]"
      :class="sidebarCollapsed ? 'w-16' : 'w-56'"
      :style="{ transitionTimingFunction: 'var(--ease-spring)' }"
    >
      <div class="flex items-center h-14 px-4 border-b border-[var(--color-border)] titlebar-drag">
        <div class="relative shrink-0 animate-logo-float">
          <img
            :src="logoSrc"
            alt="Logo"
            class="w-8 h-8 object-contain rounded-lg"
            :class="sidebarCollapsed ? 'mx-auto' : 'mr-3'"
          />
          <div class="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style="box-shadow: var(--shadow-glow);"
          />
        </div>
        <Transition name="sidebar-text">
          <span v-if="!sidebarCollapsed" class="text-base font-semibold text-[var(--color-text-primary)] truncate tracking-tight">
            AI资产管理系统
          </span>
        </Transition>
      </div>

      <nav class="flex-1 py-3 space-y-0.5 px-2">
        <button
          v-for="item in navItems"
          :key="item.route"
          class="relative w-full flex items-center gap-3 px-3 h-10 rounded-lg text-sm transition-all duration-200 group"
          :class="
            isActive(item.route)
              ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)] font-medium shadow-[var(--shadow-glow)]'
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-raised)] hover:text-[var(--color-text-primary)]'
          "
          :style="isActive(item.route) ? { background: 'linear-gradient(135deg, var(--color-primary-light) 0%, var(--color-primary-light-hover) 100%)' } : {}"
          @click="router.push(item.route)"
        >
          <component
            :is="item.icon"
            class="w-5 h-5 shrink-0 transition-all duration-200"
            :class="isActive(item.route) ? 'text-[var(--color-primary)] drop-shadow-[0_0_6px_rgba(99,102,241,0.4)]' : 'group-hover:text-[var(--color-icon-hover)]'"
          />
          <Transition name="sidebar-text">
            <span v-if="!sidebarCollapsed" class="truncate">{{ item.label }}</span>
          </Transition>
          <span
            v-if="item.route === '/recycle-bin' && recycleBinStore.itemCount > 0"
            class="absolute min-w-[18px] h-[18px] flex items-center justify-center px-1 text-[10px] font-medium rounded-full bg-[var(--color-error)] text-white"
            :class="sidebarCollapsed ? 'top-1 right-1' : 'right-3'"
          >
            {{ recycleBinStore.itemCount > 99 ? '99+' : recycleBinStore.itemCount }}
          </span>
        </button>
      </nav>

      <div class="p-2 border-t border-[var(--color-border)] space-y-1">
        <button
          class="w-full flex items-center gap-3 px-3 h-10 rounded-lg text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-raised)] hover:text-[var(--color-text-primary)] transition-all duration-200 group"
          @click="toggleTheme"
        >
          <component
            :is="themeIcon[theme]"
            class="w-5 h-5 shrink-0 transition-transform duration-300 group-hover:rotate-12"
          />
          <Transition name="sidebar-text">
            <span v-if="!sidebarCollapsed" class="truncate">{{ themeLabel[theme] }}</span>
          </Transition>
        </button>
      </div>

      <button
        class="absolute -right-3 top-20 w-6 h-6 rounded-full bg-[var(--color-surface-raised)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-glow)] transition-all duration-200 z-10"
        @click="sidebarCollapsed = !sidebarCollapsed"
      >
        <component
          :is="sidebarCollapsed ? ChevronRight : ChevronLeft"
          class="w-3.5 h-3.5 transition-transform duration-300"
        />
      </button>
    </aside>

    <main ref="mainRef" class="flex-1 flex flex-col overflow-hidden">
      <router-view v-slot="{ Component }" class="flex-1">
        <Transition name="page-fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </router-view>
    </main>
  </div>
</template>

<style scoped>
@keyframes logo-float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-2px);
  }
}

.animate-logo-float {
  animation: logo-float 3s var(--ease-smooth) infinite;
}

.sidebar-text-enter-active {
  transition: all 300ms var(--ease-smooth);
}
.sidebar-text-leave-active {
  transition: all 200ms var(--ease-smooth);
}
.sidebar-text-enter-from,
.sidebar-text-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}

.page-fade-enter-active {
  transition: all 250ms var(--ease-smooth);
}
.page-fade-leave-active {
  transition: all 150ms var(--ease-smooth);
}
.page-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>