import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, ColorManagement, DoubleSide, Group, LinearSRGBColorSpace,
  Mesh, OrthographicCamera, Scene, ShaderMaterial, WebGLRenderer, type Object3D,
} from 'three'
import { GLYPHS, GLYPH_NAMES, type GlyphName } from './glyphs'
import {
  DEVICES, GATHER_REACH, LEAN, RESULT_SCALE, SHARED_NOISE_SEED, SHARED_NOISE_STRENGTH, STILL_TIME, angleOf,
  deviceEdge, ease, frame, laneShare, layout, phases, segmentHalfAngle, sharedRadius, updateRadius, type Layout, type MethodId,
} from './model'

/** Everything a new scene needs to carry on where the last one, or the still, left off. */
export interface Pose {
  time?: number
  azimuth?: number
  spinning: boolean
}

export interface SceneHandle {
  pose(): Pose
  setVisible(visible: boolean): void
  setMethod(method: MethodId): void
  setPaused(paused: boolean): void
  turn(direction: 1 | -1): void
  dispose(): void
}

interface SceneOptions {
  method: MethodId
  paused: boolean
  pose: Pose
  onLost: () => void
}

/** The --fl-* variables in federated.css, by their place in the shader's palette. */
const COLORS = ['ground', 'slab', 'outline', 'hub', 'rim', 'packet', 'path'] as const
const [GROUND, SLAB, OUTLINE, HUB, RIM, PACKET, PATH] = COLORS.keys()
/** Added to a color, marks the faces that carry a mask or noise pattern. */
const MARKED = 0.25

/** What a mesh's shader draws on top of its color. 0 to 5 are the devices' mask patterns. */
const PLAIN = -1
const NOISE = 6
const GLYPH = 7
const SHADOW = 8

const HALF_PI = Math.PI / 2
const TURN = Math.PI / 6
const HOLD_STILL = 3
const SPIN_SPEED = (2 * Math.PI) / 90
const SWAP_TIME = 0.25
const GLIDE_TIME = 0.35
const DRAG_THRESHOLD = 8
const LATE_FRAME = 50

const vertexShader = `
attribute vec2 tone;uniform vec3 pal[7];uniform vec4 arc;varying vec3 vC;varying vec2 vP;varying vec2 vU;varying float vF;
void main(){vF=fract(tone.x);vec3 p=position;vC=pal[int(tone.x)]*(1.-tone.y);vU=uv;vP=p.xy;
if(arc.y>0.){float a=arc.x+(uv.x-.5)*2.*arc.y,r=mix(arc.z,arc.w,uv.y);p=vec3(cos(a)*r,0.,sin(a)*r);vP=vec2(a*(arc.z+arc.w)*.5,r);}
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`

const fragmentShader = `
uniform vec3 pal[7];uniform sampler2D map;uniform float kind,amt,alpha,cell;uniform int ink;varying vec3 vC;varying vec2 vP;varying vec2 vU;varying float vF;
void main(){float m=0.,o=alpha;vec2 q=vP/5.5,f=fract(q);
if(kind>7.5)o*=.18*(1.-smoothstep(.3,1.,length(vU-.5)*2.));
else if(kind>6.5)o*=texture2D(map,vec2((vU.x+cell)/8.,vU.y)).a;
else if(kind>5.5)m=step(.6,fract(sin(dot(floor(vP/2.2)+cell*7.,vec2(12.99,78.23)))*43758.5));
else if(kind>4.5)m=step(.5,f.y);
else if(kind>3.5)m=abs(step(.5,f.x)-step(.5,f.y));
else if(kind>2.5)m=step(.5,f.x);
else if(kind>1.5)m=max(step(.74,f.x),step(.74,f.y));
else if(kind>.5)m=step(length(f-.5),.32);
else if(kind>-.5)m=step(.5,fract((vP.x+vP.y)/6.));
gl_FragColor=vec4(kind>7.5?vec3(0):mix(vC,pal[ink],m*amt*step(.2,vF)),o);if(o<.01)discard;}`

type Point = [x: number, y: number]
type Outline = (inset: number) => Point[]
/** One contour of a solid: how far in, how high, which color, and how much the side facing away darkens. */
type Ring = [inset: number, height: number, color: number, shade?: number]

