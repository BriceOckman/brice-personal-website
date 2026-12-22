import { useSyncExternalStore } from 'react'

/** Also read by the inline script in index.html. Prefixed because every project page on briceockman.github.io shares one origin. */
const STORAGE_KEY = 'brice-personal-website:theme'

const root = document.documentElement

const isDark = () => root.dataset.theme === 'dark'

/** Elements with their own color transition would trail behind the theme fade, so CSS pauses those meanwhile. */
const FADING_CLASS = 'theme-fading'

async function pauseTrailingTransitions() {
  root.classList.add(FADING_CLASS)
  await Promise.allSettled(root.getAnimations().map((animation) => animation.finished))
  if (root.getAnimations().length === 0) root.classList.remove(FADING_CLASS)
}

function onThemeChange(callback: () => void) {
  const observer = new MutationObserver(callback)
  observer.observe(root, { attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

onThemeChange(pauseTrailingTransitions)

export const useIsDark = () => useSyncExternalStore(onThemeChange, isDark)

export function toggleTheme() {
  const next = isDark() ? 'light' : 'dark'
  root.dataset.theme = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Storage is blocked, so the choice lasts until a reload or a system theme change.
  }
}
