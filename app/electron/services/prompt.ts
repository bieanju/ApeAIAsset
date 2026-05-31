import { getSqlite } from './database'
import { logActivity } from './activityLog'
import { AppError, ErrorCode } from '../ipc/errors'
import { escapeLike } from './utils'
import type { Prompt, PromptListItem } from '../../src/types'
import path from 'node:path'
import fs from 'node:fs'
import crypto from 'node:crypto'

function generateAssetId(): string {
  return crypto.randomUUID()
}


export function getPromptsByCategory(categoryIds: string[]): PromptListItem[] {
  const db = getSqlite()
  if (categoryIds.length === 0) return []
  const placeholders = categoryIds.map(() => '?').join(', ')
  return db
    .prepare(
      `SELECT p.id, p.category_id as categoryId, c.name as categoryName, p.name,
              p.latest_version_id as latestVersionId,
              (SELECT COUNT(*) FROM versions WHERE prompt_id = p.id) as versionCount,
              (SELECT COUNT(*) FROM assets WHERE version_id IN (SELECT id FROM versions WHERE prompt_id = p.id)) as assetCount,
              p.created_at as createdAt, p.updated_at as updatedAt
       FROM prompts p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.deleted_at IS NULL AND p.category_id IN (${placeholders})
       ORDER BY p.updated_at DESC`
    )
    .all(...categoryIds) as PromptListItem[]
}

