import { getSqlite } from './database'
import { logActivity } from './activityLog'
import { getSettings, toRelativePath, toAbsolutePath } from './settings'
import { AppError, ErrorCode } from '../ipc/errors'
import { escapeLike } from './utils'
import type { Asset } from '../../src/types'
import fs from 'node:fs'
import path from 'node:path'
import { clipboard, nativeImage, shell } from 'electron'

function getProjectIdFromVersionId(versionId: string): string {
  const db = getSqlite()
  const result = db
    .prepare(
      `SELECT p.id 
       FROM versions v
       INNER JOIN prompts pr ON v.prompt_id = pr.id
       INNER JOIN categories c ON pr.category_id = c.id
       INNER JOIN projects p ON c.project_id = p.id
       WHERE v.id = ?`
    )
    .get(versionId) as { id: string } | undefined
  
  if (!result) {
    throw new AppError('无法从版本ID获取项目ID', ErrorCode.BUSINESS_ERROR)
  }
  return result.id
}

function generateStoragePath(assetId: string, versionId: string, originalFileName: string): string {
  const settings = getSettings()
  const projectId = getProjectIdFromVersionId(versionId)
  
  const versionDir = path.join(settings.storagePath, projectId, versionId)
  
  if (!fs.existsSync(versionDir)) {
    fs.mkdirSync(versionDir, { recursive: true })
  }
  
  const ext = path.extname(originalFileName)
  const baseName = path.basename(originalFileName, ext)
  const safeBaseName = baseName.replace(/[<>:"/\\|?*]/g, '_')
  const newFileName = `${assetId}-${safeBaseName}${ext}`
  
  return path.join(versionDir, newFileName)
}

function copyFileToStorage(sourcePath: string, destPath: string): string {
  if (!fs.existsSync(sourcePath)) {
    throw new AppError(`源文件不存在: ${sourcePath}`, ErrorCode.NOT_FOUND)
  }

  const destDir = path.dirname(destPath)
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true })
  }

  fs.copyFileSync(sourcePath, destPath)

  // 返回相对于 storagePath 的路径
  return toRelativePath(destPath)
}

function deleteAssetFile(filePath: string): void {
  // 将相对路径转为绝对路径
  const absolutePath = toAbsolutePath(filePath)

  if (fs.existsSync(absolutePath)) {
    try {
      fs.unlinkSync(absolutePath)

      const dir = path.dirname(absolutePath)
      if (fs.existsSync(dir) && fs.readdirSync(dir).length === 0) {
        try {
          fs.rmdirSync(dir)
        } catch {
          // 忽略删除目录失败
        }
      }
    } catch (error) {
      console.error('删除资产文件失败:', error)
    }
  }
}

export function getAssetsByVersion(versionId: string): Asset[] {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, version_id as versionId, name, file_path as filePath, file_size as fileSize, file_type as fileType, content_type as contentType, created_at as createdAt FROM assets WHERE version_id = ? ORDER BY created_at ASC'
    )
    .all(versionId) as Asset[]
}

export function getAssetById(id: string): Asset | undefined {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, version_id as versionId, name, file_path as filePath, file_size as fileSize, file_type as fileType, content_type as contentType, created_at as createdAt FROM assets WHERE id = ?'
    )
    .get(id) as Asset | undefined
}

