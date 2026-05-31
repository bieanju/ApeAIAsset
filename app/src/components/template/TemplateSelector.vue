<script setup lang="ts">
import { ref, computed } from 'vue'
import type { PublicTemplate, TemplateCategory } from '@/types'
import { Search, X } from 'lucide-vue-next'

interface Props {
  templates: PublicTemplate[]
  categories: TemplateCategory[]
  contentType?: string
}
const props = withDefaults(defineProps<Props>(), {
  contentType: undefined,
})

const emit = defineEmits<{
  select: [template: PublicTemplate]
  close: []
}>()

const searchQuery = ref('')
const searchFocused = ref(false)
const selectedCategoryId = ref<string | null>(null)

const filteredTemplates = computed(() => {
  let result = props.templates
  if (props.contentType) {
    result = result.filter((t) => t.contentType === props.contentType)
  }
  if (selectedCategoryId.value) {
    result = result.filter((t) => t.categoryId === selectedCategoryId.value)
  }
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.content.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q))
    )
  }
  return result
})

const filteredCategories = computed(() => {
  if (!props.contentType) return props.categories
  return props.categories.filter((c) => c.contentType === props.contentType)
})
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[var(--z-overlay)] bg-black/50 flex items-center justify-center"
      @click.self="emit('close')"
    >
      <div class="bg-[var(--color-bg)] rounded-xl w-[700px] max-h-[80vh] flex flex-col border border-[var(--color-border)] shadow-xl">
        <div class="flex items-center justify-between px-6 h-14 border-b border-[var(--color-border)] shrink-0">
          <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">选择模板</h2>
          <button
            class="p-1 rounded hover:bg-[var(--color-surface)] text-[var(--color-text-tertiary)]"
            @click="emit('close')"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="flex border-b border-[var(--color-border)] px-6 py-3 gap-3 shrink-0">
          <div class="flex-1 relative">
            <Search
              class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-all duration-200"
              :class="searchFocused ? 'text-[var(--color-primary)] scale-110' : 'text-[var(--color-text-tertiary)]'"
            />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索模板..."
              class="input-base pl-9"
              @focus="searchFocused = true"
              @blur="searchFocused = false"
            />
          </div>
          <select
            v-model="selectedCategoryId"
            class="input-base w-auto min-w-[120px]"
          >
            <option :value="null">全部分类</option>
            <option v-for="cat in filteredCategories" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </option>
          </select>
        </div>

        <div class="flex-1 overflow-auto p-4">
          <div
            v-if="filteredTemplates.length === 0"
            class="text-center py-12 text-[var(--color-text-tertiary)]"
          >
            没有找到匹配的模板
          </div>
          <div v-else class="space-y-2">
            <button
              v-for="template in filteredTemplates"
              :key="template.id"
              class="w-full text-left p-4 rounded-lg border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-light)] transition-colors"
              @click="emit('select', template)"
            >
              <div class="flex items-center justify-between mb-1">
                <span class="text-sm font-medium text-[var(--color-text-primary)]">{{ template.name }}</span>
                <span class="text-xs text-[var(--color-text-tertiary)]">使用 {{ template.useCount }} 次</span>
              </div>
              <p v-if="template.description" class="text-xs text-[var(--color-text-secondary)] mb-2">
                {{ template.description }}
              </p>
              <p class="text-xs text-[var(--color-text-tertiary)] line-clamp-2 font-mono">
                {{ template.content }}
              </p>
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
