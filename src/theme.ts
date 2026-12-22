import { useSyncExternalStore } from 'react'
import { prefersReducedMotion } from './motion'

type Theme = 'light' | 'dark'

/** Also read by the inline script in index.html. Prefixed because every github.io project shares one origin. */
const STORAGE_KEY = 'brice-personal-website:theme'

const root = document.documentElement

const isDark = () => root.dataset.theme === 'dark'

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(root, { attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

export const useIsDark = () => useSyncExternalStore(subscribe, isDark)

function choose(theme: Theme) {
  root.dataset.theme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Storage is blocked, so the choice lasts until the page is closed.
  }
}

export function toggleTheme() {
  const next: Theme = isDark() ? 'light' : 'dark'
  if (!document.startViewTransition || prefersReducedMotion()) {
    choose(next)
    return
  }
  document.startViewTransition(() => choose(next))
}
