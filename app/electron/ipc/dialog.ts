import { dialog } from 'electron'
import { handle } from './helpers'
import fs from 'node:fs'
import path from 'node:path'

function getFileTypeInfo(filePath: string) {
  const name = path.basename(filePath)
  const ext = path.extname(filePath).slice(1).toLowerCase()
  const stats = fs.statSync(filePath)

  let contentType = 'image'
  if (['mp4', 'avi', 'mov', 'mkv', 'webm'].includes(ext)) contentType = 'video'
  else if (['mp3', 'wav', 'ogg', 'flac', 'aac'].includes(ext)) contentType = 'music'
  else if (['txt', 'md', 'pdf', 'doc', 'docx'].includes(ext)) contentType = 'novel'

  return { name, filePath, fileSize: stats.size, fileType: ext, contentType }
}

export function registerDialogHandlers(): void {
  handle('dialog:openFile', async (_event, options?: Electron.OpenDialogOptions) => {
    return dialog.showOpenDialog(options || {
      properties: ['openFile', 'multiSelections']
    })
  })

  handle('dialog:openImageFile', async () => {
    return dialog.showOpenDialog({
      title: '选择图片',
      properties: ['openFile'],
      filters: [
        { name: '图片', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'ico', 'bmp'] },
      ]
    })
  })

  handle('dialog:openAssetFiles', async () => {
    const result = await dialog.showOpenDialog({
      title: '选择要关联的资产文件',
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: '支持的文件', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4', 'avi', 'mov', 'mkv', 'mp3', 'wav', 'ogg', 'flac', 'txt', 'md', 'pdf'] },
        { name: '图片', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp'] },
        { name: '视频', extensions: ['mp4', 'avi', 'mov', 'mkv'] },
        { name: '音频', extensions: ['mp3', 'wav', 'ogg', 'flac'] },
        { name: '文档', extensions: ['txt', 'md', 'pdf'] },
      ]
    })

    if (result.canceled || !result.filePaths.length) {
      return { canceled: true, files: [] }
    }

    const files = result.filePaths.map(getFileTypeInfo)
    return { canceled: false, files }
  })
}
