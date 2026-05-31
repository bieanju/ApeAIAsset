import { ipcMain } from 'electron'
import { ErrorCode, isAppError } from './errors'

type IpcHandler = (...args: any[]) => any | Promise<any>

interface IpcResult<T = unknown> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
  }
}

export function handle(channel: string, handler: IpcHandler): void {
  ipcMain.handle(channel, async (_event, ...args) => {
    try {
      const result = await handler(_event, ...args)
      return { success: true, data: result } as IpcResult
    } catch (error: unknown) {
      if (isAppError(error)) {
        console.error(`IPC business error [${channel}]:`, error.code, error.message)
        return {
          success: false,
          error: { code: error.code, message: error.message },
        } as IpcResult
      }

      console.error(`IPC system error [${channel}]:`, error)
      return {
        success: false,
        error: {
          code: ErrorCode.INTERNAL_ERROR,
          message: error instanceof Error ? error.message : '系统内部错误',
        },
      } as IpcResult
    }
  })
}
