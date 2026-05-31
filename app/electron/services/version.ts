import { getSqlite } from './database'
import { logActivity } from './activityLog'
import { AppError, ErrorCode } from '../ipc/errors'
import type { Version, ParamValue } from '../../src/types'

export function getVersionsByPrompt(promptId: string): Version[] {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, prompt_id as promptId, version_number as versionNumber, content, note, created_at as createdAt FROM versions WHERE prompt_id = ? ORDER BY version_number DESC'
    )
    .all(promptId) as Version[]
}

export function getVersionById(id: string): Version | undefined {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, prompt_id as promptId, version_number as versionNumber, content, note, created_at as createdAt FROM versions WHERE id = ?'
    )
    .get(id) as Version | undefined
}

export function createVersion(data: {
  promptId: string
  content: string
  note?: string
}): Version {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  const maxVersion = db
    .prepare('SELECT MAX(version_number) as maxNum FROM versions WHERE prompt_id = ?')
    .get(data.promptId) as { maxNum: number | null }

  const versionNumber = (maxVersion.maxNum ?? 0) + 1

  const createWithUpdate = db.transaction(() => {
    db.prepare(
      'INSERT INTO versions (id, prompt_id, version_number, content, note, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(id, data.promptId, versionNumber, data.content, data.note ?? null, now)

    db.prepare('UPDATE prompts SET latest_version_id = ?, updated_at = ? WHERE id = ?').run(
      id,
      now,
      data.promptId
    )

    logActivity('create', 'version', id, undefined, `创建版本 v${versionNumber}`)
  })

  createWithUpdate()
  return getVersionById(id)!
}

export function updateVersionContent(id: string, content: string): Version {
  const db = getSqlite()
  const existing = getVersionById(id)
  if (!existing) throw new AppError('版本不存在', ErrorCode.NOT_FOUND)

  db.prepare('UPDATE versions SET content = ? WHERE id = ?').run(content, id)
  return getVersionById(id)!
}

export function updateVersionNote(id: string, note: string): Version {
  const db = getSqlite()
  const existing = getVersionById(id)
  if (!existing) throw new AppError('版本不存在', ErrorCode.NOT_FOUND)

  db.prepare('UPDATE versions SET note = ? WHERE id = ?').run(note, id)
  return getVersionById(id)!
}

export function deleteVersion(id: string): void {
  const db = getSqlite()
  const existing = getVersionById(id)
  if (!existing) throw new AppError('版本不存在', ErrorCode.NOT_FOUND)

  const deleteAll = db.transaction(() => {
    const assetIds = db
      .prepare('SELECT id FROM assets WHERE version_id = ?')
      .all(id) as Array<{ id: string }>

    for (const a of assetIds) {
      db.prepare('DELETE FROM asset_tags WHERE asset_id = ?').run(a.id)
    }
    db.prepare('DELETE FROM assets WHERE version_id = ?').run(id)
    db.prepare('DELETE FROM param_values WHERE version_id = ?').run(id)
    db.prepare('DELETE FROM versions WHERE id = ?').run(id)

    const latestVersion = db
      .prepare(
        'SELECT id FROM versions WHERE prompt_id = ? ORDER BY version_number DESC LIMIT 1'
      )
      .get(existing.promptId) as { id: string } | undefined

    const now = new Date().toISOString()
    db.prepare('UPDATE prompts SET latest_version_id = ?, updated_at = ? WHERE id = ?').run(
      latestVersion?.id ?? null,
      now,
      existing.promptId
    )

    logActivity('delete', 'version', id, undefined, `删除版本 v${existing.versionNumber}`)
  })

  deleteAll()
}

export function getVersionParamValues(versionId: string): ParamValue[] {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, version_id as versionId, field_id as fieldId, value FROM param_values WHERE version_id = ?'
    )
    .all(versionId) as ParamValue[]
}

export function setVersionParamValues(
  versionId: string,
  values: Array<{ fieldId: string; value: string | null }>
): void {
  const db = getSqlite()

  const upsert = db.transaction(() => {
    for (const v of values) {
      const existing = db
        .prepare('SELECT id FROM param_values WHERE version_id = ? AND field_id = ?')
        .get(versionId, v.fieldId) as { id: string } | undefined

      if (existing) {
        db.prepare('UPDATE param_values SET value = ? WHERE id = ?').run(v.value, existing.id)
      } else {
        const id = crypto.randomUUID()
        db.prepare(
          'INSERT INTO param_values (id, version_id, field_id, value) VALUES (?, ?, ?, ?)'
        ).run(id, versionId, v.fieldId, v.value)
      }
    }
  })

  upsert()
}

export function compareVersions(
  oldVersionId: string,
  newVersionId: string
): {
  oldVersion: Version
  newVersion: Version
} {
  const oldVersion = getVersionById(oldVersionId)
  const newVersion = getVersionById(newVersionId)

  if (!oldVersion) throw new AppError('旧版本不存在', ErrorCode.NOT_FOUND)
  if (!newVersion) throw new AppError('新版本不存在', ErrorCode.NOT_FOUND)

  return { oldVersion, newVersion }
}
