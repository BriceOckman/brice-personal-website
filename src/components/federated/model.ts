/** What happens when, and where things sit. The still SVG and the 3D scene both draw from this. */

export type MethodId = 'dp' | 'sa' | 'he'

export const DEVICES = 6

/** The moment that explains each method best. Shown by the still, and when paused. */
export const STILL_TIME: Record<MethodId, number> = { dp: 1.7, sa: 2.95, he: 5.5 }

const clamp = (x: number) => Math.min(1, Math.max(0, x))
export const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))

/** Seconds. Devices take turns in two groups of three, so few things move at once. */
const GROUP_IN = 1.2
const GROUP_OUT = 0.6
const COMBINE: Record<MethodId, number> = { dp: 0.6, sa: 1.2, he: 1.6 }

export function phases(method: MethodId) {
  const combine = GROUP_IN * 3
  const send = combine + COMBINE[method]
  const rest = send + GROUP_OUT * 2
  return { combine, send, rest, period: rest + 0.6 }
}

export interface DeviceFrame {
  /** Differential privacy: noise being added on the device, before the update exists. */
  noise: number
  formed: number
  travel: number
  docked: number
  /** Progress of the shared model back to the device, or null when none is on its way. */
  back: number | null
}

export interface Frame {
  devices: DeviceFrame[]
  /** The six ring segments closing up into one. */
  joined: number
  /** Secure aggregation: the masks cancelling, once every update has joined. */
  unmasked: number
  /** Homomorphic encryption: six locked updates becoming one locked result, which then opens. */
  gathered: number
  sealed: number
  opened: number
  /** Drops to 0 as the round ends. */
  remains: number
}

export function frame(t: number, method: MethodId): Frame {
  const at = phases(method)
  const combining = t - at.combine
  const encrypted = method === 'he'
  return {
    joined: ease(combining / (method === 'sa' ? 0.4 : 0.6)),
    unmasked: method === 'sa' ? ease((combining - 0.4) / 0.5) : 0,
    gathered: encrypted ? ease(combining / 0.9) : 0,
    sealed: encrypted ? ease((combining - 0.3) / 0.5) : 0,
    opened: encrypted ? ease((combining - 1) / 0.3) : 0,
    remains: 1 - clamp((t - at.rest) / 0.4),
    devices: Array.from({ length: DEVICES }, (_, i) => {
      const group = i % 2
      const local = t - group * GROUP_IN
      const back = (t - at.send - group * GROUP_OUT) / GROUP_OUT
      return {
        noise: method === 'dp' ? clamp((local - 0.3) / 0.08) * clamp((0.7 - local) / 0.08) : 0,
        formed: ease((local - 0.72) / 0.25),
        travel: ease((local - GROUP_IN) / 0.95),
        docked: ease((local - GROUP_IN - 0.9) / 0.3),
        back: back > 0 && back < 1 ? back : null,
      }
    }),
  }
}

export type Layout = ReturnType<typeof layout>

/** Sizes in CSS pixels. Radii are measured on the ground, before the camera's tilt. */
export function layout(width: number, height: number) {
  const wide = width >= 560 && height >= 380
  const hub = wide ? 70 : Math.min(58, width * 0.165)
  const deviceHeight = wide ? 64 : 44
  const elevation = ((wide ? 48 : 54) * Math.PI) / 180
  const sin = Math.sin(elevation)
  const cos = Math.cos(elevation)
  return {
    wide, width, height, elevation, sin, cos, hub,
    radius: Math.min(wide ? 196 : width / 2 - 28, (height / 2 - deviceHeight / 2 - 10) / sin),
    trayInner: hub + 3,
    trayOuter: hub + (wide ? 20 : 17),
    trayTop: 8,
    hubTop: 16,
    deviceWidth: wide ? 56 : 38,
    deviceHeight,
    glyph: wide ? 36 : 24,
    packet: wide ? 20 : 14,
    lane: wide ? 8 : 6,
    arrow: wide ? 6 : 5,
    azimuth: wide ? 0 : Math.PI / 6,
    /** How far below the label the combined result sits, on screen. */
    resultDrop: hub * 0.5,
  }
}

/** Devices and tiles lean back from the camera by this much. */
export const LEAN = Math.PI / 6

export const angleOf = (device: number, azimuth: number) => (device * 2 * Math.PI) / DEVICES + azimuth

/** Where a lane meets the device's edge, as seen on screen. */
export function deviceEdge(l: Layout, angle: number) {
  const across = (l.deviceWidth / 2 + 4) / Math.max(1e-4, Math.abs(Math.cos(angle)))
  const down = (l.deviceHeight / 2 + 3) / Math.max(1e-4, Math.abs(Math.sin(angle) * l.sin))
  return l.radius - Math.min(across, down)
}

export const updateRadius = (l: Layout, angle: number, travel: number) => {
  const from = deviceEdge(l, angle) - l.packet * 0.55
  return from + (l.trayOuter - l.packet * 0.35 - from) * travel
}

export const sharedRadius = (l: Layout, angle: number, back: number) => {
  const from = updateRadius(l, angle, 1)
  return from + (deviceEdge(l, angle) + l.packet * 0.8 - from) * back
}

/** Tiles keep to their own lane until they are nearly in. */
export const laneShare = (away: number) => ease(away / 0.35)

/** Encrypted updates shrink into the result on the way, so they never reach the label. */
export const GATHER_REACH = 0.15

/** The combined result is drawn larger than the updates it came from. */
export const RESULT_SCALE = 1.1

/** Half the angle a ring segment covers. Six of them at 30 degrees make a full ring. */
export const segmentHalfAngle = (docked: number, joined: number) => docked * (0.455 + 0.075 * joined)

/** The noise pattern on the shared model is the same for every device. */
export const SHARED_NOISE_SEED = 9
export const SHARED_NOISE_STRENGTH = 0.45
