import { getSqlite } from './database'
import { logActivity } from './activityLog'
import type { ParamTemplate, ParamField } from '../../src/types'

export function getParamTemplateByProjectAndType(
  projectId: string,
  contentType: string
): (ParamTemplate & { fields: ParamField[] }) | undefined {
  const db = getSqlite()
  const template = db
    .prepare(
      'SELECT id, project_id as projectId, content_type as contentType, created_at as createdAt FROM param_templates WHERE project_id = ? AND content_type = ?'
    )
    .get(projectId, contentType) as ParamTemplate | undefined

  if (!template) return undefined

  const fields = db
    .prepare(
      'SELECT id, template_id as templateId, name, field_type as fieldType, options, required, sort_order as sortOrder, is_deleted as isDeleted FROM param_fields WHERE template_id = ? AND is_deleted = 0 ORDER BY sort_order ASC'
    )
    .all(template.id) as ParamField[]

  return { ...template, fields }
}

export function createParamTemplate(data: {
  projectId: string
  contentType: string
  fields: Array<{ name: string; fieldType: string; options?: string; required?: number; sortOrder?: number }>
}): ParamTemplate & { fields: ParamField[] } {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  const createWithFields = db.transaction(() => {
    db.prepare(
      'INSERT INTO param_templates (id, project_id, content_type, created_at) VALUES (?, ?, ?, ?)'
    ).run(id, data.projectId, data.contentType, now)

    for (const field of data.fields) {
      const fieldId = crypto.randomUUID()
      db.prepare(
        'INSERT INTO param_fields (id, template_id, name, field_type, options, required, sort_order, is_deleted) VALUES (?, ?, ?, ?, ?, ?, ?, 0)'
      ).run(
        fieldId,
        id,
        field.name,
        field.fieldType,
        field.options ?? null,
        field.required ?? 0,
        field.sortOrder ?? 0
      )
    }

    logActivity('create', 'project', data.projectId, undefined, `创建参数模板: ${data.contentType}`)
  })

  createWithFields()
  return getParamTemplateByProjectAndType(data.projectId, data.contentType)!
}

export function addParamField(
  templateId: string,
  data: { name: string; fieldType: string; options?: string; required?: number; sortOrder?: number }
): ParamField {
  const db = getSqlite()
  const id = crypto.randomUUID()

  db.prepare(
    'INSERT INTO param_fields (id, template_id, name, field_type, options, required, sort_order, is_deleted) VALUES (?, ?, ?, ?, ?, ?, ?, 0)'
  ).run(id, templateId, data.name, data.fieldType, data.options ?? null, data.required ?? 0, data.sortOrder ?? 0)

  return db
    .prepare(
      'SELECT id, template_id as templateId, name, field_type as fieldType, options, required, sort_order as sortOrder, is_deleted as isDeleted FROM param_fields WHERE id = ?'
    )
    .get(id) as ParamField
}

export function updateParamField(
  id: string,
  data: Partial<Pick<ParamField, 'name' | 'fieldType' | 'options' | 'required' | 'sortOrder'>>
): ParamField {
  const db = getSqlite()
  const updates: string[] = []
  const values: unknown[] = []

  if (data.name !== undefined) {
    updates.push('name = ?')
    values.push(data.name)
  }
  if (data.fieldType !== undefined) {
    updates.push('field_type = ?')
    values.push(data.fieldType)
  }
  if (data.options !== undefined) {
    updates.push('options = ?')
    values.push(data.options)
  }
  if (data.required !== undefined) {
    updates.push('required = ?')
    values.push(data.required)
  }
  if (data.sortOrder !== undefined) {
    updates.push('sort_order = ?')
    values.push(data.sortOrder)
  }

  if (updates.length === 0) {
    return db
      .prepare(
        'SELECT id, template_id as templateId, name, field_type as fieldType, options, required, sort_order as sortOrder, is_deleted as isDeleted FROM param_fields WHERE id = ?'
      )
      .get(id) as ParamField
  }

  values.push(id)
  db.prepare(`UPDATE param_fields SET ${updates.join(', ')} WHERE id = ?`).run(...values)

  return db
    .prepare(
      'SELECT id, template_id as templateId, name, field_type as fieldType, options, required, sort_order as sortOrder, is_deleted as isDeleted FROM param_fields WHERE id = ?'
    )
    .get(id) as ParamField
}

export function deleteParamField(id: string): void {
  const db = getSqlite()
  db.prepare('UPDATE param_fields SET is_deleted = 1 WHERE id = ?').run(id)
}

export function getParamFieldsByTemplate(templateId: string): ParamField[] {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, template_id as templateId, name, field_type as fieldType, options, required, sort_order as sortOrder, is_deleted as isDeleted FROM param_fields WHERE template_id = ? AND is_deleted = 0 ORDER BY sort_order ASC'
    )
    .all(templateId) as ParamField[]
}
