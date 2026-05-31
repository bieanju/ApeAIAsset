import { ref, computed, type Ref } from 'vue'

interface FieldRule {
  required?: boolean
  message: string
  validator?: (value: string) => boolean | string
  maxLength?: number
  minLength?: number
}

interface FieldState {
  value: Ref<string>
  errors: Ref<string[]>
  touched: Ref<boolean>
  dirty: Ref<boolean>
  rules: FieldRule[]
}

export function useFormValidation(fields: Record<string, {
  value: Ref<string>
  rules: FieldRule[]
}>) {
  const fieldStates: Record<string, FieldState> = {}

  for (const [name, config] of Object.entries(fields)) {
    fieldStates[name] = {
      value: config.value,
      errors: ref<string[]>([]),
      touched: ref(false),
      dirty: ref(false),
      rules: config.rules,
    }
  }

  function validateField(name: string): boolean {
    const state = fieldStates[name]
    if (!state) return true
    state.errors.value = []
    const val = state.value.value

    for (const rule of state.rules) {
      if (rule.required && !val.trim()) {
        state.errors.value.push(rule.message)
        continue
      }
      if (rule.minLength && val.trim().length < rule.minLength && val.trim().length > 0) {
        state.errors.value.push(rule.message)
        continue
      }
      if (rule.maxLength && val.trim().length > rule.maxLength) {
        state.errors.value.push(rule.message)
        continue
      }
      if (rule.validator && val.trim()) {
        const result = rule.validator(val)
        if (result !== true) {
          state.errors.value.push(typeof result === 'string' ? result : rule.message)
        }
      }
    }
    return state.errors.value.length === 0
  }

  function validateAll(): boolean {
    let allValid = true
    for (const name of Object.keys(fieldStates)) {
      fieldStates[name].touched.value = true
      if (!validateField(name)) allValid = false
    }
    return allValid
  }

  function resetValidation() {
    for (const state of Object.values(fieldStates)) {
      state.errors.value = []
      state.touched.value = false
      state.dirty.value = false
    }
  }

  const isFormValid = computed(() => {
    return Object.values(fieldStates).every(s => s.errors.value.length === 0)
  })

  const hasErrors = computed(() => {
    return Object.values(fieldStates).some(s => s.errors.value.length > 0)
  })

  function onFieldInput(name: string) {
    const state = fieldStates[name]
    if (!state) return
    state.dirty.value = true
    if (state.touched.value) {
      validateField(name)
    }
  }

  function onFieldBlur(name: string) {
    const state = fieldStates[name]
    if (!state) return
    state.touched.value = true
    validateField(name)
  }

  return {
    fieldStates,
    validateField,
    validateAll,
    resetValidation,
    isFormValid,
    hasErrors,
    onFieldInput,
    onFieldBlur,
  }
}
