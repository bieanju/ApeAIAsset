import { getSqlite } from './database'
import type { CreationAccount } from '../../src/types'

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

export function getCreationAccounts(): CreationAccount[] {
  const db = getSqlite()
  const result = db
    .prepare(
      'SELECT id, platform, platform_name as platformName, account_name as accountName, profile_id as profileId, remarks, created_at as createdAt, updated_at as updatedAt FROM creation_accounts ORDER BY created_at DESC'
    )
    .all() as CreationAccount[]
  return deepClone(result)
}

function getCreationAccountInternal(id: string): CreationAccount | undefined {
  const db = getSqlite()
  const result = db
    .prepare(
      'SELECT id, platform, platform_name as platformName, account_name as accountName, profile_id as profileId, remarks, created_at as createdAt, updated_at as updatedAt FROM creation_accounts WHERE id = ?'
    )
    .get(id) as CreationAccount | undefined
  return result ? deepClone(result) : undefined
}

export function getCreationAccount(id: string): CreationAccount | undefined {
  return getCreationAccountInternal(id)
}

export function createCreationAccount(data: {
  platform: string
  platformName: string
  accountName: string
  profileId: string
  remarks?: string
}): CreationAccount {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  
  db.prepare(
    'INSERT INTO creation_accounts (id, platform, platform_name, account_name, profile_id, remarks, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, data.platform, data.platformName, data.accountName, data.profileId, data.remarks || null, now, now)
  
  const result = getCreationAccountInternal(id)!
  return deepClone(result)
}

export function updateCreationAccount(
  id: string,
  data: Partial<{
    platform?: string
    platformName?: string
    accountName?: string
    profileId?: string
    remarks?: string
  }>
): CreationAccount {
  const db = getSqlite()
  const now = new Date().toISOString()
  
  const updates: string[] = []
  const values: unknown[] = []
  
  if (data.platform !== undefined) {
    updates.push('platform = ?')
    values.push(data.platform)
  }
  if (data.platformName !== undefined) {
    updates.push('platform_name = ?')
    values.push(data.platformName)
  }
  if (data.accountName !== undefined) {
    updates.push('account_name = ?')
    values.push(data.accountName)
  }
  if (data.profileId !== undefined) {
    updates.push('profile_id = ?')
    values.push(data.profileId)
  }
  if (data.remarks !== undefined) {
    updates.push('remarks = ?')
    values.push(data.remarks || null)
  }
  
  if (updates.length > 0) {
    updates.push('updated_at = ?')
    values.push(now)
    values.push(id)
    db.prepare(`UPDATE creation_accounts SET ${updates.join(', ')} WHERE id = ?`).run(...values)
  }
  
  const result = getCreationAccountInternal(id)!
  return deepClone(result)
}

export function deleteCreationAccount(id: string): void {
  const db = getSqlite()
  db.prepare('DELETE FROM creation_accounts WHERE id = ?').run(id)
}