export function getPromptsByCategoryPaginated(
  categoryIds: string[],
  page: number,
  pageSize: number
): { items: PromptListItem[]; total: number } {
  const db = getSqlite()
  if (categoryIds.length === 0) return { items: [], total: 0 }
  const placeholders = categoryIds.map(() => '?').join(', ')

  const totalRow = db
    .prepare(`SELECT COUNT(*) as count FROM prompts WHERE deleted_at IS NULL AND category_id IN (${placeholders})`)
    .get(...categoryIds) as { count: number }
  const total = totalRow.count

  const offset = (page - 1) * pageSize
  const items = db
    .prepare(
      `SELECT p.id, p.category_id as categoryId, c.name as categoryName, p.name,
              p.latest_version_id as latestVersionId,
              (SELECT COUNT(*) FROM versions WHERE prompt_id = p.id) as versionCount,
              (SELECT COUNT(*) FROM assets WHERE version_id IN (SELECT id FROM versions WHERE prompt_id = p.id)) as assetCount,
              p.created_at as createdAt, p.updated_at as updatedAt
       FROM prompts p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.deleted_at IS NULL AND p.category_id IN (${placeholders})
       ORDER BY p.updated_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(...categoryIds, pageSize, offset) as PromptListItem[]

  return { items, total }
}

export function getPromptById(id: string): Prompt | undefined {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, category_id as categoryId, name, latest_version_id as latestVersionId, created_at as createdAt, updated_at as updatedAt, deleted_at as deletedAt FROM prompts WHERE id = ? AND deleted_at IS NULL'
    )
    .get(id) as Prompt | undefined
}

export function createPrompt(data: {
  categoryId: string
  name: string
  initialContent?: string
  note?: string
}): Prompt {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  const createWithVersion = db.transaction(() => {
    db.prepare(
      'INSERT INTO prompts (id, category_id, name, latest_version_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(id, data.categoryId, data.name, null, now, now)

    if (data.initialContent) {
      const versionId = crypto.randomUUID()
      db.prepare(
        'INSERT INTO versions (id, prompt_id, version_number, content, note, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(versionId, id, 1, data.initialContent, data.note ?? null, now)

      db.prepare('UPDATE prompts SET latest_version_id = ? WHERE id = ?').run(versionId, id)
    }

    logActivity('create', 'prompt', id, data.name)
  })

  createWithVersion()
  return getPromptById(id)!
}

export function createPromptFromImage(data: {
  categoryId: string
  name: string
  imagePath: string
}): Prompt {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  const settings = db.prepare('SELECT value FROM app_settings WHERE key = ?').get('storagePath') as { value: string } | undefined
  const storagePath = settings?.value || ''

  const category = db.prepare('SELECT c.id, p.id as projectId FROM categories c JOIN projects p ON c.project_id = p.id WHERE c.id = ?').get(data.categoryId) as { id: string; projectId: string } | undefined
  if (!category) throw new AppError('分类不存在', ErrorCode.NOT_FOUND)

  const ext = path.extname(data.imagePath) || '.png'
  const assetFileName = `ai-generated-${Date.now()}${ext}`
  const projectDir = path.join(storagePath, category.projectId)
  const assetDir = path.join(projectDir, 'assets')

  if (!fs.existsSync(assetDir)) {
    fs.mkdirSync(assetDir, { recursive: true })
  }

  const assetPath = path.join(assetDir, assetFileName)
  fs.copyFileSync(data.imagePath, assetPath)

  const createWithVersionAndAsset = db.transaction(() => {
    db.prepare(
      'INSERT INTO prompts (id, category_id, name, latest_version_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(id, data.categoryId, data.name, null, now, now)

    const versionId = crypto.randomUUID()
    db.prepare(
      'INSERT INTO versions (id, prompt_id, version_number, content, note, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(versionId, id, 1, null, 'AI生成', now)

    db.prepare('UPDATE prompts SET latest_version_id = ? WHERE id = ?').run(versionId, id)

    const assetId = generateAssetId()
    const relativePath = path.relative(storagePath, assetPath)
    db.prepare(
      'INSERT INTO assets (id, version_id, name, file_path, file_type, file_size, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(assetId, versionId, assetFileName, relativePath, 'image', 0, now)

    logActivity('create', 'prompt', id, data.name)
  })

  createWithVersionAndAsset()
  return getPromptById(id)!
}

export function updatePrompt(id: string, data: Partial<Pick<Prompt, 'name' | 'categoryId'>>): Prompt {
  const db = getSqlite()
  const existing = getPromptById(id)
  if (!existing) throw new AppError('提示词不存在', ErrorCode.NOT_FOUND)

  const now = new Date().toISOString()
  const updates: string[] = []
  const values: unknown[] = []

  if (data.name !== undefined) {
    updates.push('name = ?')
    values.push(data.name)
  }
  if (data.categoryId !== undefined) {
    updates.push('category_id = ?')
    values.push(data.categoryId)
  }

  updates.push('updated_at = ?')
  values.push(now)
  values.push(id)

  db.prepare(`UPDATE prompts SET ${updates.join(', ')} WHERE id = ?`).run(...values)

  logActivity('update', 'prompt', id, data.name ?? existing.name)
  return getPromptById(id)!
}

export function deletePrompt(id: string): void {
  const db = getSqlite()
  const existing = getPromptById(id)
  if (!existing) throw new AppError('提示词不存在', ErrorCode.NOT_FOUND)

  const now = new Date().toISOString()
  db.prepare('UPDATE prompts SET deleted_at = ? WHERE id = ?').run(now, id)

  logActivity('delete', 'prompt', id, existing.name)
}

export function searchPrompts(query: string, projectId?: string): PromptListItem[] {
  const db = getSqlite()
  const likeQuery = `%${escapeLike(query)}%`

  if (projectId) {
    return db
      .prepare(
        `SELECT p.id, p.category_id as categoryId, c.name as categoryName, p.name,
                p.latest_version_id as latestVersionId,
                (SELECT COUNT(*) FROM versions WHERE prompt_id = p.id) as versionCount,
                (SELECT COUNT(*) FROM assets WHERE version_id IN (SELECT id FROM versions WHERE prompt_id = p.id)) as assetCount,
                p.created_at as createdAt, p.updated_at as updatedAt
         FROM prompts p
         INNER JOIN categories c ON p.category_id = c.id
         WHERE c.project_id = ? AND p.deleted_at IS NULL AND c.deleted_at IS NULL AND p.name LIKE ? ESCAPE '\\'
         ORDER BY p.updated_at DESC`
      )
      .all(projectId, likeQuery) as PromptListItem[]
  }

  return db
    .prepare(
      `SELECT p.id, p.category_id as categoryId, c.name as categoryName, p.name,
              p.latest_version_id as latestVersionId,
              (SELECT COUNT(*) FROM versions WHERE prompt_id = p.id) as versionCount,
              (SELECT COUNT(*) FROM assets WHERE version_id IN (SELECT id FROM versions WHERE prompt_id = p.id)) as assetCount,
              p.created_at as createdAt, p.updated_at as updatedAt
       FROM prompts p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.deleted_at IS NULL AND p.name LIKE ? ESCAPE '\\'
       ORDER BY p.updated_at DESC`
    )
    .all(likeQuery) as PromptListItem[]
}

export function getPromptTags(promptId: string): Array<{ id: string; name: string; color: string }> {
  const db = getSqlite()
  return db
    .prepare(
      `SELECT t.id, t.name, t.color FROM tags t
       INNER JOIN prompt_tags pt ON t.id = pt.tag_id
       WHERE pt.prompt_id = ?`
    )
    .all(promptId) as Array<{ id: string; name: string; color: string }>
}

export function addTagToPrompt(promptId: string, tagId: string): void {
  const db = getSqlite()
  db.prepare('INSERT OR IGNORE INTO prompt_tags (prompt_id, tag_id) VALUES (?, ?)').run(promptId, tagId)
}

export function removeTagFromPrompt(promptId: string, tagId: string): void {
  const db = getSqlite()
  db.prepare('DELETE FROM prompt_tags WHERE prompt_id = ? AND tag_id = ?').run(promptId, tagId)
}

export interface PromptSearchResult {
  id: string
  title: string
  content: string | null
  categoryId: string
  categoryName: string
  projectId: string
  projectName: string
  createdAt: string
  updatedAt: string
}

export function searchPromptsFullText(query: string, projectId?: string): PromptSearchResult[] {
  const db = getSqlite()
  const likeQuery = `%${escapeLike(query)}%`

  let sql = `
    SELECT p.id, p.name as title, v.content,
           p.category_id as categoryId, c.name as categoryName,
           c.project_id as projectId, pr.name as projectName,
           p.created_at as createdAt, p.updated_at as updatedAt
    FROM prompts p
    INNER JOIN categories c ON p.category_id = c.id
    INNER JOIN projects pr ON c.project_id = pr.id
    LEFT JOIN versions v ON p.latest_version_id = v.id
    WHERE p.deleted_at IS NULL AND (p.name LIKE ? ESCAPE '\\' OR v.content LIKE ? ESCAPE '\\')`

  const params: unknown[] = [likeQuery, likeQuery]

  if (projectId) {
    sql += ` AND c.project_id = ?`
    params.push(projectId)
  }

  sql += ` ORDER BY p.updated_at DESC LIMIT 100`

  return db.prepare(sql).all(...params) as PromptSearchResult[]
}
