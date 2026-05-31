import { getSqlite } from './database'
import type { DashboardStats, CategoryDistribution, TrendData, AggregatedTrendData, ProjectRank } from '../../src/types'

export function getDashboardStats(): DashboardStats {
  const db = getSqlite()

  const projectCount = (db.prepare('SELECT COUNT(*) as count FROM projects WHERE deleted_at IS NULL').get() as { count: number }).count
  const promptCount = (db.prepare('SELECT COUNT(*) as count FROM prompts WHERE deleted_at IS NULL').get() as { count: number }).count
  const assetCount = (db.prepare('SELECT COUNT(*) as count FROM assets').get() as { count: number }).count
  const versionCount = (db.prepare('SELECT COUNT(*) as count FROM versions').get() as { count: number }).count

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

  const projectCountDelta = (
    db.prepare('SELECT COUNT(*) as count FROM projects WHERE deleted_at IS NULL AND created_at >= ?').get(sevenDaysAgo) as { count: number }
  ).count
  const promptCountDelta = (
    db.prepare('SELECT COUNT(*) as count FROM prompts WHERE deleted_at IS NULL AND created_at >= ?').get(sevenDaysAgo) as { count: number }
  ).count
  const assetCountDelta = (
    db.prepare('SELECT COUNT(*) as count FROM assets WHERE created_at >= ?').get(sevenDaysAgo) as { count: number }
  ).count
  const versionCountDelta = (
    db.prepare('SELECT COUNT(*) as count FROM versions WHERE created_at >= ?').get(sevenDaysAgo) as { count: number }
  ).count

  return {
    projectCount,
    promptCount,
    assetCount,
    versionCount,
    projectCountDelta,
    promptCountDelta,
    assetCountDelta,
    versionCountDelta,
  }
}

export function getCategoryDistribution(): CategoryDistribution[] {
  const db = getSqlite()
  return db
    .prepare(
      `SELECT c.content_type as contentType, COUNT(p.id) as count
       FROM categories c
       LEFT JOIN prompts p ON p.category_id = c.id AND p.deleted_at IS NULL
       WHERE c.deleted_at IS NULL
       GROUP BY c.content_type
       ORDER BY count DESC`
    )
    .all() as CategoryDistribution[]
}

export function getTrendData(days = 30): TrendData[] {
  const db = getSqlite()
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

  const result: TrendData[] = []
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000)
    const dateStr = date.toISOString().split('T')[0]
    const nextDateStr = new Date(date.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]

    const promptCount = (
      db
        .prepare('SELECT COUNT(*) as count FROM prompts WHERE deleted_at IS NULL AND created_at >= ? AND created_at < ?')
        .get(dateStr, nextDateStr) as { count: number }
    ).count
    const assetCount = (
      db
        .prepare('SELECT COUNT(*) as count FROM assets WHERE created_at >= ? AND created_at < ?')
        .get(dateStr, nextDateStr) as { count: number }
    ).count

    result.push({ date: dateStr, promptCount, assetCount })
  }

  return result
}

export function getAggregatedTrendData(interval: 'day' | 'month' | 'year' = 'day', period: number = 30): AggregatedTrendData[] {
  const db = getSqlite()

  let promptFormat: string
  let assetFormat: string
  let assetImageFormat: string
  let assetVideoFormat: string
  let orderFormat: string
  let startDate: string

  const now = new Date()

  if (interval === 'day') {
    promptFormat = "date(p.created_at)"
    assetFormat = "date(a.created_at)"
    assetImageFormat = "date(a.created_at)"
    assetVideoFormat = "date(a.created_at)"
    orderFormat = "period"
    startDate = new Date(now.getTime() - period * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  } else if (interval === 'month') {
    promptFormat = "strftime('%Y-%m', p.created_at)"
    assetFormat = "strftime('%Y-%m', a.created_at)"
    assetImageFormat = "strftime('%Y-%m', a.created_at)"
    assetVideoFormat = "strftime('%Y-%m', a.created_at)"
    orderFormat = "period"
    startDate = new Date(now.getFullYear(), now.getMonth() - period + 1, 1).toISOString().split('T')[0].substring(0, 7)
  } else {
    promptFormat = "strftime('%Y', p.created_at)"
    assetFormat = "strftime('%Y', a.created_at)"
    assetImageFormat = "strftime('%Y', a.created_at)"
    assetVideoFormat = "strftime('%Y', a.created_at)"
    orderFormat = "period"
    startDate = String(now.getFullYear() - period + 1)
  }

  const prompts = db.prepare(`
    SELECT ${promptFormat} as period, COUNT(*) as count
    FROM prompts p
    WHERE p.deleted_at IS NULL AND p.created_at >= ?
    GROUP BY period
    ORDER BY ${orderFormat}
  `).all(startDate) as { period: string; count: number }[]

  const assets = db.prepare(`
    SELECT ${assetFormat} as period, COUNT(*) as count
    FROM assets a
    WHERE a.created_at >= ?
    GROUP BY period
    ORDER BY ${orderFormat}
  `).all(startDate) as { period: string; count: number }[]

  const imageAssets = db.prepare(`
    SELECT ${assetImageFormat} as period, COUNT(*) as count
    FROM assets a
    WHERE a.content_type = 'image' AND a.created_at >= ?
    GROUP BY period
    ORDER BY ${orderFormat}
  `).all(startDate) as { period: string; count: number }[]

  const videoAssets = db.prepare(`
    SELECT ${assetVideoFormat} as period, COUNT(*) as count
    FROM assets a
    WHERE a.content_type = 'video' AND a.created_at >= ?
    GROUP BY period
    ORDER BY ${orderFormat}
  `).all(startDate) as { period: string; count: number }[]

  const periodSet = new Set<string>()
  prompts.forEach(p => periodSet.add(p.period))
  assets.forEach(a => periodSet.add(a.period))
  imageAssets.forEach(i => periodSet.add(i.period))
  videoAssets.forEach(v => periodSet.add(v.period))

  const promptMap = new Map(prompts.map(p => [p.period, p.count]))
  const assetMap = new Map(assets.map(a => [a.period, a.count]))
  const imageMap = new Map(imageAssets.map(i => [i.period, i.count]))
  const videoMap = new Map(videoAssets.map(v => [v.period, v.count]))

  return Array.from(periodSet)
    .sort()
    .map(period => ({
      period,
      promptCount: promptMap.get(period) || 0,
      assetCount: assetMap.get(period) || 0,
      imageCount: imageMap.get(period) || 0,
      videoCount: videoMap.get(period) || 0,
    }))
}

export function getAssetTypeDistribution(): CategoryDistribution[] {
  const db = getSqlite()
  return db
    .prepare(
      `SELECT a.content_type as contentType, COUNT(*) as count
       FROM assets a
       WHERE a.content_type IS NOT NULL
       GROUP BY a.content_type
       ORDER BY count DESC`
    )
    .all() as CategoryDistribution[]
}

export function getProjectRanks(limit = 10): ProjectRank[] {
  const db = getSqlite()
  return db
    .prepare(
      `SELECT p.id, p.name, COUNT(a.id) as assetCount
       FROM projects p
       LEFT JOIN categories c ON c.project_id = p.id AND c.deleted_at IS NULL
       LEFT JOIN prompts pr ON pr.category_id = c.id AND pr.deleted_at IS NULL
       LEFT JOIN versions v ON v.prompt_id = pr.id
       LEFT JOIN assets a ON a.version_id = v.id
       WHERE p.deleted_at IS NULL
       GROUP BY p.id
       ORDER BY assetCount DESC
       LIMIT ?`
    )
    .all(limit) as ProjectRank[]
}
