import { GARMENTS, GLYPHS, type GlyphName } from './glyphs'
import {
  DEVICES, GATHER_REACH, LEAN, RESULT_SCALE, SHARED_NOISE_SEED, SHARED_NOISE_STRENGTH, angleOf, deviceEdge,
  ease, frame, laneShare, segmentHalfAngle, sharedRadius, updateRadius, type Layout, type MethodId,
} from './model'

type Point = [x: number, y: number]
type Paint = { fill?: string; stroke?: string; strokeWidth?: number; opacity?: number }

const ink = (name: 'ground' | 'slab' | 'outline' | 'hub' | 'rim' | 'packet' | 'path') => `var(--fl-${name})`
const show = (...points: Point[]) => points.map((p) => p.map((n) => n.toFixed(1)).join(' '))
const line = (...points: Point[]) => `M${show(...points).join('L')}`

/** One pattern per device, the same six the 3D scene draws in its shader. */
const MASKS = [
  <path d="M-1 1 1-1M0 6 6 0M5 7 7 5" strokeWidth={2} />,
  <circle cx={3} cy={3} r={1.7} stroke="none" />,
  <path d="M0 3H6M3 0V6" strokeWidth={1.5} />,
  <path d="M3 0V6" strokeWidth={2.8} />,
  <path d="M0 0H3V3H0ZM3 3H6V6H3Z" stroke="none" />,
  <path d="M0 3H6" strokeWidth={2.8} />,
]

const NOISE_CELL = 2.2
const NOISE_CELLS = 12

function noise(seed: number) {
  let d = ''
  for (let y = 0; y < NOISE_CELLS; y++) {
    for (let x = 0; x < NOISE_CELLS; x++) {
      if (Math.abs(Math.sin(x * 12.99 + y * 78.23 + seed * 37.7) * 43758.5) % 1 <= 0.6) continue
      d += `M${(x * NOISE_CELL).toFixed(1)} ${(y * NOISE_CELL).toFixed(1)}h${NOISE_CELL}v${NOISE_CELL}h-${NOISE_CELL}Z`
    }
  }
  return d
}
const NOISES = Array.from({ length: DEVICES }, (_, i) => noise(i))
const SHARED_NOISE = noise(SHARED_NOISE_SEED)

function Box({ at: [x, y], w, h = w, r, ...paint }: { at: Point; w: number; h?: number; r: number } & Paint) {
  return <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={r} {...paint} />
}

