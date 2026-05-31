<script setup lang="ts">
interface Props {
  count?: number
}
withDefaults(defineProps<Props>(), {
  count: 3,
})
</script>

<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    <div
      v-for="i in count"
      :key="i"
      class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 overflow-hidden relative"
    >
      <div class="absolute inset-0 -translate-x-full animate-shimmer"
        style="background: linear-gradient(90deg, transparent 0%, rgba(99, 102, 241, 0.04) 50%, transparent 100%);"
      />
      <div class="h-28 bg-[var(--color-border-light)] rounded-lg mb-3" />
      <div class="h-4 bg-[var(--color-border-light)] rounded w-3/4 mb-2" />
      <div class="h-3 bg-[var(--color-border-light)] rounded w-1/2" />
    </div>
  </div>
</template>

<style scoped>
@keyframes shimmer {
  100% {
    transform: translateX(100%);
  }
}

.animate-shimmer {
  animation: shimmer 1.8s infinite;
}
</style>
