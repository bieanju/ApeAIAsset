import { ref, watchEffect } from 'vue'

type Theme = 'light' | 'dark' | 'system'

const theme = ref<Theme>((localStorage.getItem('theme') as Theme) || 'system')

function getSystemTheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(t: Theme) {
  const resolved = t === 'system' ? getSystemTheme() : t
  document.documentElement.setAttribute('data-theme', resolved)
  document.documentElement.classList.toggle('dark', resolved === 'dark')
  try {
    window.api?.theme?.update(t)
  } catch {}
}

watchEffect(() => {
  applyTheme(theme.value)
  localStorage.setItem('theme', theme.value)
})

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (theme.value === 'system') {
    applyTheme('system')
  }
})

export function useTheme() {
  function setTheme(t: Theme) {
    theme.value = t
  }

  const resolvedTheme = ref<'light' | 'dark'>(
    theme.value === 'system' ? getSystemTheme() : theme.value,
  )

  watchEffect(() => {
    resolvedTheme.value = theme.value === 'system' ? getSystemTheme() : theme.value
  })

  return { theme, resolvedTheme, setTheme }
}
