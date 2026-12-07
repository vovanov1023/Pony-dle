import { ref, watchEffect } from 'vue'

export type ThemeMode = 'celestia' | 'luna'

const STORAGE_KEY = 'ponydle:theme'

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'celestia' || saved === 'luna') {
      return saved
    }
  } catch {
    // Ignore storage access errors
  }
  return 'celestia'
}

const theme = ref<ThemeMode>(loadInitialTheme())

export function useTheme() {
  watchEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme.value)
    }
    try {
      localStorage.setItem(STORAGE_KEY, theme.value)
    } catch {
      // Ignore storage access errors
    }
  })

  function toggleTheme() {
    theme.value = theme.value === 'celestia' ? 'luna' : 'celestia'
  }

  return {
    theme,
    toggleTheme,
  }
}
