import { getSqlite } from './database'
import { AppError, ErrorCode } from '../ipc/errors'
import type { RecycleBinItem } from '../../src/types'

export function listDeletedItems(): RecycleBinItem[] {
  const db = getSqlite()
  const items: RecycleBinItem[] = []

  const projects = db
    .prepare(
      `SELECT id, name, deleted_at as deletedAt, NULL as parentId, NULL as contentType
       FROM projects WHERE deleted_at IS NOT NULL`
    )
    .all() as Array<{ id: string; name: string; deletedAt: string | null; parentId: string | null; contentType: string | null }>

  for (const p of projects) {
    items.push({ id: p.id, name: p.name, type: 'project', deletedAt: p.deletedAt, parentId: null, contentType: null })
  }

  const categories = db
    .prepare(
      `SELECT id, name, deleted_at as deletedAt, project_id as parentId, content_type as contentType
       FROM categories WHERE deleted_at IS NOT NULL`
    )
    .all() as Array<{ id: string; name: string; deletedAt: string | null; parentId: string | null; contentType: string | null }>

  for (const c of categories) {
    items.push({ id: c.id, name: c.name, type: 'category', deletedAt: c.deletedAt, parentId: c.parentId, contentType: c.contentType })
  }

  const prompts = db
    .prepare(
      `SELECT id, name, deleted_at as deletedAt, category_id as parentId, NULL as contentType
       FROM prompts WHERE deleted_at IS NOT NULL`
    )
    .all() as Array<{ id: string; name: string; deletedAt: string | null; parentId: string | null; contentType: string | null }>

  for (const p of prompts) {
    items.push({ id: p.id, name: p.name, type: 'prompt', deletedAt: p.deletedAt, parentId: p.parentId, contentType: null })
  }

  const templates = db
    .prepare(
      `SELECT id, name, deleted_at as deletedAt, category_id as parentId, content_type as contentType
       FROM public_templates WHERE deleted_at IS NOT NULL`
    )
    .all() as Array<{ id: string; name: string; deletedAt: string | null; parentId: string | null; contentType: string | null }>

  for (const t of templates) {
    items.push({ id: t.id, name: t.name, type: 'template', deletedAt: t.deletedAt, parentId: t.parentId, contentType: t.contentType })
  }

  items.sort((a, b) => {
    if (!a.deletedAt) return 1
    if (!b.deletedAt) return -1
    return b.deletedAt.localeCompare(a.deletedAt)
  })

  return items
}

export function restoreItem(id: string, type: 'project' | 'category' | 'prompt' | 'template'): void {
  const db = getSqlite()

  if (type === 'project') {
    const item = db.prepare('SELECT id FROM projects WHERE id = ? AND deleted_at IS NOT NULL').get(id)
    if (!item) throw new AppError('项目不存在或未被删除', ErrorCode.NOT_FOUND)

    const restoreAll = db.transaction(() => {
      db.prepare('UPDATE projects SET deleted_at = NULL WHERE id = ?').run(id)

      const categoryIds = db
        .prepare('SELECT id FROM categories WHERE project_id = ? AND deleted_at IS NOT NULL')
        .all(id) as Array<{ id: string }>

      for (const cat of categoryIds) {
        db.prepare('UPDATE categories SET deleted_at = NULL WHERE id = ?').run(cat.id)

        db.prepare('UPDATE prompts SET deleted_at = NULL WHERE category_id = ? AND deleted_at IS NOT NULL').run(cat.id)
      }
    })

    restoreAll()
  } else if (type === 'category') {
    const item = db.prepare('SELECT id, project_id FROM categories WHERE id = ? AND deleted_at IS NOT NULL').get(id) as { id: string; project_id: string } | undefined
    if (!item) throw new AppError('分类不存在或未被删除', ErrorCode.NOT_FOUND)

    const project = db.prepare('SELECT id FROM projects WHERE id = ? AND deleted_at IS NULL').get(item.project_id)
    if (!project) throw new AppError('所属项目已被删除，请先恢复项目', ErrorCode.BUSINESS_ERROR)

    const restoreAll = db.transaction(() => {
      db.prepare('UPDATE categories SET deleted_at = NULL WHERE id = ?').run(id)
      db.prepare('UPDATE prompts SET deleted_at = NULL WHERE category_id = ? AND deleted_at IS NOT NULL').run(id)
    })

    restoreAll()
  } else if (type === 'prompt') {
    const item = db.prepare('SELECT id, category_id FROM prompts WHERE id = ? AND deleted_at IS NOT NULL').get(id) as { id: string; category_id: string } | undefined
    if (!item) throw new AppError('提示词不存在或未被删除', ErrorCode.NOT_FOUND)

    const category = db.prepare('SELECT id, project_id FROM categories WHERE id = ? AND deleted_at IS NULL').get(item.category_id) as { id: string; project_id: string } | undefined
    if (!category) throw new AppError('所属分类已被删除，请先恢复分类', ErrorCode.BUSINESS_ERROR)

    db.prepare('UPDATE prompts SET deleted_at = NULL WHERE id = ?').run(id)
  } else if (type === 'template') {
    const item = db.prepare('SELECT id FROM public_templates WHERE id = ? AND deleted_at IS NOT NULL').get(id) as { id: string } | undefined
    if (!item) throw new AppError('模板不存在或未被删除', ErrorCode.NOT_FOUND)

    db.prepare('UPDATE public_templates SET deleted_at = NULL WHERE id = ?').run(id)
  }
}

