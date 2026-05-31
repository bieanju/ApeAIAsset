import { getSqlite } from './database'
import { logActivity } from './activityLog'
import type { TemplateCategory, PublicTemplate, TemplateParamValue } from '../../src/types'

export function getTemplateCategories(contentType?: string): TemplateCategory[] {
  const db = getSqlite()
  if (contentType) {
    return db
      .prepare(
        'SELECT id, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt FROM template_categories WHERE content_type = ? ORDER BY sort_order ASC'
      )
      .all(contentType) as TemplateCategory[]
  }
  return db
    .prepare(
      'SELECT id, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt FROM template_categories ORDER BY content_type ASC, sort_order ASC'
    )
    .all() as TemplateCategory[]
}

export function createTemplateCategory(data: {
  name: string
  contentType: string
  sortOrder?: number
}): TemplateCategory {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  db.prepare(
    'INSERT INTO template_categories (id, name, content_type, sort_order, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(id, data.name, data.contentType, data.sortOrder ?? 0, now)

  return db
    .prepare(
      'SELECT id, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt FROM template_categories WHERE id = ?'
    )
    .get(id) as TemplateCategory
}

export function updateTemplateCategory(
  id: string,
  data: Partial<Pick<TemplateCategory, 'name' | 'sortOrder'>>
): TemplateCategory {
  const db = getSqlite()
  const updates: string[] = []
  const values: unknown[] = []

  if (data.name !== undefined) {
    updates.push('name = ?')
    values.push(data.name)
  }
  if (data.sortOrder !== undefined) {
    updates.push('sort_order = ?')
    values.push(data.sortOrder)
  }

  if (updates.length === 0) {
    return db
      .prepare(
        'SELECT id, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt FROM template_categories WHERE id = ?'
      )
      .get(id) as TemplateCategory
  }

  values.push(id)
  db.prepare(`UPDATE template_categories SET ${updates.join(', ')} WHERE id = ?`).run(...values)

  return db
    .prepare(
      'SELECT id, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt FROM template_categories WHERE id = ?'
    )
    .get(id) as TemplateCategory
}

export function deleteTemplateCategory(id: string): void {
  const db = getSqlite()
  const now = new Date().toISOString()
  db.prepare('UPDATE public_templates SET deleted_at = ? WHERE category_id = ? AND deleted_at IS NULL').run(now, id)
  db.prepare('DELETE FROM template_categories WHERE id = ?').run(id)
}

export function getPublicTemplates(categoryId?: string, contentType?: string): PublicTemplate[] {
  const db = getSqlite()
  let sql =
    'SELECT id, category_id as categoryId, name, content_type as contentType, content, description, use_count as useCount, created_at as createdAt, updated_at as updatedAt FROM public_templates'
  const conditions: string[] = ['deleted_at IS NULL']
  const params: unknown[] = []

  if (categoryId) {
    conditions.push('category_id = ?')
    params.push(categoryId)
  }
  if (contentType) {
    conditions.push('content_type = ?')
    params.push(contentType)
  }

  sql += ' WHERE ' + conditions.join(' AND ')
  sql += ' ORDER BY use_count DESC, updated_at DESC'

  return db.prepare(sql).all(...params) as PublicTemplate[]
}

export function getPublicTemplateById(id: string): PublicTemplate | undefined {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, category_id as categoryId, name, content_type as contentType, content, description, use_count as useCount, created_at as createdAt, updated_at as updatedAt FROM public_templates WHERE id = ? AND deleted_at IS NULL'
    )
    .get(id) as PublicTemplate | undefined
}

export function createPublicTemplate(data: {
  categoryId: string
  name: string
  contentType: string
  content: string
  description?: string
  paramValues?: Array<{ fieldName: string; fieldType: string; value: string | null }>
}): PublicTemplate {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  const createWithParams = db.transaction(() => {
    db.prepare(
      'INSERT INTO public_templates (id, category_id, name, content_type, content, description, use_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)'
    ).run(id, data.categoryId, data.name, data.contentType, data.content, data.description ?? null, now, now)

    if (data.paramValues) {
      for (const pv of data.paramValues) {
        const pvId = crypto.randomUUID()
        db.prepare(
          'INSERT INTO template_param_values (id, template_id, field_name, field_type, value) VALUES (?, ?, ?, ?, ?)'
        ).run(pvId, id, pv.fieldName, pv.fieldType, pv.value)
      }
    }

    logActivity('create', 'prompt', id, data.name, '创建公共模板')
  })

  createWithParams()
  return getPublicTemplateById(id)!
}

export function updatePublicTemplate(
  id: string,
  data: Partial<Pick<PublicTemplate, 'name' | 'content' | 'description' | 'categoryId'>>
): PublicTemplate {
  const db = getSqlite()
  const now = new Date().toISOString()
  const updates: string[] = []
  const values: unknown[] = []

  if (data.name !== undefined) {
    updates.push('name = ?')
    values.push(data.name)
  }
  if (data.content !== undefined) {
    updates.push('content = ?')
    values.push(data.content)
  }
  if (data.description !== undefined) {
    updates.push('description = ?')
    values.push(data.description)
  }
  if (data.categoryId !== undefined) {
    updates.push('category_id = ?')
    values.push(data.categoryId)
  }

  updates.push('updated_at = ?')
  values.push(now)
  values.push(id)

  db.prepare(`UPDATE public_templates SET ${updates.join(', ')} WHERE id = ?`).run(...values)

  return getPublicTemplateById(id)!
}

export function deletePublicTemplate(id: string): void {
  const db = getSqlite()
  const now = new Date().toISOString()
  db.prepare('UPDATE public_templates SET deleted_at = ? WHERE id = ?').run(now, id)
}

export function incrementTemplateUseCount(id: string): void {
  const db = getSqlite()
  db.prepare('UPDATE public_templates SET use_count = use_count + 1, updated_at = ? WHERE id = ?').run(
    new Date().toISOString(),
    id
  )
}

export function getTemplateParamValues(templateId: string): TemplateParamValue[] {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, template_id as templateId, field_name as fieldName, field_type as fieldType, value FROM template_param_values WHERE template_id = ?'
    )
    .all(templateId) as TemplateParamValue[]
}
