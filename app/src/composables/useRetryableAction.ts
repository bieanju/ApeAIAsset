import { ref } from 'vue'
import { useToast } from './useToast'

interface RetryableActionOptions {
  successMessage?: string
  errorMessage?: string
  maxRetries?: number
}

export function useRetryableAction<T>(
  action: () => Promise<T>,
  options: RetryableActionOptions = {}
) {
  const { success, error } = useToast()
  const isExecuting = ref(false)
  const retryCount = ref(0)
  const maxRetries = options.maxRetries ?? 3

  async function execute(): Promise<T | null> {
    isExecuting.value = true
    try {
      const result = await action()
      retryCount.value = 0
      if (options.successMessage) success(options.successMessage)
      return result
    } catch (e: any) {
      retryCount.value++
      if (retryCount.value <= maxRetries) {
        error(
          options.errorMessage || e.message || '操作失败',
          { label: '重试', onClick: () => execute() }
        )
      } else {
        error(options.errorMessage || e.message || '操作失败')
      }
      return null
    } finally {
      isExecuting.value = false
    }
  }

  return { execute, isExecuting, retryCount }
}