export function permanentDeleteItem(id: string, type: 'project' | 'category' | 'prompt' | 'template'): void {
  const db = getSqlite()

  if (type === 'project') {
    const item = db.prepare('SELECT id, name FROM projects WHERE id = ? AND deleted_at IS NOT NULL').get(id) as { id: string; name: string } | undefined
    if (!item) throw new AppError('项目不存在', ErrorCode.NOT_FOUND)

    const deleteAll = db.transaction(() => {
      const versionIds = db
        .prepare(
          `SELECT v.id FROM versions v
           INNER JOIN prompts p ON v.prompt_id = p.id
           INNER JOIN categories c ON p.category_id = c.id
           WHERE c.project_id = ?`
        )
        .all(id) as Array<{ id: string }>

      for (const v of versionIds) {
        db.prepare('DELETE FROM param_values WHERE version_id = ?').run(v.id)
        const assetIds = db
          .prepare('SELECT id FROM assets WHERE version_id = ?')
          .all(v.id) as Array<{ id: string }>
        for (const a of assetIds) {
          db.prepare('DELETE FROM asset_tags WHERE asset_id = ?').run(a.id)
        }
        db.prepare('DELETE FROM assets WHERE version_id = ?').run(v.id)
      }

      const promptIds = db
        .prepare('SELECT id FROM prompts WHERE category_id IN (SELECT id FROM categories WHERE project_id = ?)')
        .all(id) as Array<{ id: string }>

      for (const p of promptIds) {
        db.prepare('DELETE FROM prompt_tags WHERE prompt_id = ?').run(p.id)
        db.prepare('DELETE FROM versions WHERE prompt_id = ?').run(p.id)
      }

      db.prepare('DELETE FROM prompts WHERE category_id IN (SELECT id FROM categories WHERE project_id = ?)').run(id)
      db.prepare('DELETE FROM categories WHERE project_id = ?').run(id)
      db.prepare('DELETE FROM tags WHERE project_id = ?').run(id)
      db.prepare('DELETE FROM param_fields WHERE template_id IN (SELECT id FROM param_templates WHERE project_id = ?)').run(id)
      db.prepare('DELETE FROM param_templates WHERE project_id = ?').run(id)
      db.prepare('DELETE FROM projects WHERE id = ?').run(id)
    })

    deleteAll()
  } else if (type === 'category') {
    const item = db.prepare('SELECT id FROM categories WHERE id = ? AND deleted_at IS NOT NULL').get(id) as { id: string } | undefined
    if (!item) throw new AppError('分类不存在', ErrorCode.NOT_FOUND)

    const deleteAll = db.transaction(() => {
      const versionIds = db
        .prepare(
          `SELECT v.id FROM versions v
           INNER JOIN prompts p ON v.prompt_id = p.id
           WHERE p.category_id = ?`
        )
        .all(id) as Array<{ id: string }>

      for (const v of versionIds) {
        db.prepare('DELETE FROM param_values WHERE version_id = ?').run(v.id)
        const assetIds = db
          .prepare('SELECT id FROM assets WHERE version_id = ?')
          .all(v.id) as Array<{ id: string }>
        for (const a of assetIds) {
          db.prepare('DELETE FROM asset_tags WHERE asset_id = ?').run(a.id)
        }
        db.prepare('DELETE FROM assets WHERE version_id = ?').run(v.id)
      }

      const promptIds = db
        .prepare('SELECT id FROM prompts WHERE category_id = ?')
        .all(id) as Array<{ id: string }>

      for (const p of promptIds) {
        db.prepare('DELETE FROM prompt_tags WHERE prompt_id = ?').run(p.id)
        db.prepare('DELETE FROM versions WHERE prompt_id = ?').run(p.id)
      }

      db.prepare('DELETE FROM prompts WHERE category_id = ?').run(id)
      db.prepare('DELETE FROM categories WHERE id = ?').run(id)
    })

    deleteAll()
  } else if (type === 'prompt') {
    const item = db.prepare('SELECT id FROM prompts WHERE id = ? AND deleted_at IS NOT NULL').get(id) as { id: string } | undefined
    if (!item) throw new AppError('提示词不存在', ErrorCode.NOT_FOUND)

    const deleteAll = db.transaction(() => {
      const versionIds = db
        .prepare('SELECT id FROM versions WHERE prompt_id = ?')
        .all(id) as Array<{ id: string }>

      for (const v of versionIds) {
        db.prepare('DELETE FROM param_values WHERE version_id = ?').run(v.id)
        const assetIds = db
          .prepare('SELECT id FROM assets WHERE version_id = ?')
          .all(v.id) as Array<{ id: string }>
        for (const a of assetIds) {
          db.prepare('DELETE FROM asset_tags WHERE asset_id = ?').run(a.id)
        }
        db.prepare('DELETE FROM assets WHERE version_id = ?').run(v.id)
      }

      db.prepare('DELETE FROM versions WHERE prompt_id = ?').run(id)
      db.prepare('DELETE FROM prompt_tags WHERE prompt_id = ?').run(id)
      db.prepare('DELETE FROM prompts WHERE id = ?').run(id)
    })

    deleteAll()
  } else if (type === 'template') {
    const item = db.prepare('SELECT id FROM public_templates WHERE id = ? AND deleted_at IS NOT NULL').get(id) as { id: string } | undefined
    if (!item) throw new AppError('模板不存在', ErrorCode.NOT_FOUND)

    const deleteAll = db.transaction(() => {
      db.prepare('DELETE FROM template_param_values WHERE template_id = ?').run(id)
      db.prepare('DELETE FROM public_templates WHERE id = ?').run(id)
    })

    deleteAll()
  }
}

