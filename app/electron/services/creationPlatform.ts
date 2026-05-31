import { getSqlite } from './database'
import { getSettings } from './settings'
import type { CreationPresetPlatform, CreationBookmark } from '../../src/types'
import path from 'node:path'
import fs from 'node:fs'

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

// 预设平台相关
export function getPresetPlatforms(): CreationPresetPlatform[] {
  const db = getSqlite()
  const result = db
    .prepare(
      'SELECT id, name, url, icon, sort_order as sortOrder FROM creation_preset_platforms ORDER BY sort_order ASC'
    )
    .all() as CreationPresetPlatform[]
  return deepClone(result)
}

export function createPresetPlatform(data: {
  name: string
  url: string
  icon?: string
  sortOrder: number
}): CreationPresetPlatform {
  const db = getSqlite()
  const id = crypto.randomUUID()
  
  db.prepare(
    'INSERT INTO creation_preset_platforms (id, name, url, icon, sort_order) VALUES (?, ?, ?, ?, ?)'
  ).run(id, data.name, data.url, data.icon || null, data.sortOrder)
  
  const result = db
    .prepare(
      'SELECT id, name, url, icon, sort_order as sortOrder FROM creation_preset_platforms WHERE id = ?'
    )
    .get(id) as CreationPresetPlatform
  return deepClone(result)
}

export function deletePresetPlatform(id: string): void {
  const db = getSqlite()
  db.prepare('DELETE FROM creation_preset_platforms WHERE id = ?').run(id)
}

export function updatePresetPlatform(id: string, data: {
  name?: string
  url?: string
  icon?: string
  sortOrder?: number
}): CreationPresetPlatform {
  const db = getSqlite()
  const updates: string[] = []
  const values: unknown[] = []
  if (data.name !== undefined) { updates.push('name = ?'); values.push(data.name) }
  if (data.url !== undefined) { updates.push('url = ?'); values.push(data.url) }
  if (data.icon !== undefined) { updates.push('icon = ?'); values.push(data.icon) }
  if (data.sortOrder !== undefined) { updates.push('sort_order = ?'); values.push(data.sortOrder) }
  if (updates.length > 0) {
    values.push(id)
    db.prepare(`UPDATE creation_preset_platforms SET ${updates.join(', ')} WHERE id = ?`).run(...values)
  }
  const result = db
    .prepare(
      'SELECT id, name, url, icon, sort_order as sortOrder FROM creation_preset_platforms WHERE id = ?'
    )
    .get(id) as CreationPresetPlatform
  return deepClone(result)
}

// 书签相关
export function getBookmarks(): CreationBookmark[] {
  const db = getSqlite()
  const result = db
    .prepare(
      'SELECT id, name, url, created_at as createdAt FROM creation_bookmarks ORDER BY created_at DESC'
    )
    .all() as CreationBookmark[]
  return deepClone(result)
}

export function createBookmark(data: {
  name: string
  url: string
}): CreationBookmark {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  
  db.prepare(
    'INSERT INTO creation_bookmarks (id, name, url, created_at) VALUES (?, ?, ?, ?)'
  ).run(id, data.name, data.url, now)
  
  const result = db
    .prepare(
      'SELECT id, name, url, created_at as createdAt FROM creation_bookmarks WHERE id = ?'
    )
    .get(id) as CreationBookmark
  return deepClone(result)
}

export function deleteBookmark(id: string): void {
  const db = getSqlite()
  db.prepare('DELETE FROM creation_bookmarks WHERE id = ?').run(id)
}

export function uploadPlatformIcon(filePath: string): string {
  const settings = getSettings()
  const iconDir = path.join(settings.storagePath, 'platform-icons')
  if (!fs.existsSync(iconDir)) {
    fs.mkdirSync(iconDir, { recursive: true })
  }
  const id = crypto.randomUUID()
  const ext = path.extname(filePath)
  const destPath = path.join(iconDir, `${id}${ext}`)
  fs.copyFileSync(filePath, destPath)
  return destPath
}
