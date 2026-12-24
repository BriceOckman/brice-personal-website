import { useEffect, useRef, useState } from 'react'
import { stages } from './content/content'
import { exampleRun } from './content/exampleRun'
import { onCutShort, prefersReducedMotion } from './motion'

const STEP_TIME = 1000
/** The replay starts once this much of the feed shows, or once the feed fills half the screen. */
const START_RATIO = 0.35
const START_STEPS = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, START_RATIO]

const canPlay = () => 'IntersectionObserver' in window && !prefersReducedMotion()
const { lines } = exampleRun
const start = () => (canPlay() ? 0 : lines.length)

/**
 * Replays the example run one line at a time. `at` is the line in progress, and everything on the
 * page follows from it. It only moves while the feed is on screen. Printing or reduced
 * motion shows the whole run at once.
 */
export function useReplay() {
  const feed = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(start)
  const [playing, setPlaying] = useState(true)
  /** The stage whose definition is open. The replay waits while there is one. */
  const [open, setOpen] = useState<number | null>(null)
  const [fast, setFast] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const over = at >= lines.length
  const running = playing && open === null

  useEffect(() => {
    if (!feed.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        const { isIntersecting, intersectionRatio, intersectionRect } = entries[entries.length - 1]
        if (!isIntersecting) setOnScreen(false)
        else if (intersectionRatio >= START_RATIO || intersectionRect.height >= window.innerHeight / 2) setOnScreen(true)
      },
      { threshold: START_STEPS },
    )
    observer.observe(feed.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (over || !running || !onScreen) return
    const timer = setTimeout(() => setAt(at + 1), fast ? STEP_TIME / 2 : STEP_TIME)
    return () => clearTimeout(timer)
  }, [at, over, running, onScreen, fast])

  const finish = () => {
    setOpen(null)
    setAt(lines.length)
  }
  useEffect(() => onCutShort(finish), [])
  const close = () => {
    setOpen(null)
    setPlaying(true)
  }

  const seen = lines.slice(0, at + 1).map((line) => line.stage)
  return {
    feed, at, over, running, fast, open, finish, close,
    /** Opens a stage's definition. The same stage again closes it, and the replay goes on. */
    choose: (stage: number) => (stage === open ? close() : setOpen(stage)),
    /** Each stage, how often it has come up so far, and whether it is the one in progress. */
    progress: stages.map((stage) => ({
      ...stage,
      now: stage.name === lines[at]?.stage,
      // A fix sends the change back, so a stage can come up more than once.
      visits: seen.filter((name, i) => name === stage.name && seen[i - 1] !== name).length,
    })),
    toggle: () => {
      if (over) setAt(start())
      setOpen(null)
      setPlaying(over || !running)
    },
    toggleSpeed: () => setFast(!fast),
  }
}

export type Replay = ReturnType<typeof useReplay>