export function emptyRecycleBin(): void {
  const db = getSqlite()

  const items = listDeletedItems()
  const deleteAll = db.transaction(() => {
    for (const item of items) {
      permanentDeleteItemInner(db, item.id, item.type)
    }
  })

  deleteAll()
}

function permanentDeleteItemInner(db: any, id: string, type: 'project' | 'category' | 'prompt' | 'template'): void {
  if (type === 'project') {
    const versionIds = db
      .prepare(
        `SELECT v.id FROM versions v
         INNER JOIN prompts p ON v.prompt_id = p.id
         INNER JOIN categories c ON p.category_id = c.id
         WHERE c.project_id = ?`
      )
      .all(id) as Array<{ id: string }>

    for (const v of versionIds) {
      db.prepare('DELETE FROM param_values WHERE version_id = ?').run(v.id)
      const assetIds = db.prepare('SELECT id FROM assets WHERE version_id = ?').all(v.id) as Array<{ id: string }>
      for (const a of assetIds) {
        db.prepare('DELETE FROM asset_tags WHERE asset_id = ?').run(a.id)
      }
      db.prepare('DELETE FROM assets WHERE version_id = ?').run(v.id)
    }

    const promptIds = db
      .prepare('SELECT id FROM prompts WHERE category_id IN (SELECT id FROM categories WHERE project_id = ?)')
      .all(id) as Array<{ id: string }>

    for (const p of promptIds) {
      db.prepare('DELETE FROM prompt_tags WHERE prompt_id = ?').run(p.id)
      db.prepare('DELETE FROM versions WHERE prompt_id = ?').run(p.id)
    }

    db.prepare('DELETE FROM prompts WHERE category_id IN (SELECT id FROM categories WHERE project_id = ?)').run(id)
    db.prepare('DELETE FROM categories WHERE project_id = ?').run(id)
    db.prepare('DELETE FROM tags WHERE project_id = ?').run(id)
    db.prepare('DELETE FROM param_fields WHERE template_id IN (SELECT id FROM param_templates WHERE project_id = ?)').run(id)
    db.prepare('DELETE FROM param_templates WHERE project_id = ?').run(id)
    db.prepare('DELETE FROM projects WHERE id = ?').run(id)
  } else if (type === 'category') {
    const versionIds = db
      .prepare(
        `SELECT v.id FROM versions v
         INNER JOIN prompts p ON v.prompt_id = p.id
         WHERE p.category_id = ?`
      )
      .all(id) as Array<{ id: string }>

    for (const v of versionIds) {
      db.prepare('DELETE FROM param_values WHERE version_id = ?').run(v.id)
      const assetIds = db.prepare('SELECT id FROM assets WHERE version_id = ?').all(v.id) as Array<{ id: string }>
      for (const a of assetIds) {
        db.prepare('DELETE FROM asset_tags WHERE asset_id = ?').run(a.id)
      }
      db.prepare('DELETE FROM assets WHERE version_id = ?').run(v.id)
    }

    const promptIds = db.prepare('SELECT id FROM prompts WHERE category_id = ?').all(id) as Array<{ id: string }>
    for (const p of promptIds) {
      db.prepare('DELETE FROM prompt_tags WHERE prompt_id = ?').run(p.id)
      db.prepare('DELETE FROM versions WHERE prompt_id = ?').run(p.id)
    }

    db.prepare('DELETE FROM prompts WHERE category_id = ?').run(id)
    db.prepare('DELETE FROM categories WHERE id = ?').run(id)
  } else if (type === 'prompt') {
    const versionIds = db.prepare('SELECT id FROM versions WHERE prompt_id = ?').all(id) as Array<{ id: string }>

    for (const v of versionIds) {
      db.prepare('DELETE FROM param_values WHERE version_id = ?').run(v.id)
      const assetIds = db.prepare('SELECT id FROM assets WHERE version_id = ?').all(v.id) as Array<{ id: string }>
      for (const a of assetIds) {
        db.prepare('DELETE FROM asset_tags WHERE asset_id = ?').run(a.id)
      }
      db.prepare('DELETE FROM assets WHERE version_id = ?').run(v.id)
    }

    db.prepare('DELETE FROM versions WHERE prompt_id = ?').run(id)
    db.prepare('DELETE FROM prompt_tags WHERE prompt_id = ?').run(id)
    db.prepare('DELETE FROM prompts WHERE id = ?').run(id)
  } else if (type === 'template') {
    db.prepare('DELETE FROM template_param_values WHERE template_id = ?').run(id)
    db.prepare('DELETE FROM public_templates WHERE id = ?').run(id)
  }
}

export function cleanupExpiredItems(days: number = 30): number {
  const db = getSqlite()
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const items = listDeletedItems().filter(item => {
    if (!item.deletedAt) return false
    return item.deletedAt < cutoffDate
  })

  if (items.length === 0) return 0

  const deleteAll = db.transaction(() => {
    for (const item of items) {
      permanentDeleteItemInner(db, item.id, item.type)
    }
  })

  deleteAll()
  return items.length
}