const circle: Outline = (radius) =>
  Array.from({ length: 73 }, (_, i) => [Math.cos((i * Math.PI) / 36) * radius, Math.sin((i * Math.PI) / 36) * radius])

const rounded = (w: number, h: number, r: number): Outline => (inset) => {
  const corner = Math.max(0.1, r - inset)
  const points = Array.from({ length: 28 }, (_, i): Point => {
    const quarter = Math.floor(i / 7)
    const angle = (quarter + (i % 7) / 6) * HALF_PI
    return [
      (quarter === 0 || quarter === 3 ? 1 : -1) * (w / 2 - r) + Math.cos(angle) * corner,
      (quarter < 2 ? 1 : -1) * (h / 2 - r) + Math.sin(angle) * corner,
    ]
  })
  return [...points, points[0]]
}

function geometry(position: number[], tone: number[], uv: number[] = new Array<number>((position.length / 3) * 2).fill(0)) {
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
  g.setAttribute('tone', new BufferAttribute(new Float32Array(tone), 2))
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
  return g
}

function solid(outline: Outline, rings: Ring[]) {
  const position: number[] = []
  const tone: number[] = []
  const put = ([x, y]: Point, z: number, color: number, shade: number) => {
    position.push(x, y, z)
    tone.push(color, shade)
  }
  rings.forEach(([inset, z, color, shade = 0], k) => {
    const ring = outline(inset)
    const below = rings[k - 1]
    const base = below && outline(below[0])
    for (let i = 0; i < ring.length - 1; i++) {
      if (base) {
        const dark = shade * (0.6 + 0.4 * Math.sin((i / ring.length) * 2 * Math.PI + 2.4))
        put(base[i], below[1], color, dark)
        put(base[i + 1], below[1], color, dark)
        put(ring[i + 1], z, color, dark)
        put(base[i], below[1], color, dark)
        put(ring[i + 1], z, color, dark)
        put(ring[i], z, color, dark)
      }
      if (k === rings.length - 1) for (const p of [[0, 0] as Point, ring[i], ring[i + 1]]) put(p, z, color, 0)
    }
  })
  return geometry(position, tone)
}

const flat = (points: Point[], color: number) =>
  geometry(points.flatMap(([x, z]) => [x, 0, z]), points.flatMap(() => [color, 0]))

const QUAD: Point[] = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]

const quad = (size: number, color: number) =>
  geometry(QUAD.flatMap(([u, v]) => [(u - 0.5) * size, (v - 0.5) * size, 0]), QUAD.flatMap(() => [color, 0]), QUAD.flat())

/** A ribbon with no shape of its own. The vertex shader bends it into a ring segment. */
function ribbon(color: number) {
  const steps = 32
  const uv = Array.from({ length: steps }, (_, i) => QUAD.map(([u, v]): Point => [(i + u) / steps, v])).flat()
  return geometry(uv.flatMap(() => [0, 0, 0]), uv.flatMap(() => [color, 0]), uv.flat())
}

function glyphTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128 * GLYPH_NAMES.length
  canvas.height = 128
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No 2D canvas to draw the icons on')
  GLYPH_NAMES.forEach((name, i) => {
    context.setTransform(5, 0, 0, 5, i * 128 + 4, 4)
    context.fill(new Path2D(GLYPHS[name]), 'evenodd')
  })
  return new CanvasTexture(canvas)
}

function makeMaterial(palette: { value: Color[] }, map: CanvasTexture, kind: number) {
  const uniforms = {
    pal: palette,
    map: { value: map },
    kind: { value: kind },
    amt: { value: 1 },
    alpha: { value: 1 },
    cell: { value: 0 },
    ink: { value: SLAB },
    arc: { value: [0, 0, 0, 0] },
  }
  const material = new ShaderMaterial({ vertexShader, fragmentShader, transparent: true, depthWrite: kind < GLYPH, uniforms })
  return Object.assign(material, { uniforms })
}
type Part = Mesh<BufferGeometry, ReturnType<typeof makeMaterial>>

/** Fully see-through parts are skipped, and half see-through ones don't block what is behind them. */
function fade(part: Part, alpha: number) {
  part.visible = alpha > 0.01
  part.material.uniforms.alpha.value = alpha
  part.material.depthWrite = alpha >= 1 && part.material.uniforms.kind.value < GLYPH
}