function Glyph({ name, at: [x, y], size, fill }: { name: GlyphName; at: Point; size: number; fill: string }) {
  return (
    <path
      d={GLYPHS[name]}
      fill={fill}
      fillRule="evenodd"
      transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`}
    />
  )
}

/** One moment of the diagram, without 3D. Everything it shows matches the scene at the same time. */
export default function FederatedStill({ id, l, method, time, azimuth }: {
  id: string
  l: Layout
  method: MethodId
  time: number
  azimuth: number
}) {
  const f = frame(time, method)
  const [cx, cy] = [l.width / 2, l.height / 2]
  const p = l.packet
  const trayMiddle = (l.trayInner + l.trayOuter) / 2
  const result: Point = [cx, cy - l.hubTop * l.cos + l.resultDrop]
  const at = (r: number, angle: number, side = 0, up = 0): Point => [
    cx + r * Math.cos(angle) - side * Math.sin(angle),
    cy + (r * Math.sin(angle) + side * Math.cos(angle)) * l.sin - up * l.cos,
  ]
  const flat = (r: number, up: number) => ({ cx, cy: cy - up * l.cos, rx: r, ry: r * l.sin })
  const shadow = `url(#${id}-shadow)`

  const updateMark = (i: number) =>
    method === 'sa' ? `url(#${id}-mask${i})` : method === 'dp' ? `url(#${id}-noise${i})` : 'none'

  const update = (point: Point, mark: string, scale = 1) => (
    <>
      <Box at={point} w={(p + 3) * scale} r={4 * scale} fill={ink('slab')} />
      <Box at={point} w={p * scale} r={3 * scale} fill={ink('packet')} />
      {method === 'he'
        ? <Glyph name="lock" at={point} size={p * 0.72 * scale} fill={ink('slab')} />
        : <Box at={point} w={(p - 4) * scale} r={1} fill={mark} />}
    </>
  )
  const shared = (point: Point, scale = 1) => (
    <>
      <Box at={point} w={(p - 2) * scale} r={3 * scale} fill={ink('ground')} stroke={ink('packet')} strokeWidth={2} />
      {method === 'dp' && <Box at={point} w={p - 4} r={1} fill={`url(#${id}-shared-noise)`} />}
    </>
  )

  const devices = f.devices.map((d, i) => {
    const angle = angleOf(i, azimuth)
    return { ...d, i, angle, point: at(l.radius, angle) }
  })

  return (
    <svg className="fl-still" viewBox={`0 0 ${l.width} ${l.height}`} fill="none" aria-hidden="true">
      <defs>
        {MASKS.map((mask, i) => (
          <pattern key={i} id={`${id}-mask${i}`} width={6} height={6} patternUnits="userSpaceOnUse">
            <g fill={ink('slab')} stroke={ink('slab')}>{mask}</g>
          </pattern>
        ))}
        {[...NOISES, SHARED_NOISE].map((d, i) => (
          <pattern
            key={i}
            id={i < DEVICES ? `${id}-noise${i}` : `${id}-shared-noise`}
            width={NOISE_CELL * NOISE_CELLS}
            height={NOISE_CELL * NOISE_CELLS}
            patternUnits="userSpaceOnUse"
          >
            <path d={d} fill={ink(i < DEVICES ? 'slab' : 'packet')} opacity={i < DEVICES ? 1 : SHARED_NOISE_STRENGTH} />
          </pattern>
        ))}
        <radialGradient id={`${id}-shadow`}>
          <stop offset=".3" stopOpacity=".18" />
          <stop offset="1" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse {...flat(l.trayOuter * 1.35, 0)} fill={shadow} />
      {devices.map(({ i, angle, point: [x, y] }) => {
        const { lane, arrow, deviceWidth: w } = l
        const near = l.trayOuter + 4
        const far = deviceEdge(l, angle)
        return (
          <g key={i}>
            <Box
              at={[x, y + (l.deviceHeight / 2) * Math.cos(LEAN) * l.cos + 8 * l.sin]}
              w={w * 1.9} h={w * 1.9 * l.sin} r={w} fill={shadow}
            />
            <path
              d={line(at(l.radius, angle, lane), at(near, angle, lane)) + line(at(l.radius, angle, -lane), at(near, angle, -lane))}
              stroke={ink('path')} strokeWidth={1.5}
            />
            <path
              d={`${line(at(near, angle, lane), at(near + arrow * 2, angle, lane + arrow), at(near + arrow * 2, angle, lane - arrow))}Z`}
              fill={ink('packet')}
            />
            <path
              d={`${line(at(far, angle, -lane), at(far - arrow * 2, angle, arrow - lane), at(far - arrow * 2, angle, -arrow - lane))}Z`}
              fill={ink('ground')} stroke={ink('packet')} strokeWidth={1.5}
            />
          </g>
        )
      })}

      <ellipse {...flat(l.trayOuter, 0)} fill={ink('outline')} />
      <ellipse {...flat(l.trayOuter - 0.75, 7)} fill={ink('slab')} stroke={ink('outline')} strokeWidth={1.5} />
      <g opacity={f.remains * (1 - f.gathered)}>
        {devices.filter((d) => d.docked > 0).map(({ i, angle, docked }) => {
          const half = segmentHalfAngle(docked, f.joined)
          const [from, to] = show(at(trayMiddle, angle - half, 0, l.trayTop), at(trayMiddle, angle + half, 0, l.trayTop))
          const d = `M${from}A${trayMiddle} ${trayMiddle * l.sin} 0 0 1 ${to}`
          const strokeWidth = (l.trayOuter - l.trayInner - 5) * 0.86
          return (
            <g key={i} strokeWidth={strokeWidth}>
              <path d={d} stroke={ink('packet')} />
              <path d={d} stroke={updateMark(i)} opacity={1 - f.unmasked} />
            </g>
          )
        })}
      </g>
      <ellipse {...flat(l.hub, 9)} fill={ink('hub')} />
      <ellipse {...flat(l.hub - 1, l.hubTop)} fill={ink('hub')} stroke={ink('rim')} strokeWidth={2} />

      {[...devices].sort((a, b) => a.point[1] - b.point[1]).map(({ i, noise: adding, point }) => {
        const [x, y] = point
        const { deviceWidth: w, deviceHeight: h } = l
        return (
          <g key={i}>
            {adding > 0 && <Box at={point} w={w + 9} h={h + 9} r={11} fill={ink('packet')} opacity={adding * 0.16} />}
            <Box at={[x, y - 2.5]} w={w} h={h} r={7} fill={ink('outline')} />
            <Box at={point} w={w - 1.5} h={h - 1.5} r={7} fill={ink('slab')} stroke={ink('outline')} strokeWidth={1.5} />
            <Box at={[x, y - h / 2 + (l.wide ? 7 : 5)]} w={l.wide ? 14 : 10} h={2} r={1} fill={ink('outline')} />
            <Glyph name={GARMENTS[i]} at={point} size={l.glyph} fill={ink('packet')} />
          </g>
        )
      })}

      {f.sealed > 0 && (
        <g opacity={f.remains}>
          {f.opened < 1 && <g opacity={f.sealed * (1 - f.opened)}>{update(result, 'none', RESULT_SCALE)}</g>}
          {f.opened > 0 && (
            <g opacity={f.opened}>
              {shared(result, RESULT_SCALE)}
              <Glyph name="unlocked" at={result} size={p * 0.72 * RESULT_SCALE} fill={ink('packet')} />
            </g>
          )}
        </g>
      )}
      {devices.map(({ i, angle, formed, travel, docked, back }) => {
        const present = method === 'he' ? f.gathered < 1 : docked < 1
        const [x, y] = at(updateRadius(l, angle, travel), angle, l.lane * laneShare(1 - travel), l.trayTop * travel)
        const pull = GATHER_REACH * f.gathered
        return (
          <g key={i}>
            {formed > 0 && present && (
              <g opacity={method === 'he' ? 1 : 1 - docked}>
                {update([x + (result[0] - x) * pull, y + (result[1] - y) * pull], updateMark(i), formed * (1 - f.gathered))}
              </g>
            )}
            {back !== null && shared(at(sharedRadius(l, angle, ease(back)), angle, -l.lane * laneShare(ease(back))))}
          </g>
        )
      })}
    </svg>
  )
}
