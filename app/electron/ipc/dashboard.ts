import { handle } from './helpers'
import * as dashboardService from '../services/dashboard'

export function registerDashboardHandlers(): void {
  handle('dashboard:stats', async () => {
    return dashboardService.getDashboardStats()
  })

  handle('dashboard:categoryDistribution', async () => {
    return dashboardService.getCategoryDistribution()
  })

  handle('dashboard:trendData', async (_event, days?: number) => {
    return dashboardService.getTrendData(days)
  })

  handle('dashboard:projectRanks', async (_event, limit?: number) => {
    return dashboardService.getProjectRanks(limit)
  })

  handle('dashboard:aggregatedTrendData', async (_event, interval?: string, period?: number) => {
    return dashboardService.getAggregatedTrendData(interval as 'day' | 'month' | 'year', period)
  })

  handle('dashboard:assetTypeDistribution', async () => {
    return dashboardService.getAssetTypeDistribution()
  })
}
