<script setup lang="ts">
import { useToast } from '@/composables/useToast'
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-vue-next'

const { toasts, remove } = useToast()

const iconMap = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
}

const colorMap = {
  success: 'text-[var(--color-success)]',
  error: 'text-[var(--color-error)]',
  warning: 'text-[var(--color-warning)]',
  info: 'text-[var(--color-info)]',
}
</script>

<template>
  <Teleport to="body">
    <div class="fixed bottom-6 right-6 z-[var(--z-toast)] flex flex-col gap-2">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="flex items-center gap-3 px-4 py-3 rounded-lg bg-[var(--color-surface-raised)] border border-[var(--color-border)] shadow-lg min-w-[280px] max-w-[420px]"
        >
          <component :is="iconMap[toast.type]" class="w-5 h-5 shrink-0" :class="colorMap[toast.type]" />
          <p class="text-sm text-[var(--color-text-primary)] flex-1">{{ toast.message }}</p>
          <button
            v-if="toast.action"
            class="btn-secondary text-xs px-2 py-1 shrink-0"
            @click="toast.action.onClick(); remove(toast.id)"
          >
            {{ toast.action.label }}
          </button>
          <button
            class="text-[var(--color-icon)] hover:text-[var(--color-icon-hover)] shrink-0"
            @click="remove(toast.id)"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-enter-active {
  animation: toast-slide 350ms var(--ease-spring);
}
.toast-leave-active {
  animation: toast-fade-out 180ms var(--ease-smooth) forwards;
}
.toast-move {
  transition: transform 300ms var(--ease-smooth);
}

@keyframes toast-slide {
  from {
    opacity: 0;
    transform: translateX(40px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

@keyframes toast-fade-out {
  from {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(0.9) translateX(20px);
  }
}
</style>
