<script setup lang="ts">
import { computed, ref } from 'vue'
import * as Diff from 'diff'
import type { Change } from 'diff'

interface Props {
  oldContent: string
  newContent: string
  oldLabel?: string
  newLabel?: string
}
const props = withDefaults(defineProps<Props>(), {
  oldLabel: '旧版本',
  newLabel: '新版本',
})

const diffLines = computed(() => {
  const changes = Diff.diffLines(props.oldContent, props.newContent)
  return changes.map((change: Change, index: number) => ({
    index,
    value: change.value,
    added: change.added ?? false,
    removed: change.removed ?? false,
  }))
})

const showDiffOnly = ref(false)

const filteredLines = computed(() => {
  if (!showDiffOnly.value) return diffLines.value
  return diffLines.value.filter((line: { added: boolean; removed: boolean }) => line.added || line.removed)
})
</script>

<template>
  <div class="border border-[var(--color-border)] rounded-lg overflow-hidden">
    <div class="flex items-center justify-between px-4 py-2 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
      <div class="flex items-center gap-4 text-sm">
        <span class="text-[var(--color-text-secondary)]">{{ oldLabel }}</span>
        <span class="text-[var(--color-text-tertiary)]">→</span>
        <span class="text-[var(--color-text-secondary)]">{{ newLabel }}</span>
      </div>
      <label class="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] cursor-pointer">
        <input v-model="showDiffOnly" type="checkbox" class="rounded border-[var(--color-border)]" />
        仅显示差异
      </label>
    </div>

    <div class="overflow-auto max-h-[500px] font-mono text-sm leading-6">
      <div
        v-for="line in filteredLines"
        :key="line.index"
        class="px-4 whitespace-pre-wrap"
        :class="{
          'bg-[var(--color-success-light)] text-green-800 dark:text-green-200': line.added,
          'bg-[var(--color-error-light)] text-red-800 dark:text-red-200 line-through': line.removed,
          'text-[var(--color-text-primary)]': !line.added && !line.removed,
        }"
      >
        <span v-if="line.added" class="text-green-600 mr-2">+</span>
        <span v-else-if="line.removed" class="text-red-600 mr-2">-</span>
        <span v-else class="text-[var(--color-text-tertiary)] mr-2"> </span>
        {{ line.value }}
      </div>
    </div>
  </div>
</template>
