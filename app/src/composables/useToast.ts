import { ref } from 'vue'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface Toast {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
  duration: number
  action?: ToastAction
}

const toasts = ref<Toast[]>([])

function addToast(type: Toast['type'], message: string, duration = 3000, action?: ToastAction) {
  const id = crypto.randomUUID()
  const effectiveDuration = action ? 15000 : duration
  toasts.value.push({ id, type, message, duration: effectiveDuration, action })
  if (effectiveDuration > 0) {
    setTimeout(() => removeToast(id), effectiveDuration)
  }
}

function removeToast(id: string) {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

export function useToast() {
  return {
    toasts,
    success: (msg: string) => addToast('success', msg),
    error: (msg: string, action?: ToastAction) => addToast('error', msg, 5000, action),
    warning: (msg: string) => addToast('warning', msg),
    info: (msg: string) => addToast('info', msg),
    remove: removeToast,
  }
}
