import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { federated } from '../../content/content'
import { prefersReducedMotion } from '../../motion'
import type { Pose, SceneHandle } from './FederatedScene'
import FederatedStill from './FederatedStill'
import { STILL_TIME, layout, type MethodId } from './model'
import './federated.css'

/** The 3D code downloads once the diagram is this close to the screen. */
const LOAD_MARGIN = '300px'
const RETRY_DELAY = 1000
/** A second loss of the graphics context within this time means the device can't cope with 3D. */
const HEALTHY_TIME = 30_000

const TURN = Math.PI / 6

/** The scene draws on its canvas while live. Otherwise the still diagram shows. */
type View = 'still' | 'retrying' | 'live'

function onReducedMotionChange(callback: () => void) {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)')
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}

function RotateIcon({ mirrored }: { mirrored?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 5v5h5M4.5 10a8 8 0 1 1-.3 5"
        transform={mirrored ? 'matrix(-1 0 0 1 24 0)' : undefined}
      />
    </svg>
  )
}

export default function FederatedFigure() {
  // The id ends up inside url(#...), which can't hold the punctuation React puts in ids.
  const id = `fl-${useId().replace(/\W/g, '')}`
  const still = useSyncExternalStore(onReducedMotionChange, prefersReducedMotion)
  const figure = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const scene = useRef<SceneHandle | null>(null)

  const [method, setMethod] = useState<MethodId>('dp')
  const [paused, setPaused] = useState(false)
  const [view, setView] = useState<View>('still')
  const [pose, setPose] = useState<Pose>({ spinning: true })
  const [size, setSize] = useState({ width: 0, height: 0 })
  const latest = useRef({ method, paused, pose })
  useLayoutEffect(() => {
    latest.current = { method, paused, pose }
  })

  useLayoutEffect(() => {
    const box = stage.current
    if (!box) return
    const measure = () => setSize({ width: box.clientWidth, height: box.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const [host, box] = [figure.current, stage.current]
    if (still || !host || !box) return
    let stopped = false
    let loading = false
    let visible = false
    let lostAt = -Infinity
    let retry = 0

    const stop = () => {
      if (!scene.current) return
      setPose(scene.current.pose())
      scene.current.dispose()
      scene.current = null
    }
    const onLost = () => {
      const again = performance.now() - lostAt > HEALTHY_TIME
      lostAt = performance.now()
      stop()
      if (again) {
        retry = window.setTimeout(start, RETRY_DELAY)
      } else {
        nearby.disconnect()
        if (controls.current?.contains(document.activeElement)) {
          host.querySelector<HTMLInputElement>('input:checked')?.focus()
        }
      }
      setView(again ? 'retrying' : 'still')
    }
    const start = async () => {
      if (scene.current || loading) return
      loading = true
      try {
        const { createScene } = await import('./FederatedScene')
        if (stopped) return
        scene.current = createScene(box, { ...latest.current, onLost })
        scene.current.setVisible(visible)
        setView('live')
      } catch (error) {
        console.warn('The 3D diagram could not start, so the still one stays.', error)
        if (!stopped) setView('still')
      } finally {
        loading = false
      }
    }

    const nearby = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1)?.isIntersecting) void start()
      },
      { rootMargin: LOAD_MARGIN },
    )
    nearby.observe(host)
    const onScreen = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false
      scene.current?.setVisible(visible)
    })
    onScreen.observe(box)

    return () => {
      stopped = true
      window.clearTimeout(retry)
      nearby.disconnect()
      onScreen.disconnect()
      stop()
      setView('still')
    }
  }, [still])

  const l = layout(size.width, size.height)
  const status = federated.methods.find((m) => m.id === method)?.status

  const choose = (next: MethodId) => {
    setMethod(next)
    setPose((p) => ({ ...p, time: undefined }))
    scene.current?.setMethod(next)
  }
  const togglePause = () => {
    setPaused(!paused)
    if (paused) setPose((p) => ({ ...p, spinning: true }))
    scene.current?.setPaused(!paused)
  }
  const turn = (direction: 1 | -1) => {
    if (scene.current) scene.current.turn(direction)
    else setPose((p) => ({ ...p, azimuth: (p.azimuth ?? l.azimuth) + direction * TURN, spinning: false }))
  }

  return (
    <figure className="fl" ref={figure} data-view={view}>
      <div className="fl-card">
        <fieldset className="fl-methods">
          <legend>{federated.heading}</legend>
          <div>
            {federated.methods.map(({ id: value, name }) => (
              <label key={value}>
                <input
                  type="radio"
                  name={id}
                  value={value}
                  checked={method === value}
                  onChange={() => choose(value)}
                />
                <span>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3.2 3.2L13 5" /></svg>
                  {name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="fl-status" role="status">{status}</p>
        <div className="fl-legend" aria-hidden="true">
          <span>
            <svg viewBox="0 0 38 14">
              <path className="fl-line" d="M2 7h30" />
              <path className="fl-update" d="M7 2h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM27 2.5 36 7l-9 4.5Z" />
            </svg>
            {federated.updates}
          </span>
          <span>
            <svg viewBox="0 0 38 14">
              <path className="fl-line" d="M6 7h30" />
              <path className="fl-shared" d="M22 2.5h9v9h-9ZM11 2.5 2 7l9 4.5Z" />
            </svg>
            {federated.shared}
          </span>
        </div>
        <div
          className="fl-stage"
          ref={stage}
          role="img"
          aria-label={federated.title}
          aria-describedby={`${id}-description`}
        >
          {size.width > 0 && (
            <FederatedStill
              id={id}
              l={l}
              method={method}
              time={(view === 'retrying' ? pose.time : undefined) ?? STILL_TIME[method]}
              azimuth={pose.azimuth ?? l.azimuth}
            />
          )}
          <b
            className="fl-aggregator"
            aria-hidden="true"
            style={{
              fontSize: `min(${l.wide ? 0.9375 : 0.875}rem, ${l.hub * 0.32}px)`,
              translate: `-50% calc(-50% - ${l.hubTop * l.cos}px)`,
            }}
          >
            {federated.aggregator}
          </b>
        </div>
        <div className="fl-controls" ref={controls} hidden={still}>
          <button type="button" className="fl-pause" onClick={togglePause}>{paused ? 'Play' : 'Pause'}</button>
          <span className="fl-drag">{federated.drag}</span>
          <button type="button" aria-label="Rotate left" onClick={() => turn(-1)}><RotateIcon /></button>
          <button type="button" aria-label="Rotate right" onClick={() => turn(1)}><RotateIcon mirrored /></button>
        </div>
        <p className="fl-description" id={`${id}-description`}>{federated.description}</p>
      </div>
      <figcaption><strong>{federated.privacy}</strong> {federated.note}</figcaption>
    </figure>
  )
}
