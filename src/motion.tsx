import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

/** Class on <html> that turns on CSS that hides content until it is revealed. */
const MOTION_CLASS = 'motion'
/** Class on <html> while the header and hero make their one entrance. The animations are in global.css. */
const ENTRANCE_CLASS = 'entrance'

export const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Calls finish if the page is printed or reduced motion is turned on. The print snapshot is
 * taken as soon as beforeprint returns, so the result renders right away. Returns a cleanup.
 */
export function onCutShort(finish: () => void) {
  const finishNow = () => flushSync(finish)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion.addEventListener('change', finishNow)
  window.addEventListener('beforeprint', finishNow)
  return () => {
    reducedMotion.removeEventListener('change', finishNow)
    window.removeEventListener('beforeprint', finishNow)
  }
}

/**
 * Opt in to scroll reveals only when they can work: IntersectionObserver exists
 * and the visitor has not asked for reduced motion. Without the class, nothing
 * is ever hidden, so content stays visible if scripts or observers are missing.
 */
export function enableMotion() {
  if (prefersReducedMotion()) return
  const { classList } = document.documentElement
  if ('IntersectionObserver' in window) classList.add(MOTION_CLASS)
  if ('getAnimations' in document) classList.add(ENTRANCE_CLASS)
}

/**
 * True until the entrance on load has finished. Its class then goes away for good, so nothing
 * that restarts CSS animations (printing, a changed motion setting) can play it again.
 */
export function useEntrance() {
  const [entering, setEntering] = useState(() => document.documentElement.classList.contains(ENTRANCE_CLASS))

  useEffect(() => {
    if (!entering) return
    let unmounted = false
    // Settled, not resolved: an animation that is canceled part way has ended too.
    Promise.allSettled(document.getAnimations().map((animation) => animation.finished)).then(() => {
      if (unmounted) return
      document.documentElement.classList.remove(ENTRANCE_CLASS)
      setEntering(false)
    })
    return () => {
      unmounted = true
    }
  }, [entering])

  return entering
}

/**
 * Smooth scrolling starts once the page and its web fonts are in. Until then the browser
 * jumps to the #section in the URL and follows it as the fonts change the height of the text
 * above. A smooth scroll would keep going to where the section was before.
 */
export function enableSmoothScroll() {
  window.addEventListener('load', async () => {
    await document.fonts.ready
    requestAnimationFrame(() => document.documentElement.classList.add('smooth-scroll'))
  })
}

/** Reveals the element once, the first time it scrolls into view. */
export function useReveal<T extends Element>() {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || visible) return
    if (!document.documentElement.classList.contains(MOTION_CLASS)) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setVisible(true)
        observer.unobserve(node)
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [visible])

  return { ref, className: visible ? 'reveal is-visible' : 'reveal' }
}
