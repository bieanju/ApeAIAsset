import { getSqlite } from './database'
import { logActivity } from './activityLog'
import { AppError, ErrorCode } from '../ipc/errors'
import type { Category, CategoryNode } from '../../src/types'

export function getCategoriesByProject(projectId: string): Category[] {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, project_id as projectId, parent_id as parentId, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt, deleted_at as deletedAt FROM categories WHERE project_id = ? AND deleted_at IS NULL ORDER BY sort_order ASC'
    )
    .all(projectId) as Category[]
}

export function getCategoryTree(projectId: string): CategoryNode[] {
  const categories = getCategoriesByProject(projectId)
  const promptCountMap = getPromptCountMap(projectId)

  const nodeMap = new Map<string, CategoryNode>()
  const roots: CategoryNode[] = []
  const rootByContentType = new Map<string, CategoryNode>()

  for (const cat of categories) {
    nodeMap.set(cat.id, { ...cat, children: [], promptCount: promptCountMap.get(cat.id) ?? 0 })
  }

  for (const cat of categories) {
    const node = nodeMap.get(cat.id)!
    if (!cat.parentId) {
      roots.push(node)
      rootByContentType.set(cat.contentType, node)
    }
  }

  for (const cat of categories) {
    if (!cat.parentId) continue
    const node = nodeMap.get(cat.id)!
    if (nodeMap.has(cat.parentId)) {
      nodeMap.get(cat.parentId)!.children.push(node)
    } else {
      const fallbackRoot = rootByContentType.get(cat.contentType)
      if (fallbackRoot) {
        fallbackRoot.children.push(node)
        console.warn(`孤儿分类 ${cat.name} 已挂载到根分类 ${fallbackRoot.name} 下`)
      } else {
        roots.push(node)
        console.warn(`孤儿分类 ${cat.name} 无对应根分类，提升为根节点`)
      }
    }
  }

  return roots
}

function getPromptCountMap(projectId: string): Map<string, number> {
  const db = getSqlite()
  const rows = db
    .prepare(
      'SELECT category_id as categoryId, COUNT(*) as count FROM prompts WHERE deleted_at IS NULL AND category_id IN (SELECT id FROM categories WHERE project_id = ? AND deleted_at IS NULL) GROUP BY category_id'
    )
    .all(projectId) as Array<{ categoryId: string; count: number }>

  const map = new Map<string, number>()
  for (const row of rows) {
    map.set(row.categoryId, row.count)
  }
  return map
}

export function getCategoryById(id: string): Category | undefined {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, project_id as projectId, parent_id as parentId, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt, deleted_at as deletedAt FROM categories WHERE id = ? AND deleted_at IS NULL'
    )
    .get(id) as Category | undefined
}

export function createCategory(data: {
  projectId: string
  parentId?: string
  name: string
  contentType: string
  sortOrder?: number
}): Category {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  db.prepare(
    'INSERT INTO categories (id, project_id, parent_id, name, content_type, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, data.projectId, data.parentId ?? null, data.name, data.contentType, data.sortOrder ?? 0, now)

  logActivity('create', 'project', data.projectId, undefined, `创建分类: ${data.name}`)

  return getCategoryById(id)!
}

export function updateCategory(
  id: string,
  data: Partial<Pick<Category, 'name' | 'parentId' | 'sortOrder'>>
): Category {
  const db = getSqlite()
  const existing = getCategoryById(id)
  if (!existing) throw new AppError('分类不存在', ErrorCode.NOT_FOUND)

  const updates: string[] = []
  const values: unknown[] = []

  if (data.name !== undefined) {
    updates.push('name = ?')
    values.push(data.name)
  }
  if (data.parentId !== undefined) {
    updates.push('parent_id = ?')
    values.push(data.parentId)
  }
  if (data.sortOrder !== undefined) {
    updates.push('sort_order = ?')
    values.push(data.sortOrder)
  }

  if (updates.length === 0) return existing

  values.push(id)
  db.prepare(`UPDATE categories SET ${updates.join(', ')} WHERE id = ?`).run(...values)

  logActivity('update', 'project', existing.projectId, undefined, `更新分类: ${data.name ?? existing.name}`)

  return getCategoryById(id)!
}

function collectCategoryIds(rootId: string): string[] {
  const db = getSqlite()
  const ids: string[] = []

  function collect(parentId: string) {
    const children = db
      .prepare('SELECT id FROM categories WHERE parent_id = ?')
      .all(parentId) as Array<{ id: string }>
    for (const child of children) {
      collect(child.id)
    }
    ids.push(parentId)
  }

  collect(rootId)
  return ids
}

export function deleteCategory(id: string): void {
  const db = getSqlite()
  const existing = getCategoryById(id)
  if (!existing) throw new AppError('分类不存在', ErrorCode.NOT_FOUND)

  const allCategoryIds = collectCategoryIds(id)
  const now = new Date().toISOString()

  const softDeleteAll = db.transaction(() => {
    for (const catId of allCategoryIds) {
      const promptIds = db
        .prepare('SELECT id FROM prompts WHERE category_id = ? AND deleted_at IS NULL')
        .all(catId) as Array<{ id: string }>

      for (const p of promptIds) {
        db.prepare('UPDATE prompts SET deleted_at = ? WHERE id = ?').run(now, p.id)
      }

      db.prepare('UPDATE categories SET deleted_at = ? WHERE id = ?').run(now, catId)
    }

    logActivity('delete', 'project', existing.projectId, undefined, `删除分类: ${existing.name}`)
  })

  softDeleteAll()
}

export function moveCategory(id: string, newParentId: string | null, sortOrder: number): Category {
  const db = getSqlite()
  const existing = getCategoryById(id)
  if (!existing) throw new AppError('分类不存在', ErrorCode.NOT_FOUND)

  db.prepare('UPDATE categories SET parent_id = ?, sort_order = ? WHERE id = ?').run(
    newParentId,
    sortOrder,
    id
  )

  return getCategoryById(id)!
}
