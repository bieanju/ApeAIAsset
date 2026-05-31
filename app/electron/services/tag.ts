import { getSqlite } from './database'
import { logActivity } from './activityLog'
import { AppError, ErrorCode } from '../ipc/errors'
import type { Tag } from '../../src/types'

export function getTagsByProject(projectId: string): Tag[] {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, project_id as projectId, name, color, created_at as createdAt FROM tags WHERE project_id = ? ORDER BY name ASC'
    )
    .all(projectId) as Tag[]
}

export function getTagById(id: string): Tag | undefined {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, project_id as projectId, name, color, created_at as createdAt FROM tags WHERE id = ?'
    )
    .get(id) as Tag | undefined
}

export function createTag(data: {
  projectId: string
  name: string
  color?: string
}): Tag {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  db.prepare('INSERT INTO tags (id, project_id, name, color, created_at) VALUES (?, ?, ?, ?, ?)').run(
    id,
    data.projectId,
    data.name,
    data.color ?? '#6366f1',
    now
  )

  logActivity('create', 'project', data.projectId, undefined, `创建标签: ${data.name}`)
  return getTagById(id)!
}

export function updateTag(id: string, data: Partial<Pick<Tag, 'name' | 'color'>>): Tag {
  const db = getSqlite()
  const existing = getTagById(id)
  if (!existing) throw new AppError('标签不存在', ErrorCode.NOT_FOUND)

  const updates: string[] = []
  const values: unknown[] = []

  if (data.name !== undefined) {
    updates.push('name = ?')
    values.push(data.name)
  }
  if (data.color !== undefined) {
    updates.push('color = ?')
    values.push(data.color)
  }

  if (updates.length === 0) return existing

  values.push(id)
  db.prepare(`UPDATE tags SET ${updates.join(', ')} WHERE id = ?`).run(...values)

  return getTagById(id)!
}

export function deleteTag(id: string): void {
  const db = getSqlite()
  const existing = getTagById(id)
  if (!existing) throw new AppError('标签不存在', ErrorCode.NOT_FOUND)

  db.prepare('DELETE FROM prompt_tags WHERE tag_id = ?').run(id)
  db.prepare('DELETE FROM asset_tags WHERE tag_id = ?').run(id)
  db.prepare('DELETE FROM tags WHERE id = ?').run(id)

  logActivity('delete', 'project', existing.projectId, undefined, `删除标签: ${existing.name}`)
}

export function batchAddTagsToPrompts(promptIds: string[], tagId: string): void {
  const db = getSqlite()
  const insert = db.prepare('INSERT OR IGNORE INTO prompt_tags (prompt_id, tag_id) VALUES (?, ?)')

  const batch = db.transaction(() => {
    for (const promptId of promptIds) {
      insert.run(promptId, tagId)
    }
  })

  batch()
}

export function batchRemoveTagsFromPrompts(promptIds: string[], tagId: string): void {
  const db = getSqlite()
  const remove = db.prepare('DELETE FROM prompt_tags WHERE prompt_id = ? AND tag_id = ?')

  const batch = db.transaction(() => {
    for (const promptId of promptIds) {
      remove.run(promptId, tagId)
    }
  })

  batch()
}