export function addAsset(data: {
  versionId: string
  name: string
  filePath: string
  fileSize: number
  fileType: string
  contentType: string
}): Asset {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  let relativeFilePath = data.filePath

  try {
    const storagePath = generateStoragePath(id, data.versionId, data.name)
    relativeFilePath = copyFileToStorage(data.filePath, storagePath)
  } catch (error) {
    console.warn('复制文件到存储目录失败，尝试直接存储相对路径:', error)
    // 如果复制失败，尝试将原路径转为相对路径
    relativeFilePath = toRelativePath(data.filePath)
  }

  db.prepare(
    'INSERT INTO assets (id, version_id, name, file_path, file_size, file_type, content_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, data.versionId, data.name, relativeFilePath, data.fileSize, data.fileType, data.contentType, now)

  logActivity('create', 'asset', id, data.name)
  return getAssetById(id)!
}

export function addAssetsBatch(
  versionId: string,
  files: Array<{
    name: string
    filePath: string
    fileSize: number
    fileType: string
    contentType: string
  }>
): Asset[] {
  const db = getSqlite()
  const results: Asset[] = []

  const insertBatch = db.transaction(() => {
    for (const file of files) {
      const asset = addAsset({ versionId, ...file })
      results.push(asset)
    }
  })

  insertBatch()
  return results
}

export function deleteAsset(id: string): void {
  const db = getSqlite()
  const existing = getAssetById(id)
  if (!existing) throw new AppError('资产不存在', ErrorCode.NOT_FOUND)

  db.prepare('DELETE FROM asset_tags WHERE asset_id = ?').run(id)
  db.prepare('DELETE FROM assets WHERE id = ?').run(id)

  deleteAssetFile(existing.filePath)

  logActivity('delete', 'asset', id, existing.name)
}

export function copyImageToClipboard(assetId: string): boolean {
  const asset = getAssetById(assetId)
  if (!asset) throw new AppError('资产不存在', ErrorCode.NOT_FOUND)

  if (asset.contentType !== 'image') {
    throw new AppError('只有图片资产支持复制到剪贴板', ErrorCode.VALIDATION_ERROR)
  }

  // 将相对路径转为绝对路径
  const absolutePath = toAbsolutePath(asset.filePath)

  if (!fs.existsSync(absolutePath)) {
    throw new AppError('文件不存在', ErrorCode.NOT_FOUND)
  }

  const image = nativeImage.createFromPath(absolutePath)
  if (image.isEmpty()) {
    throw new AppError('无法读取图片文件', ErrorCode.BUSINESS_ERROR)
  }

  clipboard.writeImage(image)
  return true
}

export function openFileInExplorer(filePath: string): void {
  // 将相对路径转为绝对路径
  const absolutePath = toAbsolutePath(filePath)

  if (!fs.existsSync(absolutePath)) {
    throw new AppError('文件不存在', ErrorCode.NOT_FOUND)
  }
  shell.showItemInFolder(absolutePath)
}

export function readFileContent(filePath: string): string {
  // 将相对路径转为绝对路径
  const absolutePath = toAbsolutePath(filePath)

  if (!fs.existsSync(absolutePath)) {
    throw new AppError('文件不存在', ErrorCode.NOT_FOUND)
  }
  return fs.readFileSync(absolutePath, 'utf-8')
}

export function getAssetLocalUrl(filePath: string): string {
  // 将相对路径转为绝对路径
  const absolutePath = toAbsolutePath(filePath)

  if (!fs.existsSync(absolutePath)) {
    return ''
  }
  try {
    const fileBuffer = fs.readFileSync(absolutePath)
    const base64Data = fileBuffer.toString('base64')
    const ext = path.extname(absolutePath).toLowerCase().slice(1) || 'png'
    const mimeTypeMap: Record<string, string> = {
      png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
      webp: 'image/webp', svg: 'image/svg+xml', mp4: 'video/mp4', webm: 'video/webm',
      mp3: 'audio/mpeg', wav: 'audio/wav', txt: 'text/plain'
    }
    const mimeType = mimeTypeMap[ext] || 'application/octet-stream'
    return `data:${mimeType};base64,${base64Data}`
  } catch (error) {
    console.error('Failed to convert file to base64:', error)
    const normalizedPath = absolutePath.replace(/\\/g, '/')
    return `file://${normalizedPath}`
  }
}

export function getAssetTags(assetId: string): Array<{ id: string; name: string; color: string }> {
  const db = getSqlite()
  return db
    .prepare(
      `SELECT t.id, t.name, t.color FROM tags t
       INNER JOIN asset_tags at ON t.id = at.tag_id
       WHERE at.asset_id = ?`
    )
    .all(assetId) as Array<{ id: string; name: string; color: string }>
}

export function addTagToAsset(assetId: string, tagId: string): void {
  const db = getSqlite()
  db.prepare('INSERT OR IGNORE INTO asset_tags (asset_id, tag_id) VALUES (?, ?)').run(assetId, tagId)
}

export function removeTagFromAsset(assetId: string, tagId: string): void {
  const db = getSqlite()
  db.prepare('DELETE FROM asset_tags WHERE asset_id = ? AND tag_id = ?').run(assetId, tagId)
}

export interface MigrationResult {
  total: number
  success: number
  failed: number
  errors: Array<{ assetId: string; error: string }>
}

export function migrateAllAssetsToStorage(): MigrationResult {
  const db = getSqlite()
  
  const allAssets = db
    .prepare('SELECT id, version_id as versionId, name, file_path as filePath FROM assets')
    .all() as Array<{ id: string; versionId: string; name: string; filePath: string }>

  const result: MigrationResult = {
    total: allAssets.length,
    success: 0,
    failed: 0,
    errors: [],
  }

  const updateAssetPath = db.prepare('UPDATE assets SET file_path = ? WHERE id = ?')

  const migrateBatch = db.transaction(() => {
    for (const asset of allAssets) {
      try {
        const currentSettings = getSettings()

        // 如果已经是相对路径（不以 storagePath 开头且不是绝对路径），跳过
        const normalizedStorage = currentSettings.storagePath.replace(/\\/g, '/').replace(/\/$/, '')
        const normalizedPath = asset.filePath.replace(/\\/g, '/')

        if (!path.isAbsolute(asset.filePath) || !normalizedPath.startsWith(normalizedStorage)) {
          // 已经是相对路径或不在当前存储路径下，无需迁移文件
          result.success++
          continue
        }

        // 旧绝对路径，需要迁移：转为相对路径存储
        const relativePath = toRelativePath(asset.filePath)

        // 如果已经在 storagePath 下，只需要更新数据库为相对路径
        if (normalizedPath.startsWith(normalizedStorage)) {
          updateAssetPath.run(relativePath, asset.id)
          result.success++
          continue
        }

        // 不在 storagePath 下，需要复制文件
        const newPath = generateStoragePath(asset.id, asset.versionId, asset.name)

        if (fs.existsSync(asset.filePath)) {
          const newRelativePath = copyFileToStorage(asset.filePath, newPath)
          updateAssetPath.run(newRelativePath, asset.id)
          result.success++
        } else {
          result.failed++
          result.errors.push({
            assetId: asset.id,
            error: '原文件不存在',
          })
        }
      } catch (error) {
        result.failed++
        result.errors.push({
          assetId: asset.id,
          error: error instanceof Error ? error.message : '未知错误',
        })
      }
    }
  })

  migrateBatch()
  return result
}

export interface StorageStats {
  totalSize: number
  totalFiles: number
}

export function getStorageStatistics(): StorageStats {
  const settings = getSettings()
  let totalSize = 0
  let totalFiles = 0

  function scanDir(dir: string): void {
    if (!fs.existsSync(dir)) return
    
    const items = fs.readdirSync(dir, { withFileTypes: true })
    
    for (const item of items) {
      const fullPath = path.join(dir, item.name)
      if (item.isDirectory()) {
        scanDir(fullPath)
      } else if (item.isFile()) {
        const stat = fs.statSync(fullPath)
        totalSize += stat.size
        totalFiles++
      }
    }
  }

  if (fs.existsSync(settings.storagePath)) {
    scanDir(settings.storagePath)
  }

  return {
    totalSize,
    totalFiles,
  }
}

export function getAssetsByProject(projectId: string) {
  const db = getSqlite()
  return db
    .prepare(
      `SELECT a.id, a.name, a.file_path as filePath, a.file_size as fileSize, 
              a.file_type as fileType, a.content_type as contentType, a.created_at as createdAt,
              c.id as categoryId
       FROM assets a
       INNER JOIN versions v ON a.version_id = v.id
       INNER JOIN prompts p ON v.prompt_id = p.id AND p.deleted_at IS NULL
       INNER JOIN categories c ON p.category_id = c.id AND c.deleted_at IS NULL
       WHERE c.project_id = ?
       ORDER BY a.created_at DESC
       LIMIT 100`
    )
    .all(projectId)
}

export function searchAssetsByProject(projectId: string, query?: string, contentType?: string) {
  const db = getSqlite()
  let sql = `
    SELECT a.id, a.name, a.file_path as filePath, a.file_size as fileSize,
           a.file_type as fileType, a.content_type as contentType, a.created_at as createdAt,
           p.id as promptId, p.name as promptName
    FROM assets a
    INNER JOIN versions v ON a.version_id = v.id
    INNER JOIN prompts p ON v.prompt_id = p.id AND p.deleted_at IS NULL
    INNER JOIN categories c ON p.category_id = c.id AND c.deleted_at IS NULL
    WHERE c.project_id = ?`
  const params: unknown[] = [projectId]

  if (query) {
    sql += ` AND a.name LIKE ? ESCAPE '\\'`
    params.push(`%${escapeLike(query)}%`)
  }
  if (contentType) {
    sql += ` AND a.content_type = ?`
    params.push(contentType)
  }

  sql += ` ORDER BY a.created_at DESC LIMIT 100`
  return db.prepare(sql).all(...params)
}

export function getAssetsByPrompt(promptId: string) {
  const db = getSqlite()
  return db
    .prepare(
      `SELECT a.id, a.name, a.file_path as filePath, a.file_size as fileSize,
              a.file_type as fileType, a.content_type as contentType,
              a.version_id as versionId, v.version_number as versionNumber,
              a.created_at as createdAt
       FROM assets a
       INNER JOIN versions v ON a.version_id = v.id
       WHERE v.prompt_id = ?
       ORDER BY v.version_number DESC, a.created_at DESC`
    )
    .all(promptId)
}

export function getPromptByAsset(assetId: string) {
  const db = getSqlite()
  return db
    .prepare(
      `SELECT p.id, p.name, v.content, c.name as categoryName, pr.name as projectName
       FROM prompts p
       INNER JOIN versions v ON v.prompt_id = p.id
       INNER JOIN categories c ON p.category_id = c.id AND c.deleted_at IS NULL
       INNER JOIN projects pr ON c.project_id = pr.id AND pr.deleted_at IS NULL
       WHERE p.deleted_at IS NULL AND v.id = (SELECT version_id FROM assets WHERE id = ?)
       LIMIT 1`
    )
    .get(assetId) as { id: string; name: string; content: string | null; categoryName: string; projectName: string } | undefined
}

/**
 * 将数据库中所有资产的绝对路径转换为相对路径
 * 用于数据迁移，不影响实际文件位置
 */
export function normalizeAllAssetPaths(): MigrationResult {
  const db = getSqlite()

  const allAssets = db
    .prepare('SELECT id, file_path as filePath FROM assets')
    .all() as Array<{ id: string; filePath: string }>

  const result: MigrationResult = {
    total: allAssets.length,
    success: 0,
    failed: 0,
    errors: [],
  }
  const updatePath = db.prepare('UPDATE assets SET file_path = ? WHERE id = ?')

  const batch = db.transaction(() => {
    for (const asset of allAssets) {
      // 如果已经是相对路径，跳过
      if (!path.isAbsolute(asset.filePath)) {
        result.success++
        continue
      }

      // 转换为相对路径
      const relativePath = toRelativePath(asset.filePath)
      if (relativePath !== asset.filePath) {
        updatePath.run(relativePath, asset.id)
        result.success++
      } else {
        // 路径不在 storagePath 下，无法转换
        result.failed++
        result.errors.push({
          assetId: asset.id,
          error: '路径不在存储目录下，无法转换为相对路径',
        })
      }
    }
  })

  batch()
  return result
}
