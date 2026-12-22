import { useLayoutEffect } from 'react'

/**
 * Scrolls to the section named in the URL when the page opens. The browser looks for it
 * before React has rendered it, so it finds nothing and stays at the top.
 */
export function useInitialHash() {
  useLayoutEffect(() => {
    // After a reload or Back, the browser returns to where the visitor was.
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (visit?.type === 'reload' || visit?.type === 'back_forward') return

    const target = document.getElementById(window.location.hash.slice(1))
    if (!target) return

    const jump = () => target.scrollIntoView({ behavior: 'instant' })
    jump()

    // The web fonts change the height of the text above, so jump again once they are in,
    // unless the visitor has started moving around.
    const moved = new AbortController()
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(type, () => moved.abort(), { passive: true, signal: moved.signal })
    }
    document.fonts.ready.then(() => {
      if (!moved.signal.aborted) jump()
      moved.abort()
    })
    return () => moved.abort()
  }, [])
}
