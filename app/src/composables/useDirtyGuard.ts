import { ref, nextTick, type Ref, type ComputedRef } from 'vue'

interface DirtyGuardOptions {
  isDirty: ComputedRef<boolean> | Ref<boolean>
  message?: string
}

export function useDirtyGuard(options: DirtyGuardOptions) {
  const showConfirm = ref(false)
  const pendingAction = ref<(() => void) | null>(null)
  const message = options.message || '你有未保存的更改，确定要离开吗？'

  function requestLeave(action: () => void) {
    if (options.isDirty.value) {
      pendingAction.value = action
      showConfirm.value = true
    } else {
      action()
    }
  }

  async function confirmLeave() {
    showConfirm.value = false
    const action = pendingAction.value
    pendingAction.value = null
    await nextTick()
    if (action) {
      action()
    }
  }

  function cancelLeave() {
    showConfirm.value = false
    pendingAction.value = null
  }

  function forceReset() {
    showConfirm.value = false
    pendingAction.value = null
  }

  return {
    showConfirm,
    message,
    isDirty: options.isDirty,
    requestLeave,
    confirmLeave,
    cancelLeave,
    forceReset,
  }
}
