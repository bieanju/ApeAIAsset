<script setup lang="ts">
interface Props {
  title: string
  confirmLabel?: string
  confirmDanger?: boolean
  confirmLoading?: boolean
}
withDefaults(defineProps<Props>(), {
  confirmLabel: '确认',
  confirmDanger: false,
  confirmLoading: false,
})

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-[var(--z-overlay)] bg-black/40 backdrop-blur-sm flex items-center justify-center" @click.self="emit('cancel')">
      <div class="w-[400px] bg-[var(--color-bg)] rounded-2xl shadow-2xl border border-[var(--color-border)]">
        <div class="flex items-center justify-between h-14 px-6 border-b border-[var(--color-border)]">
          <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">{{ title }}</h2>
        </div>
        <div class="p-6">
          <slot />
        </div>
        <div class="flex items-center justify-end gap-3 h-16 px-6 border-t border-[var(--color-border)]">
          <button class="btn-secondary" @click="emit('cancel')">取消</button>
          <button :class="confirmDanger ? 'btn-danger' : 'btn-primary'" :disabled="confirmLoading" @click="emit('confirm')">
            {{ confirmLoading ? '处理中...' : confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
