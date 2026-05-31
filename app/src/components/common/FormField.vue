<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  label: string
  required?: boolean
  errors?: string[]
  maxLength?: number
  modelValue: string
  type?: 'input' | 'textarea'
  placeholder?: string
  autofocus?: boolean
  rows?: number
  mono?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  required: false,
  errors: () => [],
  maxLength: 0,
  type: 'input',
  placeholder: '',
  autofocus: false,
  rows: 3,
  mono: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: []
  input: []
}>()

const hasError = computed(() => props.errors.length > 0)
const charCount = computed(() => props.modelValue.length)
const showCharCount = computed(() => props.maxLength > 0)
</script>

<template>
  <div>
    <label class="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
      {{ label }}
      <span v-if="required" class="text-[var(--color-error)]">*</span>
    </label>
    <textarea
      v-if="type === 'textarea'"
      :value="modelValue"
      :placeholder="placeholder"
      :autofocus="autofocus"
      :rows="rows"
      class="input-base resize-none"
      :class="[
        hasError ? 'border-[var(--color-error)] focus:border-[var(--color-error)]' : '',
        mono ? 'font-mono text-sm' : ''
      ]"
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value); emit('input')"
      @blur="emit('blur')"
    />
    <input
      v-else
      :value="modelValue"
      type="text"
      :placeholder="placeholder"
      :autofocus="autofocus"
      class="input-base"
      :class="{ 'border-[var(--color-error)] focus:border-[var(--color-error)]': hasError }"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value); emit('input')"
      @blur="emit('blur')"
    />
    <div class="flex items-center justify-between mt-1 min-h-[20px]">
      <div v-if="hasError" class="text-xs text-[var(--color-error)] animate-fade-in">
        {{ errors[0] }}
      </div>
      <div v-else />
      <span v-if="showCharCount" class="text-xs text-[var(--color-text-tertiary)] tabular-nums">
        {{ charCount }}/{{ maxLength }}
      </span>
    </div>
  </div>
</template>
