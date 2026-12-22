import { useEffect, useState } from 'react'

/** The section under a line this far down the screen is the current one. */
const READING_LINE = 1 / 3

function currentSection(ids: string[]): string | null {
  const line = window.innerHeight * READING_LINE
  const rects = ids.flatMap((id) => {
    const rect = document.getElementById(id)?.getBoundingClientRect()
    return rect ? [{ id, top: rect.top, bottom: rect.bottom }] : []
  })

  // The page can end before the last sections reach the top of the screen. There, the one
  // the visitor asked for counts if its start is on screen, or else the last.
  const { scrollHeight } = document.documentElement
  if (window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - 2) {
    const asked = rects.find(({ id, top }) => `#${id}` === window.location.hash && top >= 0)
    return (asked ?? rects.at(-1))?.id ?? null
  }

  return rects.find(({ top, bottom }) => top <= line && bottom > line)?.id ?? null
}

/** The id of the section being read, or null between them (in the hero, for example). */
export function useCurrentSection(ids: string[]): string | null {
  const [current, setCurrent] = useState<string | null>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setCurrent(currentSection(ids)))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('hashchange', update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('hashchange', update)
    }
  }, [ids])

  return current
}
