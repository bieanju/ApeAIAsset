<script setup lang="ts">
import { onMounted, onUnmounted, computed } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'
import { useRouter } from 'vue-router'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import TrendBarChart from '@/components/chart/TrendBarChart.vue'
import AssetPieChart from '@/components/chart/AssetPieChart.vue'
import type { DashboardStats } from '@/types'
import {
  FolderKanban,
  FileText,
  Image,
  TrendingUp,
} from 'lucide-vue-next'

const dashboardStore = useDashboardStore()
const router = useRouter()

function handleFocus() {
  dashboardStore.refreshAll()
}

onMounted(() => {
  dashboardStore.fetchAll()
  window.addEventListener('focus', handleFocus)
})

onUnmounted(() => {
  window.removeEventListener('focus', handleFocus)
})

type StatKey = keyof DashboardStats
type DeltaKey = Extract<StatKey, `${string}Delta`>

const statCards: Array<{
  key: Extract<StatKey, Exclude<StatKey, DeltaKey>>
  label: string
  icon: typeof FolderKanban
  color: string
  deltaKey: DeltaKey
}> = [
  { key: 'projectCount', label: '项目总数', icon: FolderKanban, color: 'var(--color-primary)', deltaKey: 'projectCountDelta' },
  { key: 'promptCount', label: '提示词总数', icon: FileText, color: 'var(--color-type-video)', deltaKey: 'promptCountDelta' },
  { key: 'assetCount', label: '资产总数', icon: Image, color: 'var(--color-type-image)', deltaKey: 'assetCountDelta' },
  { key: 'versionCount', label: '版本总数', icon: TrendingUp, color: 'var(--color-type-music)', deltaKey: 'versionCountDelta' },
]

const stats = computed(() => dashboardStore.stats)

const contentTypeConfig: Record<string, { label: string; color: string }> = {
  video: { label: 'AI视频', color: 'var(--color-type-video)' },
  image: { label: 'AI绘图', color: 'var(--color-type-image)' },
  music: { label: 'AI音乐', color: 'var(--color-type-music)' },
  novel: { label: 'AI小说', color: 'var(--color-type-novel)' },
}
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="flex items-center justify-between px-6 h-14 border-b border-[var(--color-border)] shrink-0 pr-[170px]">
      <h1 class="text-lg font-semibold text-[var(--color-text-primary)]">资产统计看板</h1>
    </div>

    <div class="flex-1 overflow-auto p-6">
      <LoadingSpinner v-if="dashboardStore.loading" size="lg" />

      <template v-else-if="dashboardStore.stats">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div
            v-for="card in statCards"
            :key="card.key"
            class="stat-card relative overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-glow)] group"
          >
            <div class="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              :style="{ background: `linear-gradient(90deg, ${card.color}, transparent)` }"
            />
            <div class="absolute right-3 bottom-3 opacity-[0.05] group-hover:opacity-[0.08] transition-opacity duration-300">
              <component :is="card.icon" class="w-16 h-16" />
            </div>
            <div class="flex items-center gap-3 mb-2">
              <div
                class="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-110"
                :style="{ backgroundColor: card.color + '18', boxShadow: `0 2px 8px ${card.color}18` }"
              >
                <component :is="card.icon" class="w-5 h-5" :style="{ color: card.color }" />
              </div>
              <div>
                <div class="text-2xl font-bold text-[var(--color-text-primary)] tabular-nums">
                  {{ stats?.[card.key] ?? 0 }}
                </div>
                <div class="text-xs text-[var(--color-text-tertiary)]">{{ card.label }}</div>
              </div>
            </div>
            <div
              v-if="stats && stats[card.deltaKey] > 0"
              class="flex items-center gap-1 text-xs text-[var(--color-success)] font-medium"
            >
              <span class="inline-block w-0 h-0 border-l-[4px] border-r-[4px] border-b-[6px] border-l-transparent border-r-transparent"
                style="border-bottom-color: var(--color-success);"
              />
              +{{ stats[card.deltaKey] }} 近7天
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 hover:shadow-[var(--shadow-md)] transition-shadow duration-300">
            <h2 class="text-sm font-semibold text-[var(--color-text-primary)] mb-4 flex items-center gap-2">
              <span class="w-1.5 h-4 rounded-full bg-[var(--gradient-brand)]" />
              分类分布
            </h2>
            <EmptyState v-if="dashboardStore.categoryDistribution.length === 0" title="暂无分类数据" description="创建项目并添加分类后，这里将显示分类分布统计" />
            <div v-else class="space-y-3">
              <div
                v-for="item in dashboardStore.categoryDistribution"
                :key="item.contentType"
                class="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[var(--color-surface-raised)] transition-colors duration-200"
              >
                <span
                  class="w-3 h-3 rounded-full shrink-0"
                  :style="{ backgroundColor: contentTypeConfig[item.contentType]?.color ?? '#94a3b8' }"
                />
                <span class="text-sm text-[var(--color-text-primary)] flex-1">
                  {{ contentTypeConfig[item.contentType]?.label ?? item.contentType }}
                </span>
                <span class="text-sm font-medium text-[var(--color-text-primary)] tabular-nums">
                  {{ item.count }}
                </span>
              </div>
            </div>
          </div>

          <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 hover:shadow-[var(--shadow-md)] transition-shadow duration-300">
            <h2 class="text-sm font-semibold text-[var(--color-text-primary)] mb-4 flex items-center gap-2">
              <span class="w-1.5 h-4 rounded-full bg-[var(--gradient-warm)]" />
              项目排行
            </h2>
            <EmptyState v-if="dashboardStore.projectRanks.length === 0" title="暂无项目排行" description="创建项目并添加资产后，这里将显示项目排行" />
            <div v-else class="space-y-2">
              <div
                v-for="(project, index) in dashboardStore.projectRanks"
                :key="project.id"
                class="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-[var(--color-surface-raised)] cursor-pointer"
                @click="router.push(`/projects/${project.id}`)"
              >
                <span
                  class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  :class="
                    index < 3
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'bg-[var(--color-border)] text-[var(--color-text-secondary)]'
                  "
                >
                  {{ index + 1 }}
                </span>
                <span class="text-sm text-[var(--color-text-primary)] flex-1 truncate">{{ project.name }}</span>
                <span class="text-xs text-[var(--color-text-tertiary)] tabular-nums">{{ project.assetCount }} 资产</span>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 hover:shadow-[var(--shadow-md)] transition-shadow duration-300">
          <h2 class="text-sm font-semibold text-[var(--color-text-primary)] mb-4 flex items-center gap-2">
            <span class="w-1.5 h-4 rounded-full bg-[var(--color-primary)]" />
            趋势统计
          </h2>
          <TrendBarChart
            :data="dashboardStore.aggregatedTrendData"
            @change-interval="(interval) => dashboardStore.fetchAggregatedTrendData(interval)"
          />
        </div>

        <div class="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 hover:shadow-[var(--shadow-md)] transition-shadow duration-300">
          <h2 class="text-sm font-semibold text-[var(--color-text-primary)] mb-4 flex items-center gap-2">
            <span class="w-1.5 h-4 rounded-full bg-[var(--color-type-image)]" />
            资产类型占比
          </h2>
          <AssetPieChart :data="dashboardStore.assetTypeDistribution" />
        </div>
      </template>
    </div>
  </div>
</template>
