import {
  AdditiveBlending,
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NormalBlending,
  OctahedronGeometry,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  QuadraticBezierCurve3,
  Raycaster,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Curve,
  type Material,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { RecordType } from '@/data/types'
import { storyOf, type GraphModel, type GraphNode } from './model'
import type { StagePalette } from './palette'

const FOV = 38
const HOME = { yaw: -0.3, pitch: 0.2 }
const FLOW_MS = 5000 // moving dots on a lit story settle within five seconds (WCAG 2.2.2)

interface Fade {
  set: (opacity: number) => void
  /** Records this belongs to: it stays bright when all of them are part of the lit story. */
  owners: string[]
  now: number
}

interface SceneOptions {
  onHover: (id: string | null) => void
  onPick: (id: string | null) => void
}

function glowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,0.85)')
  g.addColorStop(0.25, 'rgba(255,255,255,0.32)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new CanvasTexture(canvas)
}

/** The same shape a record has everywhere else (Figure 1), in 3D: never colour alone (AX-02). */
function coreGeometry(type: RecordType): BufferGeometry {
  switch (type) {
    case 'rx':
      return new SphereGeometry(0.25, 40, 28)
    case 'lab':
      return new BoxGeometry(0.4, 0.4, 0.4)
    case 'stay':
      return new OctahedronGeometry(0.33)
    case 'vax':
      return new ConeGeometry(0.31, 0.5, 4)
    case 'visit':
      return new TorusGeometry(0.22, 0.07, 18, 44)
  }
}

/** A glass bubble: clear in the middle, coloured at the rim. */
function bubbleMaterial(color: string, dark: boolean) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uColor: { value: new Color(color) }, uOpacity: { value: 1 }, uFill: { value: dark ? 0.07 : 0.09 }, uRim: { value: dark ? 0.62 : 0.55 } },
    vertexShader: `
      varying vec3 vNormal; varying vec3 vView;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal); vView = normalize(-p.xyz);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uOpacity; uniform float uFill; uniform float uRim;
      varying vec3 vNormal; varying vec3 vView;
      void main() {
        float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.4);
        gl_FragColor = vec4(uColor, (uFill + rim * uRim) * uOpacity);
        #include <colorspace_fragment>
      }`,
  })
}

/** Evenly spread points on a sphere, for the contents of a bubble. */
function spread(i: number, n: number, radius: number) {
  const y = n === 1 ? 0.55 : 1 - ((i + 0.5) / n) * 2
  const r = Math.sqrt(Math.max(0, 1 - y * y))
  const a = i * 2.39996 + 0.7
  return new Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(radius)
}

/** Dashes along a curve, as solid little tubes that keep their width at any zoom. */
function dashes(curve: Curve<Vector3>, radius: number) {
  const n = Math.max(6, Math.round(curve.getLength() / 0.2))
  const parts = Array.from({ length: n }, (_, i) => {
    const piece = new CatmullRomCurve3([0, 0.5, 1].map((k) => curve.getPoint((i + k * 0.58) / n)))
    return new TubeGeometry(piece, 3, radius, 8)
  })
  const merged = mergeGeometries(parts)
  for (const part of parts) part.dispose()
  return merged
}

