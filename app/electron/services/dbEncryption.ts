import crypto from 'node:crypto'
import fs from 'node:fs'

const DB_BACKUP_MAGIC = Buffer.from('APEBAK01')
const PBKDF2_ITERATIONS = 100000
const PBKDF2_KEY_LENGTH = 32
const SALT_LENGTH = 16
const IV_LENGTH = 12
const SQLITE_HEADER = Buffer.from('SQLite format 3\x00')
const BACKUP_ENCRYPTION_KEY = 'ApeAI@ss3t#2024!Encrypt$Key&Secr3t'

function deriveKey(salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(BACKUP_ENCRYPTION_KEY, salt, PBKDF2_ITERATIONS, PBKDF2_KEY_LENGTH, 'sha256')
}

export function encryptDatabase(filePath: string): Buffer {
  const data = fs.readFileSync(filePath)
  const salt = crypto.randomBytes(SALT_LENGTH)
  const iv = crypto.randomBytes(IV_LENGTH)
  const key = deriveKey(salt)

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([cipher.update(data), cipher.final()])
  const authTag = cipher.getAuthTag()

  return Buffer.concat([DB_BACKUP_MAGIC, salt, iv, authTag, encrypted])
}

export function decryptDatabase(encryptedData: Buffer): Buffer {
  if (encryptedData.length < 52) {
    throw new Error('无效的备份文件格式')
  }

  const magic = encryptedData.slice(0, 8)
  if (!magic.equals(DB_BACKUP_MAGIC)) {
    throw new Error('无效的备份文件格式')
  }

  const salt = encryptedData.slice(8, 24)
  const iv = encryptedData.slice(24, 36)
  const authTag = encryptedData.slice(36, 52)
  const encrypted = encryptedData.slice(52)

  const key = deriveKey(salt)

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(authTag)

  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()])

  if (!decrypted.slice(0, 16).equals(SQLITE_HEADER)) {
    throw new Error('备份文件解密失败')
  }

  return decrypted
}

export function isEncryptedBackup(filePath: string): boolean {
  try {
    const header = fs.readFileSync(filePath, { encoding: null })
    const buf = Buffer.isBuffer(header) ? header : Buffer.from(header as unknown as Uint8Array)
    return buf.slice(0, 8).equals(DB_BACKUP_MAGIC)
  } catch {
    return false
  }
}
