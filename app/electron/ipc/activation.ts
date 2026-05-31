import { handle } from './helpers'
import {
  getActivationState,
  verifyActivationCode,
  saveActivationState,
  getDeviceFingerprintForAPI,
} from '../services/activation'
import { AppError, ErrorCode } from './errors'

export function registerActivationHandlers() {
  handle('activation:check-status', async () => {
    console.log('[Activation IPC] 收到 check-status 请求')
    const state = getActivationState()
    console.log('[Activation IPC] 返回状态:', state.activated ? '已激活' : '未激活', state.activatedAt)
    return {
      activated: state.activated,
      activatedAt: state.activatedAt,
    }
  })

  handle('activation:verify-code', async (_event, code: string) => {
    if (!code || typeof code !== 'string') {
      throw new AppError('请提供有效的激活码，code invalid', ErrorCode.INVALID_INPUT)
    }

    const deviceId = getDeviceFingerprintForAPI()
    const result = verifyActivationCode(code, deviceId)

    if (!result.valid) {
      throw new AppError(result.message, ErrorCode.INVALID_INPUT)
    }

    saveActivationState(code, deviceId)

    return {
      success: true,
      message: result.message,
    }
  })

  handle('activation:get-device-id', async () => {
    return getDeviceFingerprintForAPI()
  })
}