import { getSqlite } from './database'
import type { ActionType, TargetType } from '../../src/types'

export function logActivity(
  action: ActionType,
  targetType: TargetType,
  targetId: string,
  targetName?: string,
  detail?: string,
): void {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const createdAt = new Date().toISOString()

  db.prepare(
    'INSERT INTO activity_logs (id, action, target_type, target_id, target_name, detail, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, action, targetType, targetId, targetName ?? null, detail ?? null, createdAt)
}

export function getRecentLogs(limit = 20): Array<{
  id: string
  action: string
  targetType: string
  targetId: string
  targetName: string | null
  detail: string | null
  createdAt: string
}> {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, action, target_type as targetType, target_id as targetId, target_name as targetName, detail, created_at as createdAt FROM activity_logs ORDER BY created_at DESC LIMIT ?'
    )
    .all(limit) as Array<{
    id: string
    action: string
    targetType: string
    targetId: string
    targetName: string | null
    detail: string | null
    createdAt: string
  }>
}
