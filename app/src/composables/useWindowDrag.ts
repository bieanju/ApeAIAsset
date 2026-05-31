import { onMounted, onUnmounted, type Ref } from 'vue'

const DRAG_ZONE_HEIGHT = 56

const interactiveSelector = [
  'button',
  'input',
  'select',
  'textarea',
  'a',
  '[role="button"]',
  '[role="tab"]',
  '[contenteditable="true"]',
].join(', ')

function isInteractiveElement(target: HTMLElement): boolean {
  return !!target.closest(interactiveSelector)
}

export function useWindowDrag(containerRef: Ref<HTMLElement | undefined>) {
  let startOffsetX = 0
  let startOffsetY = 0
  let isDragging = false

  function onMouseDown(e: MouseEvent) {
    if (e.button !== 0) return
    if (e.clientY > DRAG_ZONE_HEIGHT) return
    if (isInteractiveElement(e.target as HTMLElement)) return

    isDragging = true
    startOffsetX = e.screenX - window.screenX
    startOffsetY = e.screenY - window.screenY

    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'grabbing'

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
  }

  function onMouseMove(e: MouseEvent) {
    if (!isDragging) return

    const newX = e.screenX - startOffsetX
    const newY = e.screenY - startOffsetY

    try {
      window.api.windowDrag.move(newX, newY)
    } catch {}
  }

  function onMouseUp() {
    isDragging = false
    document.body.style.userSelect = ''
    document.body.style.cursor = ''

    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
  }

  onMounted(() => {
    const el = containerRef.value
    if (!el) return
    el.addEventListener('mousedown', onMouseDown)
  })

  onUnmounted(() => {
    const el = containerRef.value
    if (!el) return
    el.removeEventListener('mousedown', onMouseDown)
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
  })
}