export function waitForAPI(): Promise<typeof window.api> {
  if (window.api) {
    return Promise.resolve(window.api)
  }
  return new Promise((resolve, reject) => {
    const maxAttempts = 50
    let attempts = 0
    const interval = setInterval(() => {
      attempts++
      if (window.api) {
        clearInterval(interval)
        resolve(window.api)
      } else if (attempts >= maxAttempts) {
        clearInterval(interval)
        reject(new Error('API not available after waiting'))
      }
    }, 100)
  })
}

export class IpcError extends Error {
  code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'IpcError'
    this.code = code
  }
}

export function unwrapIpcResult<T>(result: unknown): T {
  const r = result as { success?: boolean; data?: unknown; error?: { code: string; message: string } }
  if (r && r.success && r.data !== undefined) {
    return r.data as T
  }
  if (r && r.error) {
    throw new IpcError(r.error.code, r.error.message)
  }
  throw new IpcError('UNKNOWN', '未知错误')
}
