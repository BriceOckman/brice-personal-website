import { useEffect, useState } from 'react'

/** How far down the screen the reading line sits. The section on it is the current one. */
const READING_LINE = 1 / 3

function currentSection(ids: string[]): string | null {
  const { innerHeight, scrollY } = window
  const rects = ids.flatMap((id) => {
    const rect = document.getElementById(id)?.getBoundingClientRect()
    return rect ? [{ id, top: rect.top, bottom: rect.bottom }] : []
  })

  // Over the last screen of scrolling the line moves down to the bottom of the screen, so
  // the closing sections, which can't scroll up to its usual place, still get their turn.
  const left = Math.max(document.documentElement.scrollHeight - innerHeight - scrollY, 0)
  const line = innerHeight * (1 - (1 - READING_LINE) * Math.min(left / innerHeight, 1))

  // A section the visitor just jumped to wins: near the end, the line can be past it.
  const lowestStart = left < 2 ? innerHeight : innerHeight * READING_LINE
  const asked = rects.find(({ id }) => `#${id}` === window.location.hash)
  if (asked && asked.top >= 0 && asked.top <= lowestStart) return asked.id

  const last = rects.at(-1)
  return rects.find((rect) => rect.top <= line && (rect.bottom > line || rect === last))?.id ?? null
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
