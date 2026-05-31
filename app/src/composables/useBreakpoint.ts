import { ref, computed, onMounted, onUnmounted } from 'vue'

type Breakpoint = 'sm' | 'md' | 'lg' | 'xl'

export function useBreakpoint() {
  const width = ref(window.innerWidth)

  let rafId: number | null = null

  function onResize() {
    if (rafId) return
    rafId = requestAnimationFrame(() => {
      width.value = window.innerWidth
      rafId = null
    })
  }

  onMounted(() => {
    window.addEventListener('resize', onResize, { passive: true })
  })

  onUnmounted(() => {
    window.removeEventListener('resize', onResize)
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  })

  const current = computed<Breakpoint>(() => {
    if (width.value < 768) return 'sm'
    if (width.value < 1024) return 'md'
    if (width.value < 1280) return 'lg'
    return 'xl'
  })

  const isSm = computed(() => width.value < 768)
  const isMd = computed(() => width.value >= 768 && width.value < 1024)
  const isLg = computed(() => width.value >= 1024 && width.value < 1280)
  const isXl = computed(() => width.value >= 1280)

  return { width, current, isSm, isMd, isLg, isXl }
}
