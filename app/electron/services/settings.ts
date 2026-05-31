import { getSqlite, getDbPath, closeDatabase, initDatabase } from './database'
import { encryptDatabase, decryptDatabase } from './dbEncryption'
import { AppError, ErrorCode } from '../ipc/errors'
import { app, dialog, BrowserWindow } from 'electron'
import path from 'node:path'
import fs from 'node:fs'

function getDefaultStoragePath(): string {
  return path.join(app.getPath('userData'), 'assets')
}

export function getSettings(): {
  storagePath: string
  theme: string
} {
  const settings: { storagePath: string; theme: string } = {
    storagePath: getDefaultStoragePath(),
    theme: 'system',
  }

  try {
    const db = getSqlite()
    const rows = db
      .prepare('SELECT key, value FROM app_settings')
      .all() as Array<{ key: string; value: string }>

    for (const row of rows) {
      if (row.key === 'storagePath') settings.storagePath = row.value
      if (row.key === 'theme') settings.theme = row.value
    }
  } catch (error) {
    console.warn('无法从数据库读取设置，使用默认值:', error)
  }

  return settings
}

export function ensureStoragePathExists(): void {
  const storagePath = getDefaultStoragePath()
  if (!fs.existsSync(storagePath)) {
    fs.mkdirSync(storagePath, { recursive: true })
  }
}

export function ensureSettingsStoragePathExists(): void {
  try {
    const settings = getSettings()
    if (!fs.existsSync(settings.storagePath)) {
      fs.mkdirSync(settings.storagePath, { recursive: true })
    }
  } catch (error) {
    console.warn('确保设置的存储路径存在失败:', error)
  }
}

export function updateSetting(key: string, value: string): void {
  const db = getSqlite()
  db.prepare(
    'INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?'
  ).run(key, value, value)
}

export async function backupDatabase(): Promise<string | null> {
  const dbPath = getDbPath()

  const result = await dialog.showSaveDialog({
    title: '备份数据库',
    defaultPath: `ai-asset-manager-backup-${new Date().toISOString().split('T')[0]}.bak`,
    filters: [{ name: '加密备份文件', extensions: ['bak'] }],
  })

  if (result.canceled || !result.filePath) return null

  const encryptedData = encryptDatabase(dbPath)
  fs.writeFileSync(result.filePath, encryptedData)

  return result.filePath
}

export async function restoreDatabase(): Promise<boolean> {
  const result = await dialog.showOpenDialog({
    title: '恢复数据库',
    filters: [{ name: '加密备份文件', extensions: ['bak'] }, { name: '所有文件', extensions: ['*'] }],
    properties: ['openFile'],
  })

  if (result.canceled || result.filePaths.length === 0) return false

  const backupPath = result.filePaths[0]
  const currentDbPath = getDbPath()

  if (!fs.existsSync(backupPath)) {
    throw new AppError('备份文件不存在', ErrorCode.NOT_FOUND)
  }

  const encryptedData = fs.readFileSync(backupPath)
  const decryptedData = decryptDatabase(encryptedData)

  closeDatabase()

  fs.writeFileSync(currentDbPath, decryptedData)

  initDatabase()

  const win = BrowserWindow.getAllWindows()[0]
  if (win) {
    win.webContents.send('database-restored')
  }

  return true
}

export function validateStoragePath(dirPath: string): { valid: boolean; error?: string } {
  try {
    if (!dirPath || dirPath.trim().length === 0) {
      return { valid: false, error: '路径不能为空' }
    }

    if (!fs.existsSync(dirPath)) {
      try {
        fs.mkdirSync(dirPath, { recursive: true })
      } catch {
        return { valid: false, error: '无法创建目录' }
      }
    }

    const testFile = path.join(dirPath, '.test-write')
    try {
      fs.writeFileSync(testFile, 'test')
      fs.unlinkSync(testFile)
    } catch {
      return { valid: false, error: '目录没有写入权限' }
    }

    return { valid: true }
  } catch (error) {
    return { valid: false, error: error instanceof Error ? error.message : '未知错误' }
  }
}

export function updateStoragePath(newPath: string): { success: boolean; error?: string } {
  const validation = validateStoragePath(newPath)
  if (!validation.valid) {
    return { success: false, error: validation.error }
  }

  const normalizedPath = path.normalize(newPath)
  
  // 确保新路径存在
  if (!fs.existsSync(normalizedPath)) {
    fs.mkdirSync(normalizedPath, { recursive: true })
  }
  
  updateSetting('storagePath', normalizedPath)

  return { success: true }
}

export function checkMigrationNeeded(): boolean {
  const db = getSqlite()
  const settings = getSettings()

  const allAssets = db
    .prepare('SELECT file_path as filePath FROM assets')
    .all() as Array<{ filePath: string }>

  if (allAssets.length === 0) return false

  for (const asset of allAssets) {
    if (!path.isAbsolute(asset.filePath)) continue
    if (!asset.filePath.startsWith(settings.storagePath)) {
      return true
    }
  }

  return false
}

export async function selectStoragePathDialog(): Promise<string | null> {
  const result = await dialog.showOpenDialog({
    title: '选择资产存储目录',
    properties: ['openDirectory', 'createDirectory'],
  })

  if (result.canceled || !result.filePaths.length) {
    return null
  }

  return result.filePaths[0]
}

/**
 * 将绝对路径转换为相对于 storagePath 的相对路径
 * 如果路径已经在 storagePath 下，返回相对路径
 * 如果路径不在 storagePath 下，返回原路径（由调用方处理复制）
 */
export function toRelativePath(absolutePath: string): string {
  const settings = getSettings()
  const storagePath = settings.storagePath

  // 统一使用正斜杠比较
  const normalizedStorage = storagePath.replace(/\\/g, '/').replace(/\/$/, '')
  const normalizedPath = absolutePath.replace(/\\/g, '/')

  if (normalizedPath.startsWith(normalizedStorage + '/')) {
    return normalizedPath.slice(normalizedStorage.length + 1)
  }

  // 如果已经在 storagePath 下但格式不同，也尝试处理
  if (normalizedPath.startsWith(normalizedStorage)) {
    return normalizedPath.slice(normalizedStorage.length).replace(/^\/+/, '')
  }

  return absolutePath
}

/**
 * 将数据库中存储的相对路径转换为绝对路径
 * 如果传入的已经是绝对路径且以 storagePath 开头，直接返回
 * 否则拼接 storagePath + relativePath
 */
export function toAbsolutePath(relativePath: string): string {
  const settings = getSettings()
  const storagePath = settings.storagePath

  // 如果已经是绝对路径且以 storagePath 开头，直接返回
  const normalizedStorage = storagePath.replace(/\\/g, '/').replace(/\/$/, '')
  const normalizedPath = relativePath.replace(/\\/g, '/')

  if (path.isAbsolute(relativePath) && normalizedPath.startsWith(normalizedStorage)) {
    return relativePath
  }

  // 拼接为绝对路径
  return path.join(storagePath, relativePath)
}
