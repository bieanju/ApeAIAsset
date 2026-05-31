<script setup lang="ts">
interface Props {
  title: string
  description?: string
  actionLabel?: string
}
withDefaults(defineProps<Props>(), {
  description: '',
  actionLabel: '',
})

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center py-20 text-center">
    <div class="w-20 h-20 mb-5 rounded-2xl bg-gradient-to-br from-[var(--color-primary-light)] to-[var(--color-primary-light-hover)] flex items-center justify-center shadow-[var(--shadow-glow)]">
      <slot name="icon">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-primary)]/20 to-[var(--color-primary)]/10 flex items-center justify-center">
          <div class="w-5 h-5 rounded-full bg-[var(--color-primary)]/30" />
        </div>
      </slot>
    </div>
    <h3 class="text-base font-semibold text-[var(--color-text-primary)] mb-1.5">{{ title }}</h3>
    <p v-if="description" class="text-sm text-[var(--color-text-secondary)] mb-5 max-w-sm leading-relaxed">
      {{ description }}
    </p>
    <slot name="actions">
      <button v-if="actionLabel" class="btn-primary shadow-[var(--shadow-glow)]" @click="emit('action')">
        {{ actionLabel }}
      </button>
    </slot>
  </div>
</template>