/** Adds the meshes for one layout to the scene. */
function build(scene: Scene, l: Layout, palette: { value: Color[] }, map: CanvasTexture) {
  const add = (geo: BufferGeometry, kind = PLAIN, parent: Object3D = scene, order = 0): Part => {
    const mesh = new Mesh(geo, makeMaterial(palette, map, kind))
    mesh.frustumCulled = false
    mesh.renderOrder = order
    parent.add(mesh)
    return mesh
  }
  const addFlat = (points: Point[], color: number, parent: Object3D, order: number, height: number) => {
    const mesh = add(flat(points, color), PLAIN, parent, order)
    mesh.material.side = DoubleSide
    mesh.position.y = height
  }

  const ring = new Group()
  scene.add(ring)
  const { arrow, lane, packet: p, deviceWidth: w, deviceHeight: h } = l
  const tip = l.trayOuter + 4
  const lanes: Point[] = []
  const heads: Point[] = []
  for (let i = 0; i < DEVICES; i++) {
    const angle = angleOf(i, 0)
    const at = (r: number, side: number): Point =>
      [r * Math.cos(angle) - side * Math.sin(angle), r * Math.sin(angle) + side * Math.cos(angle)]
    for (const side of [lane, -lane]) {
      const [a, b, c, d] = [at(tip, side - 0.9), at(l.radius, side - 0.9), at(l.radius, side + 0.9), at(tip, side + 0.9)]
      lanes.push(a, b, c, a, c, d)
    }
    heads.push(at(tip, lane), at(tip + arrow * 2, lane + arrow), at(tip + arrow * 2, lane - arrow))
  }
  addFlat(lanes, PATH, ring, 1, 0.5)
  addFlat(heads, PACKET, ring, 1, 0.7)

  add(quad(l.trayOuter * 2.7, 0), SHADOW).rotation.x = -HALF_PI
  add(solid(circle, [
    [l.trayOuter, 0, OUTLINE], [l.trayOuter, 7, OUTLINE, 0.2], [l.trayOuter - 1.5, 7.2, OUTLINE],
    [l.hub, 7.2, SLAB], [l.hub, 14, HUB, 0.25], [l.hub - 3, l.hubTop, RIM], [l.hub - 3.1, l.hubTop, HUB],
  ]), PLAIN, scene, 2).rotation.x = -HALF_PI

  const corner = l.wide ? 7 : 6
  const deviceShape = solid(rounded(w, h, corner), [[0, -7, OUTLINE], [0, 0, OUTLINE, 0.22], [1.5, 0.5, OUTLINE], [1.6, 0.5, SLAB]])
  const haloShape = solid(rounded(w + 9, h + 9, corner + 4), [[0, 0, PACKET]])
  const notchShape = solid(rounded(l.wide ? 14 : 10, 2, 0.9), [[0, 0, OUTLINE]])
  const updateShape = solid(rounded(p + 3, p + 3, 4), [
    [0, -4, SLAB], [0, 0, SLAB], [1.5, 0, SLAB], [1.6, 0, PACKET], [3.4, 0, PACKET], [3.5, 0, PACKET + MARKED],
  ])
  const sharedShape = solid(rounded(p, p, 3), [[0, -4, PACKET], [0, 0, PACKET, 0.3], [2, 0, PACKET], [2.1, 0, GROUND + MARKED]])

  const leaning = (parent: Object3D = scene) => {
    const group = new Group()
    group.rotation.x = -LEAN
    parent.add(group)
    return group
  }
  const makeTile = (shape: BufferGeometry) => {
    const group = leaning()
    return { group, tile: add(shape, PLAIN, group, 6) }
  }
  const makeMarkedTile = (shape: BufferGeometry, name: GlyphName, color: number) => {
    const { group, tile } = makeTile(shape)
    const glyph = add(quad(p * 0.72, color), GLYPH, group, 7)
    glyph.position.z = 0.8
    glyph.material.uniforms.cell.value = GLYPH_NAMES.indexOf(name)
    return { group, tile, glyph }
  }

  const devices = Array.from({ length: DEVICES }, (_, i) => {
    const device = leaning()
    const halo = add(haloShape, PLAIN, device, 3)
    halo.position.z = -7.5
    add(deviceShape, PLAIN, device, 4)
    const garment = add(quad(l.glyph * 1.06, PACKET), GLYPH, device, 5)
    garment.material.uniforms.cell.value = i
    garment.position.z = 1.2
    add(notchShape, PLAIN, device, 5).position.set(0, h / 2 - (l.wide ? 7 : 5), 1.2)

    const shadow = add(quad(w * 1.9, 0), SHADOW, scene, 1)
    shadow.rotation.x = -HALF_PI

    const arrowOut = new Group()
    scene.add(arrowOut)
    addFlat([[0, 0], [-arrow * 2, -arrow], [-arrow * 2, arrow]], PACKET, arrowOut, 2, 0.7)
    addFlat([[-3.2, 0], [-arrow * 2 + 1.5, -arrow + 2.3], [-arrow * 2 + 1.5, arrow - 2.3]], GROUND, arrowOut, 2, 0.9)

    const segment = add(ribbon(PACKET + MARKED), PLAIN, ring, 3)
    segment.material.side = DoubleSide
    segment.position.y = l.trayTop

    const update = makeMarkedTile(updateShape, 'lock', SLAB)
    update.tile.material.uniforms.cell.value = segment.material.uniforms.cell.value = i
    const shared = makeTile(sharedShape)
    const { ink, amt, cell } = shared.tile.material.uniforms
    ink.value = PACKET
    amt.value = SHARED_NOISE_STRENGTH
    cell.value = SHARED_NOISE_SEED
    return { device, halo, shadow, arrowOut, segment, update, shared }
  })

  return {
    ring,
    devices,
    sealed: makeMarkedTile(updateShape, 'lock', SLAB),
    opened: makeMarkedTile(sharedShape, 'unlocked', PACKET),
  }
}

