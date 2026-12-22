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
/** The same curve as --ease-out in global.css. */
const easeOut = (t: number) => 1 - (1 - t) ** 3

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

    let frame = 0
    let startTime: number | undefined
    const tick = (now: number) => {
      startTime ??= now + BUILD_DELAY
      const t = Math.min(Math.max((now - startTime) / BUILD_DURATION, 0), 1)
      setProgress(easeOut(t))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some(isHalfInView)) return
        observer.disconnect()
        frame = requestAnimationFrame(tick)
      },
      { threshold: TRIGGER_STEPS },
    )
    observer.observe(node)

    // The print snapshot is taken as soon as beforeprint returns, so render right away.
    const finish = () => flushSync(() => setProgress(1))
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotion.addEventListener('change', finish)
    window.addEventListener('beforeprint', finish)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      reducedMotion.removeEventListener('change', finish)
      window.removeEventListener('beforeprint', finish)
    }
  }, [done])

  return { ref, progress }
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
            {hours(focus ? focus.hours : build.progress * data.totalHours)}h
          </text>
          <text className="muse-donut-label" x={SIZE / 2} y={SIZE / 2 + 28}>
            {focus ? `${focus.percent}% of time` : `${data.prompts} prompts`}
          </text>
        </svg>

        <table className="muse-legend">
          <thead>
            <tr>
              <th scope="col">Work</th>
              <th scope="col">Hours</th>
              <th scope="col">Share</th>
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
                    <span className="muse-name" data-label={slice.label}>{slice.label}</span>
                  </span>
                </th>
                <td>{hours(slice.hours)}</td>
                <td>{slice.percent}%</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              <td>{hours(data.totalHours)}</td>
              <td>100%</td>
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
