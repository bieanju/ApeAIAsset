import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { DashboardStats, CategoryDistribution, TrendData, AggregatedTrendData, ProjectRank } from '../types'
import { unwrapIpcResult } from '../utils/api'

function waitForAPI(): Promise<typeof window.api> {
  if (window.api?.dashboard) {
    return Promise.resolve(window.api)
  }
  return new Promise((resolve, reject) => {
    const maxAttempts = 50
    let attempts = 0
    const interval = setInterval(() => {
      attempts++
      if (window.api?.dashboard) {
        clearInterval(interval)
        resolve(window.api)
      } else if (attempts >= maxAttempts) {
        clearInterval(interval)
        reject(new Error('API not available after waiting'))
      }
    }, 100)
  })
}

export const useDashboardStore = defineStore('dashboard', () => {
  const stats = ref<DashboardStats | null>(null)
  const categoryDistribution = ref<CategoryDistribution[]>([])
  const trendData = ref<TrendData[]>([])
  const aggregatedTrendData = ref<AggregatedTrendData[]>([])
  const assetTypeDistribution = ref<CategoryDistribution[]>([])
  const projectRanks = ref<ProjectRank[]>([])
  const loading = ref(false)

  async function fetchStats() {
    const api = await waitForAPI()
    loading.value = true
    try {
      stats.value = unwrapIpcResult<DashboardStats>(await api.dashboard.stats())
    } finally {
      loading.value = false
    }
  }

  async function fetchCategoryDistribution() {
    const api = await waitForAPI()
    categoryDistribution.value = unwrapIpcResult<CategoryDistribution[]>(await api.dashboard.categoryDistribution())
  }

  async function fetchTrendData(days = 30) {
    const api = await waitForAPI()
    trendData.value = unwrapIpcResult<TrendData[]>(await api.dashboard.trendData(days))
  }

  async function fetchProjectRanks(limit = 10) {
    const api = await waitForAPI()
    projectRanks.value = unwrapIpcResult<ProjectRank[]>(await api.dashboard.projectRanks(limit))
  }

  async function fetchAggregatedTrendData(interval: string = 'day', period: number = 30) {
    const api = await waitForAPI()
    aggregatedTrendData.value = unwrapIpcResult<AggregatedTrendData[]>(await api.dashboard.aggregatedTrendData(interval, period))
  }

  async function fetchAssetTypeDistribution() {
    const api = await waitForAPI()
    assetTypeDistribution.value = unwrapIpcResult<CategoryDistribution[]>(await api.dashboard.assetTypeDistribution())
  }

  async function fetchAll() {
    loading.value = true
    try {
      await waitForAPI()
      await Promise.all([
        fetchStats(),
        fetchCategoryDistribution(),
        fetchTrendData(),
        fetchProjectRanks(),
        fetchAggregatedTrendData(),
        fetchAssetTypeDistribution(),
      ])
    } finally {
      loading.value = false
    }
  }

  async function refreshAll() {
    try {
      const api = await waitForAPI()
      const [newStats, newCategory, newTrend, newRanks, newAgg, newAssetType] = await Promise.all([
        unwrapIpcResult<DashboardStats>(api.dashboard.stats()),
        unwrapIpcResult<CategoryDistribution[]>(api.dashboard.categoryDistribution()),
        unwrapIpcResult<TrendData[]>(api.dashboard.trendData()),
        unwrapIpcResult<ProjectRank[]>(api.dashboard.projectRanks()),
        unwrapIpcResult<AggregatedTrendData[]>(api.dashboard.aggregatedTrendData()),
        unwrapIpcResult<CategoryDistribution[]>(api.dashboard.assetTypeDistribution()),
      ])
      stats.value = newStats
      categoryDistribution.value = newCategory
      trendData.value = newTrend
      projectRanks.value = newRanks
      aggregatedTrendData.value = newAgg
      assetTypeDistribution.value = newAssetType
    } catch { /* silent refresh */ }
  }

  return {
    stats,
    categoryDistribution,
    trendData,
    aggregatedTrendData,
    assetTypeDistribution,
    projectRanks,
    loading,
    fetchStats,
    fetchCategoryDistribution,
    fetchTrendData,
    fetchProjectRanks,
    fetchAggregatedTrendData,
    fetchAssetTypeDistribution,
    fetchAll,
    refreshAll,
  }
})