function clear(scene: Scene) {
  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.geometry.dispose()
    object.material.dispose()
  })
  scene.clear()
}

export function createScene(stage: HTMLElement, { method, paused, pose, onLost }: SceneOptions): SceneHandle {
  // The palette is already in screen colors, so nothing should convert it.
  ColorManagement.enabled = false
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.outputColorSpace = LinearSRGBColorSpace
  const canvas = renderer.domElement
  stage.append(canvas)

  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, -2000, 2000)
  const map = glyphTexture()
  const readPalette = () => {
    const style = getComputedStyle(stage)
    return COLORS.map((name) => new Color(style.getPropertyValue(`--fl-${name}`).trim()))
  }
  const palette = { value: readPalette() }

  const measure = () => layout(stage.clientWidth, stage.clientHeight)
  let l = measure()
  let parts = build(scene, l, palette, map)
  let time = pose.time ?? STILL_TIME[method]
  let azimuth = pose.azimuth ?? l.azimuth
  let spinning = pose.spinning
  let visible = false
  let disposed = false

  /** 0 to 1 through a method change. The old method fades out, then the new one fades in. */
  let swap = 1
  let nextMethod: MethodId | null = null
  let glide = { progress: 1, speed: 0 }
  let turning = { progress: 1, from: 0, to: 0 }
  let drag: { id: number; startX: number; startY: number; x: number; time: number; turning: boolean } | null = null
  let repainting = false

  let request = 0
  let lastDraw = 0
  let shownFor = 0
  let slowFrames = 0
  let sharpest = 2
  let sharpness = 0

  function fitCanvas() {
    sharpness = Math.min(sharpest, devicePixelRatio)
    renderer.setPixelRatio(sharpness)
    renderer.setSize(l.width, l.height)
    camera.left = -l.width / 2
    camera.right = l.width / 2
    camera.top = l.height / 2
    camera.bottom = -l.height / 2
    camera.position.set(0, l.sin * 500, l.cos * 500)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }

  function draw() {
    const f = frame(time, method)
    const dim = swap < 1 ? Math.abs(1 - swap * 2) : 1
    const standing = (l.deviceHeight / 2) * Math.cos(LEAN) + 2
    const behind = (standing * l.cos) / l.sin
    // Moves tiles toward the camera, which changes what they cover but not where they appear.
    const lift = (object: Object3D, x: number, y: number, z: number, by: number) =>
      object.position.set(x, y + by * l.sin, z + by * l.cos)
    const resultZ = l.resultDrop / l.sin

    parts.ring.rotation.y = -azimuth
    parts.devices.forEach((part, i) => {
      const d = f.devices[i]
      const angle = angleOf(i, azimuth)
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)

      part.device.position.set(l.radius * cos, standing, l.radius * sin + behind)
      part.shadow.position.set(l.radius * cos, 0.3, l.radius * sin + behind + 8)
      fade(part.halo, d.noise * 0.16 * dim)
      const edge = deviceEdge(l, angle)
      part.arrowOut.position.set(edge * cos + l.lane * sin, 0, edge * sin - l.lane * cos)
      part.arrowOut.rotation.y = -angle

      const pattern = method === 'sa' ? i : method === 'dp' ? NOISE : PLAIN
      const { update, segment, shared } = part
      for (const mesh of [update.tile, segment]) {
        mesh.material.uniforms.kind.value = pattern
        mesh.material.uniforms.amt.value = 1 - f.unmasked
      }
      const r = updateRadius(l, angle, d.travel)
      const side = l.lane * laneShare(1 - d.travel)
      const pull = 1 - GATHER_REACH * f.gathered
      const height = l.trayTop * d.travel
      lift(
        update.group,
        (r * cos - side * sin) * pull,
        l.hubTop + (height - l.hubTop) * pull,
        resultZ + (r * sin + side * cos - resultZ) * pull,
        160,
      )
      const size = d.formed * (method === 'he' ? 1 - f.gathered : 1 - d.docked * 0.6)
      update.group.scale.setScalar(Math.max(0.01, size))
      const there = size > 0.01 ? dim * (method === 'he' ? 1 : 1 - d.docked) : 0
      fade(update.tile, there)
      fade(update.glyph, method === 'he' ? there : 0)

      const half = segmentHalfAngle(d.docked, f.joined)
      segment.material.uniforms.arc.value = [angleOf(i, 0), Math.max(0.001, half), l.trayInner + 2, l.trayOuter - 3.5]
      fade(segment, d.docked > 0 ? dim * f.remains * (1 - f.gathered) : 0)

      const back = ease(d.back ?? 0)
      const out = sharedRadius(l, angle, back)
      const outSide = -l.lane * laneShare(back)
      lift(shared.group, out * cos - outSide * sin, 0, out * sin + outSide * cos, 220)
      shared.tile.material.uniforms.kind.value = method === 'dp' ? NOISE : PLAIN
      fade(shared.tile, d.back === null ? 0 : dim * Math.min(1, d.back * 6))
    })

    for (const [tile, alpha] of [[parts.sealed, f.sealed * (1 - f.opened)], [parts.opened, f.opened]] as const) {
      lift(tile.group, 0, l.hubTop, resultZ, 160)
      tile.group.scale.setScalar(RESULT_SCALE)
      fade(tile.tile, alpha * f.remains * dim)
      fade(tile.glyph, alpha * f.remains * dim)
    }
    renderer.render(scene, camera)
  }

  /**
   * Drops to a lower resolution for good if frames keep arriving late. Some phones cap every page
   * at 30 frames a second to save power, so that pace doesn't count as late.
   */
  function watchSpeed(gap: number) {
    if (sharpness > 1) {
      slowFrames = gap > LATE_FRAME ? slowFrames + 1 : Math.max(0, slowFrames - 1)
      if (slowFrames > 20) {
        sharpest = 1
        fitCanvas()
      }
    }
  }

  function step(now: number) {
    request = 0
    if (disposed || !visible || document.hidden) return
    const gap = lastDraw ? now - lastDraw : 33
    const handled = Boolean(drag?.turning) || glide.progress < 1 || turning.progress < 1
    // 30 frames a second are enough unless something is responding to the visitor.
    if (!handled && !repainting && swap >= 1 && gap < 30) {
      request = requestAnimationFrame(step)
      return
    }
    lastDraw = now
    watchSpeed(gap)
    const seconds = Math.min(0.1, gap / 1000)

    if (!paused) {
      shownFor += seconds
      time = (time + seconds) % phases(method).period
      if (spinning && l.wide && !drag && shownFor > HOLD_STILL) azimuth += seconds * SPIN_SPEED
    }
    if (swap < 1) {
      swap = Math.min(1, swap + seconds / SWAP_TIME)
      if (swap >= 0.5 && nextMethod) {
        method = nextMethod
        nextMethod = null
        time = paused ? STILL_TIME[method] : 0
      }
    }
    if (glide.progress < 1) {
      glide.progress = Math.min(1, glide.progress + seconds / GLIDE_TIME)
      azimuth += glide.speed * seconds * (1 - glide.progress) ** 2
    }
    if (turning.progress < 1) {
      turning.progress = Math.min(1, turning.progress + seconds / GLIDE_TIME)
      azimuth = turning.from + (turning.to - turning.from) * ease(turning.progress)
    }
    if (repainting) {
      // A theme change fades the site's color variables, so keep reading them until it ends.
      repainting = document.documentElement.getAnimations().length > 0
      palette.value = readPalette()
    }
    draw()
    if (!paused || handled || swap < 1 || repainting) request = requestAnimationFrame(step)
  }

  function wake() {
    if (request || disposed || !visible || document.hidden) return
    lastDraw = 0
    request = requestAnimationFrame(step)
  }

  function resize() {
    if (!stage.clientWidth) return
    const next = measure()
    const sameSize = next.width === l.width && next.height === l.height
    if (sameSize && Math.min(sharpest, devicePixelRatio) === sharpness) return
    if (!sameSize) {
      if (next.wide !== l.wide) azimuth = next.azimuth
      l = next
      clear(scene)
      parts = build(scene, l, palette, map)
    }
    fitCanvas()
    draw()
  }

  const repaint = () => {
    repainting = true
    wake()
  }
  const release = () => {
    drag = null
    canvas.style.cursor = ''
    wake()
  }
  const stopMoving = () => {
    glide.progress = turning.progress = 1
  }

  const listeners = new AbortController()
  const { signal } = listeners
  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button) return
    const { pointerId: id, clientX: x, clientY: y, timeStamp } = event
    drag = { id, startX: x, startY: y, x, time: timeStamp, turning: false }
  }, { signal })
  canvas.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return
    if (event.pointerType === 'mouse' && !(event.buttons & 1)) return release()
    if (!drag.turning) {
      const across = Math.abs(event.clientX - drag.startX)
      if (across < DRAG_THRESHOLD || across < Math.abs(event.clientY - drag.startY)) return
      drag.turning = true
      drag.x = event.clientX
      spinning = false
      stopMoving()
      glide.speed = 0
      canvas.setPointerCapture(event.pointerId)
      canvas.style.cursor = 'grabbing'
    }
    const moved = (drag.x - event.clientX) / l.radius
    azimuth += moved
    glide.speed = glide.speed * 0.6 + (moved / Math.max(0.004, (event.timeStamp - drag.time) / 1000)) * 0.4
    drag.x = event.clientX
    drag.time = event.timeStamp
    wake()
  }, { signal })
  window.addEventListener('pointerup', (event) => {
    if (drag?.id !== event.pointerId) return
    if (drag.turning && !paused && event.timeStamp - drag.time < 60) {
      glide = { progress: 0, speed: Math.max(-4, Math.min(4, glide.speed)) }
    }
    release()
  }, { signal })
  window.addEventListener('pointercancel', (event) => {
    if (drag?.id === event.pointerId) release()
  }, { signal })
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    onLost()
  }, { signal })
  document.addEventListener('visibilitychange', wake, { signal })
  window.matchMedia('(forced-colors: active)').addEventListener('change', repaint, { signal })
  window.addEventListener('resize', resize, { signal })
  const stageSize = new ResizeObserver(resize)
  stageSize.observe(stage)
  const theme = new MutationObserver(repaint)
  theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })

  fitCanvas()
  draw()

  return {
    pose: () => ({ time, azimuth: turning.progress < 1 ? turning.to : azimuth, spinning }),
    setVisible(next) {
      visible = next
      if (visible) repaint()
    },
    setMethod(next) {
      if (next === (nextMethod ?? method)) return
      nextMethod = next
      // Changing again halfway turns the fade around instead of flashing the old method.
      if (swap >= 0.5) swap = 1 - swap
      wake()
    },
    setPaused(next) {
      paused = next
      if (!paused) spinning = true
      glide.progress = 1
      wake()
    },
    turn(direction) {
      const from = turning.progress < 1 ? turning.to : azimuth
      turning = { progress: 0, from: azimuth, to: from + direction * TURN }
      glide.progress = 1
      spinning = false
      wake()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(request)
      listeners.abort()
      stageSize.disconnect()
      theme.disconnect()
      clear(scene)
      map.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