/** Throws when the browser has no usable WebGL 2; the page then shows the list instead. */
export function mountGraph(host: HTMLElement, options: SceneOptions) {
  const canvas = document.createElement('canvas')
  canvas.className = 'absolute inset-0 size-full'
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) throw new Error('WebGL 2 is not available.')
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setClearColor(0, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  host.prepend(canvas)

  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 120)
  const ambient = new AmbientLight(0xffffff, 0.75)
  const key = new DirectionalLight(0xffffff, 2.4)
  key.position.set(-4, 7, 8)
  const rim = new DirectionalLight(0x9be5d3, 1.5)
  rim.position.set(6, -3, -6)
  scene.add(ambient, key, rim)
  const glow = glowTexture()
  const raycaster = new Raycaster()

  let root = new Group()
  let model: GraphModel = { nodes: [], links: [], threads: [], today: [0, 0, 0] }
  let fades: Fade[] = []
  let bubbles: Mesh[] = []
  let cores: Mesh[] = []
  const groups = new Map<string, { group: Group; node: GraphNode; born: number; isNew: boolean; scale: number }>()
  const anchors = new Map<string, { group: Group; local: Vector3 }>()
  const SIDES = {
    above: { x: 0, y: 1, shift: '-50%, -100%' },
    below: { x: 0, y: -1, shift: '-50%, 0' },
    left: { x: -1, y: 0, shift: '-100%, -50%' },
    right: { x: 1, y: 0, shift: '0, -50%' },
  }
  let ripples: { mesh: Mesh<RingGeometry, MeshBasicMaterial>; start: number }[] = []
  let flows: { dots: Mesh[]; curve: Curve<Vector3>; owners: string[] }[] = []

  let width = 0
  let height = 0
  let raf = 0
  let last = 0
  let reduced = false
  let spinning = false
  let lit: Set<string> | null = null
  let picked: string | null = null
  let flowStart = -Infinity
  const view = { ...HOME, distance: 14, target: new Vector3() }
  const goal = { ...HOME, distance: 14, target: new Vector3() }
  const home = new Vector3()
  let fitDistance = 14

  function wake() {
    if (raf || !width || !height || document.hidden) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }

  function clear() {
    scene.remove(root)
    root.traverse((object) => {
      if (object instanceof Sprite) object.material.dispose()
      else if (object instanceof Mesh || object instanceof Line || object instanceof Points) {
        const { geometry, material } = object as Mesh<BufferGeometry, Material>
        geometry.dispose()
        material.dispose()
      }
    })
    root = new Group()
    fades = []
    bubbles = []
    cores = []
    ripples = []
    flows = []
    groups.clear()
    anchors.clear()
  }

  function addFade(material: Material, base: number, owners: string[]) {
    material.transparent = true
    const set = (o: number) => {
      if (material instanceof ShaderMaterial) material.uniforms.uOpacity.value = base * o
      else material.opacity = base * o
    }
    set(1)
    fades.push({ set, owners, now: 1 })
  }

  function putCamera(yaw: number, pitch: number, distance: number, target: Vector3) {
    camera.position
      .set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
      .multiplyScalar(distance)
      .add(target)
    camera.lookAt(target)
    camera.updateMatrixWorld()
  }

  /**
   * How far back the camera has to be to see everything, and what to look at. It measures the bubbles
   * and labels as they land on screen, since the angled view brings one end of the timeline closer.
   */
  function fit() {
    if (!model.nodes.length || !height) return
    const t = Math.tan((FOV * Math.PI) / 360)
    // Room for a label beside a bubble; on the narrowest phones it may overlap its bubble a little instead.
    const beside = Math.min(88, width * 0.2)
    const at = new Vector3()
    const right = new Vector3()
    const up = new Vector3()
    const measure = (distance: number) => {
      putCamera(HOME.yaw, HOME.pitch, distance, home)
      const box = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity }
      const include = (position: [number, number, number], radius: number, side?: GraphNode['labelSide']) => {
        const pixels = (radius * height) / (2 * t * at.set(...position).distanceTo(camera.position))
        at.project(camera)
        const x = ((at.x + 1) / 2) * width
        const y = ((1 - at.y) / 2) * height
        box.left = Math.min(box.left, x - pixels - (side === 'left' ? beside : 0))
        box.right = Math.max(box.right, x + pixels + (side === 'right' ? beside : 0))
        box.top = Math.min(box.top, y - pixels - (side === 'above' ? 46 : 0))
        box.bottom = Math.max(box.bottom, y + pixels + (side === 'below' ? 46 : 0))
      }
      for (const node of model.nodes) include(node.position, node.radius, node.labelSide)
      include(model.today, 0.2, 'below')
      return box
    }
    // Clear of the buttons above and the hint below.
    const room = { left: 14, right: width - 14, top: 60, bottom: height - 60 }
    const roomX = Math.max(room.right - room.left, width * 0.5)
    const roomY = Math.max(room.bottom - room.top, height * 0.5)
    home.set(0, 0, 0)
    fitDistance = 12
    for (let i = 0; i < 12; i++) {
      const box = measure(fitDistance)
      const grow = Math.max((box.right - box.left) / roomX, (box.bottom - box.top) / roomY)
      const perPixel = (2 * t * fitDistance) / height
      right.set(1, 0, 0).applyQuaternion(camera.quaternion)
      up.set(0, 1, 0).applyQuaternion(camera.quaternion)
      home
        .addScaledVector(right, ((box.left + box.right - room.left - room.right) / 2) * perPixel)
        .addScaledVector(up, ((room.top + room.bottom - box.top - box.bottom) / 2) * perPixel)
      fitDistance = Math.min(Math.max(fitDistance * (1 + (grow - 1) * 0.8), 7), 60)
    }
  }

  /** Where the camera wants to be: the whole timeline, or close to the chosen record. */
  function aim() {
    const chosen = picked ? groups.get(picked) : undefined
    if (chosen) {
      goal.target.set(...chosen.node.position)
      goal.distance = Math.min(fitDistance * 0.8, 7.4 * Math.max(1, (1.15 * height) / width))
    } else {
      goal.target.copy(home)
      goal.distance = fitDistance
    }
  }

  function build(next: GraphModel, palette: StagePalette, newId: string | null) {
    clear()
    model = next
    const now = performance.now()
    const { dark } = palette
    // On a light stage the shapes are lit and shaded; on a dark one they also glow.
    ambient.intensity = dark ? 0.75 : 1.7
    key.intensity = dark ? 2.4 : 2.1

    next.nodes.forEach((node, i) => {
      const group = new Group()
      group.position.set(...node.position)
      const color = palette.record[node.type]
      const owners = [node.id]
      const isNew = node.id === newId

      const coreMaterial = new MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: dark ? 0.42 : 0.12,
        roughness: 0.28,
        metalness: 0.08,
      })
      const core = new Mesh(coreGeometry(node.type), coreMaterial)
      if (node.type === 'lab') core.rotation.set(0.35, 0.6, 0)
      if (node.type === 'vax') core.rotation.y = 0.5
      core.userData.id = node.id
      cores.push(core)
      const halo = new Sprite(new SpriteMaterial({ map: glow, color, blending: dark ? AdditiveBlending : NormalBlending, depthWrite: false }))
      halo.scale.setScalar(1.35)
      const glass = bubbleMaterial(color, dark)
      const bubble = new Mesh(new SphereGeometry(node.radius, 48, 32), glass)
      bubble.userData.id = node.id
      bubbles.push(bubble)
      group.add(core, halo, bubble)
      addFade(coreMaterial, 1, owners)
      addFade(halo.material, dark ? 0.55 : 0.34, owners)
      addFade(glass, 1, owners)

      node.items.forEach((item, k) => {
        const at = spread(k, node.items.length, node.radius * 0.74)
        const tint = item.flagged ? palette.flagged : palette.ink
        const material = new MeshStandardMaterial({
          color: tint,
          emissive: tint,
          emissiveIntensity: dark ? (item.flagged ? 0.55 : 0.25) : 0.15,
          roughness: 0.4,
        })
        const shape =
          item.kind === 'medicine'
            ? new CapsuleGeometry(0.04, 0.085, 6, 14)
            : new SphereGeometry(item.flagged ? 0.068 : 0.05, 18, 14)
        const dot = new Mesh(shape, material)
        dot.position.copy(at)
        dot.rotation.set(0.4, 0, 0.9 + k)
        const thin = new LineBasicMaterial({ color: tint })
        group.add(dot, new Line(new BufferGeometry().setFromPoints([new Vector3(), at]), thin))
        addFade(material, 1, owners)
        addFade(thin, dark ? 0.32 : 0.5, owners)
        anchors.set(item.id, { group, local: at })
      })

      if (isNew) {
        for (let k = 0; k < 3; k++) {
          const mesh = new Mesh(
            new RingGeometry(node.radius * 0.98, node.radius * 1.03, 64),
            new MeshBasicMaterial({ color: palette.accent, transparent: true, opacity: 0, depthWrite: false }),
          )
          group.add(mesh)
          ripples.push({ mesh, start: now + 1100 + k * 900 })
        }
      }
      groups.set(node.id, { group, node, born: now + (isNew ? 900 : i * 70), isNew, scale: 1 })
      const side = SIDES[node.labelSide]
      anchors.set(node.id, { group, local: new Vector3(side.x, side.y).multiplyScalar(node.radius + 0.06) })
      root.add(group)
    })

    // Time itself: one thread through every record, oldest to today.
    const path = [...next.nodes.map((n) => new Vector3(...n.position)), new Vector3(...next.today)]
    if (path.length > 1) {
      const time = new CatmullRomCurve3(path, false, 'catmullrom', 0.45)
      const material = new MeshBasicMaterial({ color: palette.quiet, depthWrite: false })
      root.add(new Mesh(new TubeGeometry(time, path.length * 24, 0.013, 8), material))
      addFade(material, 0.5, [])
    }

    const today = new Group()
    today.position.set(...next.today)
    today.add(
      new Mesh(new TorusGeometry(0.17, 0.022, 12, 48), new MeshBasicMaterial({ color: palette.accent })),
      new Mesh(new SphereGeometry(0.06, 18, 14), new MeshBasicMaterial({ color: palette.accent })),
    )
    root.add(today)
    anchors.set('today', { group: today, local: new Vector3(0, -0.24, 0) })

    for (const link of next.links) {
      const a = new Vector3(...groups.get(link.from)!.node.position)
      const b = new Vector3(...groups.get(link.to)!.node.position)
      const top = a
        .clone()
        .add(b)
        .multiplyScalar(0.5)
        .add(new Vector3(0, 0, 1.15 + a.distanceTo(b) * 0.2))
      const curve = new QuadraticBezierCurve3(a, top, b)
      const material = new MeshBasicMaterial({ color: palette.accent })
      const owners = [link.from, link.to]
      root.add(new Mesh(dashes(curve, 0.023), material))
      addFade(material, 0.92, owners)
      const dots = Array.from({ length: 3 }, () => {
        const dot = new Mesh(new SphereGeometry(0.055, 14, 10), new MeshBasicMaterial({ color: dark ? '#ffffff' : palette.ink }))
        dot.visible = false
        root.add(dot)
        return dot
      })
      flows.push({ dots, curve, owners })
    }

    for (const { from, to } of next.threads) {
      const ends = [from, to].map((end) => anchors.get(end.item)!.local.clone().add(groups.get(end.node)!.group.position))
      const material = new LineBasicMaterial({ color: palette.record.rx })
      root.add(new Line(new BufferGeometry().setFromPoints(ends), material))
      addFade(material, dark ? 0.34 : 0.45, [from.node, to.node])
    }

    // A quiet field of dots behind it all gives turning its depth.
    const field: number[] = []
    for (let i = 0; i < 260; i++) {
      const a = i * 2.39996
      const r = 5 + Math.sqrt(i) * 1.15
      field.push(Math.cos(a) * r, Math.sin(i * 12.9898) * 7, Math.sin(a) * r)
    }
    root.add(
      new Points(
        new BufferGeometry().setAttribute('position', new Float32BufferAttribute(field, 3)),
        new PointsMaterial({ color: palette.quiet, size: 1.6, sizeAttenuation: false, transparent: true, opacity: dark ? 0.32 : 0.38 }),
      ),
    )
    scene.add(root)
    fit()
    if (picked && !groups.has(picked)) picked = null
    aim()
  }

  const point = new Vector3()
  const up = new Vector3()
  const right = new Vector3()
  function placeLabels() {
    up.set(0, 1, 0).applyQuaternion(camera.quaternion)
    right.set(1, 0, 0).applyQuaternion(camera.quaternion)
    // The labels are ordinary HTML inside the stage: records, what the chosen one holds, and "today".
    for (const el of host.querySelectorAll<HTMLElement>('[data-label]')) {
      const id = el.dataset.label!
      const anchor = anchors.get(id)
      if (!anchor) continue
      const { group, local } = anchor
      const record = groups.get(id)
      const hanging = !!record || id === 'today'
      // A record's label keeps to its side of the bubble on screen, however the scene is turned.
      if (hanging) group.getWorldPosition(point).addScaledVector(up, local.y).addScaledVector(right, local.x)
      else group.localToWorld(point.copy(local))
      const depth = point.distanceTo(camera.position)
      point.project(camera)
      const x = ((point.x + 1) / 2) * width
      const y = ((1 - point.y) / 2) * height
      const side = record?.node.labelSide ?? 'below'
      // Keep a label whole when its record is near the edge, but let it go with a record that has left.
      const before = el.offsetWidth * (side === 'left' ? 1 : side === 'right' ? 0 : 0.5) + 6
      const after = el.offsetWidth - before + 12
      const left = x > -20 && x < width + 20 ? Math.max(Math.min(x, width - after), before) : x
      const shift = hanging ? SIDES[side].shift : '-50%, -135%'
      el.style.transform = `translate3d(${left.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(${shift})`
      el.style.visibility = point.z < 1 ? 'visible' : 'hidden'
      el.style.zIndex = String(Math.max(1, Math.round(1000 - depth * 20)))
    }
  }

  function frame(time: number) {
    raf = 0
    if (!width || !height || document.hidden) return
    const dt = Math.max(0, Math.min((time - last) / 1000, 0.05))
    last = time
    let moving = false
    const ease = reduced ? 1 : 1 - Math.exp(-6.5 * dt)

    if (spinning && !reduced) {
      goal.yaw += dt * 0.28
      moving = true
    }
    for (const k of ['yaw', 'pitch', 'distance'] as const) {
      const gap = goal[k] - view[k]
      view[k] += gap * ease
      if (Math.abs(gap) > 0.0008) moving = true
    }
    if (view.target.distanceToSquared(goal.target) > 1e-6) moving = true
    view.target.lerp(goal.target, ease)
    putCamera(view.yaw, view.pitch, view.distance, view.target)

    for (const fade of fades) {
      const on = !lit || (fade.owners.length > 0 && fade.owners.every((id) => lit!.has(id)))
      const want = on ? 1 : 0.16
      if (Math.abs(want - fade.now) > 0.004) {
        fade.now += (want - fade.now) * (reduced ? 1 : 1 - Math.exp(-11 * dt))
        fade.set(fade.now)
        moving = true
      }
    }

    for (const entry of groups.values()) {
      const age = (time - entry.born) / 1000
      // Spring in, one after another; a record just added lands last and bounces.
      let grown = 1
      if (!reduced && age < 1.4) {
        moving = true
        const t = Math.max(0, age)
        grown = 1 - Math.exp(-(entry.isNew ? 4.2 : 6) * t) * Math.cos((entry.isNew ? 11 : 8) * t)
      }
      const want = entry.node.id === picked ? 1.14 : 1
      if (Math.abs(want - entry.scale) > 0.002) moving = true
      entry.scale += (want - entry.scale) * ease
      entry.group.scale.setScalar(Math.max(0.001, grown) * entry.scale)
    }

    for (const { mesh, start } of ripples) {
      const t = (time - start) / 1100
      mesh.visible = !reduced && t > 0 && t < 1
      if (mesh.visible) {
        mesh.quaternion.copy(camera.quaternion)
        mesh.scale.setScalar(1 + t * 0.7)
        mesh.material.opacity = (1 - t) * 0.8
      }
      if (!reduced && t < 1) moving = true
    }

    const flowing = !reduced && time - flowStart < FLOW_MS
    for (const { dots, curve, owners } of flows) {
      const on = flowing && !!lit && owners.every((id) => lit!.has(id))
      dots.forEach((dot, i) => {
        dot.visible = on
        if (on) curve.getPoint((Math.max(0, time - flowStart) / 1900 + i / dots.length) % 1, dot.position)
      })
      if (on) moving = true
    }

    root.updateMatrixWorld()
    renderer.render(scene, camera)
    placeLabels()
    if (moving) raf = requestAnimationFrame(frame)
  }

  /* ---------- Pointers: drag turns, pinch and Ctrl+wheel zoom, a tap picks ---------- */

  const pointers = new Map<number, { x: number; y: number }>()
  let travelled = 0
  let pinch = 0
  let wheelZoom = false
  let hovered: string | null = null

  function hit(event: PointerEvent): string | null {
    const rect = canvas.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const y = 1 - ((event.clientY - rect.top) / rect.height) * 2
    raycaster.setFromCamera(new Vector2(x, y), camera)
    // A shape wins over the bubbles in front of it.
    const found = raycaster.intersectObjects(cores)[0] ?? raycaster.intersectObjects(bubbles)[0]
    return (found?.object.userData.id as string | undefined) ?? null
  }
  function fingers() {
    const [a, b] = [...pointers.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  function zoomBy(factor: number) {
    goal.distance = Math.min(Math.max(goal.distance * factor, 3.6), fitDistance * 1.5)
    wake()
  }
  function hover(id: string | null) {
    if (id === hovered) return
    hovered = id
    canvas.style.cursor = id ? 'pointer' : 'grab'
    options.onHover(id)
  }
  function release(event: PointerEvent) {
    const known = pointers.delete(event.pointerId)
    // A tap on a label is that button's own click.
    const tapped = known && !pointers.size && travelled < 6 && event.type === 'pointerup'
    if (tapped && event.target === canvas) options.onPick(hit(event))
  }

  const abort = new AbortController()
  const { signal } = abort
  canvas.style.cursor = 'grab'
  // On the whole stage, not just the canvas: on a phone many drags start on a record's label.
  host.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button > 0) return
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (event.target === canvas) canvas.setPointerCapture(event.pointerId)
      if (pointers.size === 1) travelled = 0
      else {
        travelled = 99
        pinch = fingers()
      }
    },
    { signal },
  )
  host.addEventListener(
    'pointermove',
    (event) => {
      const from = pointers.get(event.pointerId)
      if (!from) {
        if (event.pointerType === 'mouse' && event.target === canvas) hover(hit(event))
        return
      }
      const dx = event.clientX - from.x
      const dy = event.clientY - from.y
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (pointers.size === 2) {
        const now = fingers()
        if (pinch > 0 && now > 0) zoomBy(pinch / now)
        pinch = now
        return
      }
      travelled += Math.abs(dx) + Math.abs(dy)
      if (travelled < 6) return
      // From here it is a drag, so a label it started on is not clicked when it ends.
      if (event.target !== canvas && !host.hasPointerCapture(event.pointerId)) host.setPointerCapture(event.pointerId)
      goal.yaw -= dx * 0.0062
      goal.pitch = Math.min(Math.max(goal.pitch + dy * 0.005, -1.25), 1.25)
      wake()
    },
    { signal },
  )
  host.addEventListener('pointerup', release, { signal })
  host.addEventListener('pointercancel', release, { signal })
  canvas.addEventListener('pointerleave', () => hover(null), { signal })
  host.addEventListener(
    'wheel',
    (event) => {
      // In the page, a plain wheel keeps scrolling the page.
      if (!wheelZoom && !event.ctrlKey) return
      event.preventDefault()
      zoomBy(Math.exp(event.deltaY * (event.ctrlKey ? 0.006 : 0.0012)))
    },
    { passive: false, signal },
  )

  function resize() {
    width = host.clientWidth
    height = host.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    fit()
    aim()
    wake()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()
  document.addEventListener('visibilitychange', wake, { signal })
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault(), { signal })
  canvas.addEventListener('webglcontextrestored', wake, { signal })

  return {
    /** `settled` skips the entrance, for a new theme or filter. */
    setModel(next: GraphModel, palette: StagePalette, newId: string | null, settled: boolean) {
      build(next, palette, settled ? null : newId)
      if (settled) for (const entry of groups.values()) entry.born = -Infinity
      else {
        // Arrive with a short swing, or simply be there under reduced motion.
        view.yaw = HOME.yaw - (reduced ? 0 : 0.75)
        view.distance = fitDistance * (reduced ? 1 : 1.25)
        view.target.copy(goal.target)
      }
      wake()
    },
    configure(next: { reduced: boolean; spinning: boolean; wheelZoom: boolean }) {
      ;({ reduced, spinning, wheelZoom } = next)
      host.style.touchAction = wheelZoom ? 'none' : 'pan-y'
      wake()
    },
    /** Lights up the whole story a record belongs to and dims the rest (TL-08). */
    light(id: string | null) {
      const next = id && groups.has(id) ? storyOf(model.links, id) : null
      if (next && (!lit || [...next].some((other) => !lit!.has(other)))) flowStart = performance.now()
      lit = next
      wake()
    },
    pick(id: string | null) {
      if (id === picked) return
      picked = id
      aim()
      wake()
    },
    /** Keeps keyboard focus in view: zoomed in, the camera follows it to its record (WCAG 2.4.11). */
    follow(id: string) {
      const entry = groups.get(id)
      if (!entry || goal.distance > fitDistance * 0.95) return
      goal.target.set(...entry.node.position)
      wake()
    },
    zoomBy,
    reset() {
      picked = null
      // Back the short way round, however many turns it has made.
      view.yaw = HOME.yaw + Math.atan2(Math.sin(view.yaw - HOME.yaw), Math.cos(view.yaw - HOME.yaw))
      Object.assign(goal, HOME)
      aim()
      wake()
    },
    redraw: wake,
    dispose() {
      cancelAnimationFrame(raf)
      width = 0
      abort.abort()
      observer.disconnect()
      clear()
      glow.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}

export type GraphController = ReturnType<typeof mountGraph>
