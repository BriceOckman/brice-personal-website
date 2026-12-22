import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from 'react'
import { flushSync } from 'react-dom'
import { museTime, type MuseTimeSnapshot } from '../data/museTime'
import { prefersReducedMotion } from '../motion'

/** Slice colors live in global.css (--chart-*) so the palette stays in the design tokens. */
const PALETTE = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)']

const SIZE = 200
const RADIUS = 74
const STROKE = 36
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
/** Gap between slices, in SVG units along the ring, so adjacent slices never touch. */
const GAP = 3

/**
 * Half the donut shows, or it fills half the viewport. The second case covers browser
 * zoom that makes the viewport too short to ever show half the donut.
 */
const isHalfInView = ({ intersectionRatio, intersectionRect }: IntersectionObserverEntry) =>
  intersectionRatio >= 0.5 || intersectionRect.height >= window.innerHeight / 2
const TRIGGER_STEPS = [0.1, 0.2, 0.3, 0.4, 0.5]
/** Lets most of the section's 500ms fade-up finish first, so the two read as one motion. */
const BUILD_DELAY = 300
const BUILD_DURATION = 1200
const COUNT_DURATION = 450
/** The same curve as --ease-out in global.css. */
const easeOut = (t: number) => 1 - (1 - t) ** 3

/** Calls onProgress with eased values from 0 to exactly 1, once per frame. Returns a cancel function. */
function play(onProgress: (progress: number) => void, duration: number, delay = 0) {
  let startTime: number | undefined
  const tick = (now: number) => {
    startTime ??= now + delay
    const t = Math.min(Math.max((now - startTime) / duration, 0), 1)
    onProgress(easeOut(t))
    if (t < 1) frame = requestAnimationFrame(tick)
  }
  let frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}

/**
 * Calls finish if the page is printed or reduced motion is turned on. The print snapshot is
 * taken as soon as beforeprint returns, so the result renders right away. Returns a cleanup.
 */
function onCutShort(finish: () => void) {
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
 * Runs from 0 to 1 once, the first time the element is half in view. Starts at 1
 * when the build can't or shouldn't play, and jumps to 1 if the page is printed
 * or reduced motion is turned on before it ends.
 */
function useBuildProgress<T extends Element>() {
  const ref = useRef<T>(null)
  const [progress, setProgress] = useState(() =>
    'IntersectionObserver' in window && !prefersReducedMotion() ? 0 : 1,
  )
  const done = progress === 1

  useEffect(() => {
    const node = ref.current
    if (!node || done) return

    let cancel = () => {}
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some(isHalfInView)) return
        observer.disconnect()
        cancel = play(setProgress, BUILD_DURATION, BUILD_DELAY)
      },
      { threshold: TRIGGER_STEPS },
    )
    observer.observe(node)

    const stopListening = onCutShort(() => setProgress(1))
    return () => {
      observer.disconnect()
      cancel()
      stopListening()
    }
  }, [done])

  return { ref, progress }
}

/**
 * The hours to show for the active slice, or for the total when it is null. When `active`
 * changes, counts from whatever is showing, so a change mid-count carries on without a jump.
 * hoursFor may itself be moving (the total during the build); the count still lands on it.
 */
function useCountedHours(active: string | null, hoursFor: (id: string | null) => number) {
  const [count, setCount] = useState({ id: active, from: 0, progress: 1 })
  const { id, from, progress } = count
  const target = hoursFor(id)
  const shown = progress === 1 ? target : from + (target - from) * progress
  if (active !== id) {
    setCount({ id: active, from: shown, progress: prefersReducedMotion() ? 1 : 0 })
  }
  const counting = progress < 1

  useEffect(() => {
    if (!counting) return
    const advance = (next: number) =>
      setCount((current) => (current.id === id ? { ...current, progress: next } : current))
    const cancel = play(advance, COUNT_DURATION)
    const stopListening = onCutShort(() => advance(1))
    return () => {
      cancel()
      stopListening()
    }
  }, [id, counting])

  return shown
}

const hours = (value: number) => value.toFixed(1)

function summary({ totalHours, prompts, slices }: MuseTimeSnapshot) {
  const parts = slices.map((s) => `${s.label} ${hours(s.hours)} hours (${s.percent}%)`)
  return `Donut chart: ${hours(totalHours)} hours of active time across ${prompts} prompts. ${parts.join(', ')}.`
}

