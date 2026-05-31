<script setup lang="ts">
import { ref, watch } from 'vue'
import type { CategoryNode } from '@/types'
import { ChevronRight, ChevronDown, Plus, Ellipsis, Pencil, Trash2 } from 'lucide-vue-next'

interface Props {
  categories: CategoryNode[]
  selectedId?: string | null
  contentType?: string
  parentId?: string | null
  autoExpandId?: string | null
}
const props = withDefaults(defineProps<Props>(), {
  selectedId: null,
  contentType: undefined,
  parentId: null,
  autoExpandId: null,
})

const emit = defineEmits<{
  select: [category: CategoryNode]
  create: [parentId: string | null]
  rename: [category: CategoryNode]
  delete: [category: CategoryNode]
  move: [id: string, newParentId: string | null, sortOrder: number]
}>()

const localCategories = ref<CategoryNode[]>([...props.categories])

watch(() => props.categories, (newVal) => {
  localCategories.value = [...(newVal || [])]
}, { immediate: true, deep: true })

watch(() => props.autoExpandId, (newId) => {
  if (newId) {
    expandedIds.value.add(newId)
  }
})

const expandedIds = ref<Set<string>>(new Set())

function toggleExpand(id: string) {
  if (expandedIds.value.has(id)) {
    expandedIds.value.delete(id)
  } else {
    expandedIds.value.add(id)
  }
}

function isExpanded(id: string) {
  return expandedIds.value.has(id)
}

const contentTypeConfig: Record<string, { label: string; color: string }> = {
  video: { label: '视频', color: 'var(--color-type-video)' },
  image: { label: '绘图', color: 'var(--color-type-image)' },
  music: { label: '音乐', color: 'var(--color-type-music)' },
  novel: { label: '小说', color: 'var(--color-type-novel)' },
}

const activeMenuId = ref<string | null>(null)

function toggleMenu(id: string, event: MouseEvent) {
  event.stopPropagation()
  activeMenuId.value = activeMenuId.value === id ? null : id
}

function closeMenu() {
  activeMenuId.value = null
}
</script>

<template>
  <div class="select-none" :data-category-id="props.parentId || undefined" @click="closeMenu">
    <div class="flex items-center justify-between px-3 py-2">
      <span class="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider">
        分类
      </span>
      <button
        class="p-1 rounded hover:bg-[var(--color-surface-raised)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]"
        @click="emit('create', props.parentId)"
      >
        <Plus class="w-4 h-4" />
      </button>
    </div>

    <div class="space-y-0.5 px-1">
      <div v-for="node in localCategories" :key="node.id">
        <div
          class="flex items-center gap-1 px-2 py-1.5 rounded-md cursor-pointer group transition-colors duration-100"
          :class="
            selectedId === node.id
              ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
              : 'hover:bg-[var(--color-surface-raised)] text-[var(--color-text-secondary)]'
          "
          :data-category-id="node.id"
          @click="emit('select', node)"
        >
          <button
            v-if="node.children.length > 0"
            class="p-0.5 rounded hover:bg-[var(--color-surface)] shrink-0"
            @click.stop="toggleExpand(node.id)"
          >
            <component
              :is="isExpanded(node.id) ? ChevronDown : ChevronRight"
              class="w-3.5 h-3.5"
            />
          </button>
          <span v-else class="w-5 shrink-0" />

          <span
            class="w-2 h-2 rounded-full shrink-0"
            :style="{ backgroundColor: contentTypeConfig[node.contentType]?.color ?? 'var(--color-text-tertiary)' }"
          />

          <span class="text-sm truncate flex-1">{{ node.name }}</span>

          <span
            v-if="node.promptCount > 0"
            class="text-xs text-[var(--color-text-tertiary)] tabular-nums"
          >
            {{ node.promptCount }}
          </span>

          <div class="relative">
            <button
              class="p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--color-surface)] transition-opacity"
              @click="toggleMenu(node.id, $event)"
            >
              <Ellipsis class="w-3.5 h-3.5" />
            </button>

            <div
              v-if="activeMenuId === node.id"
              class="absolute right-0 top-6 z-[var(--z-dropdown)] bg-[var(--color-bg)] border border-[var(--color-border)] rounded-md shadow-lg py-1 min-w-[120px]"
              @click.stop
            >
              <button
                class="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)]"
                @click="emit('create', node.id); closeMenu()"
              >
                <Plus class="w-3.5 h-3.5" />
                添加子分类
              </button>
              <button
                class="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)]"
                @click="emit('rename', node); closeMenu()"
              >
                <Pencil class="w-3.5 h-3.5" />
                重命名
              </button>
              <button
                class="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-[var(--color-error)] hover:bg-[var(--color-error-light)]"
                @click="emit('delete', node); closeMenu()"
              >
                <Trash2 class="w-3.5 h-3.5" />
                删除
              </button>
            </div>
          </div>
        </div>

        <div v-if="isExpanded(node.id) && node.children.length > 0" class="ml-4">
          <CategoryTree
            :categories="node.children"
            :selected-id="selectedId"
            :content-type="contentType"
            :parent-id="node.id"
            :auto-expand-id="autoExpandId"
            @select="(nodeItem: CategoryNode) => emit('select', nodeItem)"
            @create="(parentId: string | null) => emit('create', parentId)"
            @rename="(nodeItem: CategoryNode) => emit('rename', nodeItem)"
            @delete="(nodeItem: CategoryNode) => emit('delete', nodeItem)"
            @move="(catId: string, newParentId: string | null, sortOrder: number) => emit('move', catId, newParentId, sortOrder)"
          />
        </div>
      </div>
    </div>

    <div v-if="localCategories.length === 0" class="px-3 py-4 text-center text-sm text-[var(--color-text-tertiary)]">
      暂无分类
    </div>
  </div>
</template>
