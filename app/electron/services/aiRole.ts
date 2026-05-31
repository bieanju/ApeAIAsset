import { getSqlite } from './database'
import { AppError, ErrorCode } from '../ipc/errors'
import crypto from 'node:crypto'

interface AIRoleRow {
  id: string
  name: string
  type: string
  category: string
  system_prompt: string
  description: string | null
  is_builtin: number
  is_enabled: number
  sort_order: number
  created_at: string
  updated_at: string
}

function generateId(): string {
  return crypto.randomUUID()
}

function rowToRole(row: AIRoleRow) {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    category: row.category,
    systemPrompt: row.system_prompt,
    description: row.description,
    isBuiltin: row.is_builtin === 1,
    isEnabled: row.is_enabled === 1,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

// ==================== 智能体角色 CRUD ====================

export function listRoles() {
  const db = getSqlite()
  const rows = db.prepare('SELECT * FROM ai_roles ORDER BY type ASC, sort_order ASC').all() as AIRoleRow[]
  return rows.map(rowToRole)
}

export function listRolesByType(type: string) {
  const db = getSqlite()
  const rows = db.prepare('SELECT * FROM ai_roles WHERE type = ? ORDER BY sort_order ASC').all(type) as AIRoleRow[]
  return rows.map(rowToRole)
}

export function getRoleById(id: string) {
  const db = getSqlite()
  const row = db.prepare('SELECT * FROM ai_roles WHERE id = ?').get(id) as AIRoleRow | undefined
  if (!row) throw new AppError('智能体角色不存在', ErrorCode.NOT_FOUND)
  return rowToRole(row)
}

export function getRoleByName(name: string) {
  const db = getSqlite()
  const row = db.prepare('SELECT * FROM ai_roles WHERE name = ?').get(name) as AIRoleRow | undefined
  return row ? rowToRole(row) : undefined
}

export function getRoleSystemPrompt(name: string): string | undefined {
  const db = getSqlite()
  const row = db.prepare('SELECT system_prompt FROM ai_roles WHERE name = ? AND is_enabled = 1').get(name) as { system_prompt: string } | undefined
  return row?.system_prompt
}

export function createRole(data: {
  name: string
  type: 'text' | 'vision'
  category: string
  systemPrompt: string
  description?: string
  sortOrder?: number
}) {
  const db = getSqlite()
  const id = generateId()
  const now = new Date().toISOString()

  db.prepare(
    'INSERT INTO ai_roles (id, name, type, category, system_prompt, description, is_builtin, is_enabled, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, 1, ?, ?, ?)'
  ).run(id, data.name, data.type, data.category, data.systemPrompt, data.description || null, data.sortOrder || 0, now, now)

  return getRoleById(id)
}

export function updateRole(id: string, data: {
  name?: string
  type?: 'text' | 'vision'
  category?: string
  systemPrompt?: string
  description?: string | null
  isEnabled?: boolean
  sortOrder?: number
}) {
  const db = getSqlite()
  const role = getRoleById(id)
  if (!role) throw new AppError('智能体角色不存在', ErrorCode.NOT_FOUND)

  const now = new Date().toISOString()
  const sets: string[] = []
  const values: any[] = []

  if (data.name !== undefined) { sets.push('name = ?'); values.push(data.name) }
  if (data.type !== undefined) { sets.push('type = ?'); values.push(data.type) }
  if (data.category !== undefined) { sets.push('category = ?'); values.push(data.category) }
  if (data.systemPrompt !== undefined) { sets.push('system_prompt = ?'); values.push(data.systemPrompt) }
  if (data.description !== undefined) { sets.push('description = ?'); values.push(data.description) }
  if (data.isEnabled !== undefined) { sets.push('is_enabled = ?'); values.push(data.isEnabled ? 1 : 0) }
  if (data.sortOrder !== undefined) { sets.push('sort_order = ?'); values.push(data.sortOrder) }

  sets.push('updated_at = ?')
  values.push(now)
  values.push(id)

  db.prepare(`UPDATE ai_roles SET ${sets.join(', ')} WHERE id = ?`).run(...values)

  return getRoleById(id)
}

export function deleteRole(id: string) {
  const db = getSqlite()
  const role = getRoleById(id)
  if (!role) throw new AppError('智能体角色不存在', ErrorCode.NOT_FOUND)
  if (role.isBuiltin) throw new AppError('内置智能体角色不可删除', ErrorCode.BUSINESS_ERROR)
  db.prepare('DELETE FROM ai_roles WHERE id = ?').run(id)
}