export default function MuseTimeChart({ data = museTime }: { data?: MuseTimeSnapshot }) {
  // Slices and legend rows share one highlight. A mouse highlights while hovering and
  // resets on leave; keyboard focus and touch taps (which have no hover) set `selected`.
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const active = hovered ?? selected
  const build = useBuildProgress<SVGSVGElement>()

  const pointerHandlers = (id: string) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setHovered(id)
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setHovered(null)
    },
    onPointerUp: (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') setSelected((current) => (current === id ? null : id))
    },
  })

  const focusHandlers = (id: string) => ({
    // Only keyboard focus highlights, so a mouse click doesn't leave a row stuck on.
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (event.currentTarget.matches(':focus-visible')) setSelected(id)
    },
    onBlur: () => setSelected((current) => (current === id ? null : current)),
  })

  // Normalise in case a snapshot's rounded percentages don't sum to exactly 100.
  const percentTotal = data.slices.reduce((sum, s) => sum + s.percent, 0) || 1
  const drawnTo = build.progress * CIRCUMFERENCE
  let start = 0
  const arcs = data.slices.map((slice, i) => {
    const length = (slice.percent / percentTotal) * CIRCUMFERENCE
    const from = start + GAP / 2
    const full = Math.max(length - GAP, 0)
    const drawn = Math.min(Math.max(drawnTo - from, 0), full)
    const arc = {
      slice,
      color: PALETTE[i % PALETTE.length],
      dash: `${full} ${CIRCUMFERENCE}`,
      drawnDash: `${drawn} ${CIRCUMFERENCE}`,
      offset: -from,
    }
    start += length
    return arc
  })

  const focus = data.slices.find((s) => s.id === active)
  const shownHours = useCountedHours(
    active,
    (id) => data.slices.find((s) => s.id === id)?.hours ?? build.progress * data.totalHours,
  )
  const stateClass = (id: string) =>
    active === null ? undefined : active === id ? 'is-active' : 'is-dimmed'

  return (
    <figure className="muse-chart">
      <div className="muse-chart-body">
        <svg
          ref={build.ref}
          className="muse-donut"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={summary(data)}
        >
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            {arcs.map(({ slice, color, drawnDash, offset }) => (
              <circle
                key={slice.id}
                className={['muse-slice', stateClass(slice.id)].filter(Boolean).join(' ')}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={color}
                strokeWidth={STROKE}
                strokeDasharray={drawnDash}
                strokeDashoffset={offset}
              />
            ))}
            {/* Hit areas: invisible, never scaled copies of the slices that own the pointer.
                Hovering the visible slice scales it, so if it took the pointer itself its
                edge could move past a resting pointer and flicker the highlight on and off.
                They also keep their full length while the donut builds. */}
            {arcs.map(({ slice, dash, offset }) => (
              <circle
                key={slice.id}
                className="muse-hit"
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke="transparent"
                strokeWidth={STROKE}
                strokeDasharray={dash}
                strokeDashoffset={offset}
                {...pointerHandlers(slice.id)}
              />
            ))}
          </g>
          <text className="muse-donut-value" x={SIZE / 2} y={SIZE / 2 + 4}>
            {hours(shownHours)}h
          </text>
          <text className="muse-donut-label" x={SIZE / 2} y={SIZE / 2 + 28}>
            {focus ? `${focus.percent}% of time` : `${data.prompts} prompts`}
          </text>
        </svg>

        <table className="muse-legend">
          <thead>
            <tr>
              <th scope="col"><span className="visually-hidden">Work</span></th>
              <th scope="col"><span className="visually-hidden">Hours and share</span></th>
            </tr>
          </thead>
          <tbody>
            {arcs.map(({ slice, color }) => (
              <tr
                key={slice.id}
                className={stateClass(slice.id)}
                tabIndex={0}
                {...pointerHandlers(slice.id)}
                {...focusHandlers(slice.id)}
              >
                <th scope="row">
                  <span className="muse-key">
                    <span className="muse-swatch" style={{ background: color }} aria-hidden="true" />
                    <span className="muse-name">{slice.label}</span>
                  </span>
                </th>
                <td>
                  <span>{hours(slice.hours)}h</span> <span>{slice.percent}%</span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              <td>
                <span>{hours(data.totalHours)}h</span> <span>100%</span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <figcaption>
        The chart shows active time I spent directing and reviewing the AI agent Muse on
        engineering work in {data.period}. The hours are estimated from prompt sessions.
        Updated <time dateTime={data.updated.iso}>{data.updated.label}</time>.
      </figcaption>
    </figure>
  )
}
