import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Class on <html> that turns on CSS that hides content until it is revealed. */
const MOTION_CLASS = 'motion'

export const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Opt in to scroll reveals only when they can work: IntersectionObserver exists
 * and the visitor has not asked for reduced motion. Without the class, nothing
 * is ever hidden, so content stays visible if scripts or observers are missing.
 */
export function enableMotion() {
  if ('IntersectionObserver' in window && !prefersReducedMotion()) {
    document.documentElement.classList.add(MOTION_CLASS)
  }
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

const TYPE_DELAY = 150
const TYPE_SPEED = 55
const CARET_FADE = 900

type Phase = 'typing' | 'fading' | 'done'

/**
 * Types the headline out once. The untyped rest stays in the layout, hidden, so
 * the heading keeps its final size and line breaks the whole time. Screen
 * readers get the full text at once from aria-label.
 *
 * The caret is an in-flow inline-block with zero net width, so it moves with
 * the text as each character is typed (an absolutely positioned caret was left
 * behind by iOS Safari until the next repaint).
 */
export function TypedHeadline({ text }: { text: string }): ReactNode {
  const [reduced] = useState(prefersReducedMotion)
  const [count, setCount] = useState(reduced ? text.length : 0)
  const [phase, setPhase] = useState<Phase>(reduced ? 'done' : 'typing')

  useEffect(() => {
    if (phase === 'done') return
    if (phase === 'fading') {
      const timer = window.setTimeout(() => setPhase('done'), CARET_FADE)
      return () => window.clearTimeout(timer)
    }
    if (count >= text.length) {
      setPhase('fading')
      return
    }
    const timer = window.setTimeout(() => setCount(count + 1), count === 0 ? TYPE_DELAY : TYPE_SPEED)
    return () => window.clearTimeout(timer)
  }, [count, phase, text.length])

  if (phase === 'done') {
    return (
      <h1 aria-label={text}>
        <span aria-hidden="true">{text}</span>
      </h1>
    )
  }

  // An inline-block is a line-break opportunity, so keep the caret glued to the
  // non-space characters on either side: the headline then wraps exactly where
  // it would without the caret.
  const glueBefore = count > 0 && !/\s/.test(text[count - 1]) ? 1 : 0
  const glueAfter = count < text.length && !/\s/.test(text[count]) ? 1 : 0
  return (
    <h1 aria-label={text}>
      <span aria-hidden="true">
        {text.slice(0, count - glueBefore)}
        <span className="caret-glue">
          {text.slice(count - glueBefore, count)}
          <span className={`caret ${phase}`} />
          {glueAfter > 0 && <span className="untyped">{text[count]}</span>}
        </span>
        {count + glueAfter < text.length && (
          <span className="untyped">{text.slice(count + glueAfter)}</span>
        )}
      </span>
    </h1>
  )
}
