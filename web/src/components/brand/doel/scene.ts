import {
  AmbientLight,
  AnimationMixer,
  DirectionalLight,
  Group,
  HemisphereLight,
  LoopOnce,
  LoopRepeat,
  Mesh,
  OrthographicCamera,
  PCFShadowMap,
  Scene,
  Vector2,
  WebGLRenderer,
  type AnimationAction,
  type Material,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import modelUrl from '@/assets/doel/doel.glb?url'
import type { DoelPose, DoelProp } from './perches'
import { SoftwareView } from './softwareView'

const FRONT = -0.48
const STILL_FRAME: Record<DoelPose, number> = {
  idle: 0,
  welcome: 0.39,
  listening: 0.6,
  speaking: 0.38,
  happy: 0.49,
  concerned: 0.7,
}

type View = WebGLRenderer | SoftwareView

function makeView(): View {
  const canvas = document.createElement('canvas')
  const options = { alpha: true, antialias: true, powerPreference: 'low-power' } as const
  try {
    const context = canvas.getContext('webgl2', options) as WebGL2RenderingContext | null
    if (context) {
      const gpu = new WebGLRenderer({ canvas, context, ...options })
      gpu.setClearColor(0, 0)
      gpu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      gpu.shadowMap.enabled = true
      gpu.shadowMap.type = PCFShadowMap
      canvas.dataset.renderer = 'webgl'
      return gpu
    }
  } catch {
    /* A browser can expose WebGL and still refuse a usable context. */
  }
  return new SoftwareView()
}

/** A single scene lives for the lifetime of the router. Only input and active clips request frames. */
export async function mountDoel(host: HTMLElement, signal: AbortSignal) {
  const response = await fetch(modelUrl, { signal })
  if (!response.ok) throw new Error('The Doel model could not be loaded.')
  const asset = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '')
  const scene = new Scene()
  const turntable = new Group()
  scene.add(turntable)
  asset.scene.position.z = 0.24
  turntable.add(asset.scene)
  const materials = new Set<Material>()
  const meshes = new Set<Mesh>()
  asset.scene.traverse((object) => {
    if (object instanceof Mesh) {
      object.castShadow = true
      object.receiveShadow = true
      meshes.add(object)
      for (const material of [object.material].flat()) materials.add(material)
    }
  })
  const releaseModel = () => {
    for (const mesh of meshes) mesh.geometry.dispose()
    for (const material of materials) material.dispose()
  }
  if (signal.aborted) {
    releaseModel()
    throw new DOMException('Cancelled', 'AbortError')
  }

  const camera = new OrthographicCamera(-1.72, 1.72, 1.72, -1.72, 0.1, 24)
  camera.position.set(0, 2.13, 7)
  camera.lookAt(0, 1.46, 0)
  camera.updateMatrixWorld()
  scene.add(new HemisphereLight(0xfff8ef, 0xb0bacb, 1.55), new AmbientLight(0xffffff, 0.16))
  const key = new DirectionalLight(0xfff1dc, 2.25)
  key.position.set(-3.4, 6.2, 4.5)
  key.castShadow = true
  key.shadow.mapSize.set(512, 512)
  Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 3.5, bottom: -2.5, near: 0.1, far: 17 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.018
  key.shadow.bias = -0.0003
  key.shadow.intensity = 0.32
  const rim = new DirectionalLight(0xc0e7ff, 2.35)
  rim.position.set(2, 3.2, -3.3)
  const fill = new DirectionalLight(0xffeee7, 0.85)
  fill.position.set(3, 1.8, 3)
  scene.add(key, rim, fill)

  const mixer = new AnimationMixer(asset.scene)
  const clips = new Map(asset.animations.map((clip) => [clip.name, clip]))
  const bone = (name: string) => asset.scene.getObjectByName(name)!
  const gaze = bone('Gaze')
  const eyes = [bone('LeftLook'), bone('RightLook')]
  const restEyes = eyes.map((eye) => eye.position.clone())
  const chart = bone('RecordChart')
  const drop = bone('DonorPin')
  chart.scale.setScalar(1)
  drop.scale.setScalar(1)
  chart.visible = drop.visible = false

  let view = makeView()
  let width = 0,
    height = 0
  let raf = 0,
    lastTime = 0
  let targetYaw = FRONT
  let reduced = false,
    looping = false,
    greeting = false
  let assigned: DoelPose = 'idle'
  let heldWave: ReturnType<typeof setTimeout> | undefined
  let action: AnimationAction | undefined
  const look = new Vector2()
  const targetLook = new Vector2()
  turntable.rotation.y = FRONT

  function wake() {
    if (!raf && !signal.aborted && width && height && !document.hidden) {
      raf = requestAnimationFrame(frame)
    }
  }

  function start(pose: DoelPose, still: boolean, repeat = false) {
    const clip = clips.get(pose)!
    mixer.stopAllAction()
    action = mixer.clipAction(clip)
    action.reset().setLoop(repeat ? LoopRepeat : LoopOnce, repeat ? Infinity : 1)
    action.clampWhenFinished = true
    action.play()
    if (still) {
      action.time = clip.duration * STILL_FRAME[pose]
      action.paused = true
    }
    mixer.update(0)
    if (still) bone('Doel').position.y = 0
    wake()
  }

  function frame(time: number) {
    raf = 0
    if (signal.aborted || document.hidden || !width || !height) return
    const dt = Math.min((time - lastTime) / 1000, 0.1)
    lastTime = time
    mixer.update(dt)
    if (greeting && action?.paused && !reduced) {
      greeting = false
      start(assigned, !looping, looping)
    }
    const follow = reduced ? 1 : 1 - Math.exp(-15 * dt)
    turntable.rotation.y += (targetYaw - turntable.rotation.y) * follow
    look.lerp(targetLook, follow)
    gaze.rotation.set(-look.y * 0.12, look.x * 0.23, -look.x * 0.036)
    eyes.forEach((eye, i) => {
      eye.position.copy(restEyes[i])
      eye.position.x += look.x * 0.031
      eye.position.y += look.y * 0.022
    })
    view.render(scene, camera)
    const moving = Math.abs(targetYaw - turntable.rotation.y) > 0.001 || look.distanceToSquared(targetLook) > 0.00001
    if (action?.isRunning() || moving) wake()
  }

  function resize() {
    width = host.clientWidth
    height = host.clientHeight
    if (!width || !height) return
    const aspect = width / height
    const halfHeight = Math.max(1.6, 1.47 / aspect)
    camera.left = -halfHeight * aspect
    camera.right = halfHeight * aspect
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.updateProjectionMatrix()
    view.setSize(width, height, false)
    wake()
  }

  // Keep the same rig and camera if the device reclaims the GPU mid-session.
  function contextLost(event: Event) {
    event.preventDefault()
    const previous = view
    view = new SoftwareView()
    previous.domElement.replaceWith(view.domElement)
    previous.dispose()
    resize()
  }
  view.domElement.addEventListener('webglcontextlost', contextLost, { once: true, signal })
  host.appendChild(view.domElement)
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        cancelAnimationFrame(raf)
        raf = 0
      } else {
        lastTime = performance.now()
        wake()
      }
    },
    { signal },
  )
  signal.addEventListener(
    'abort',
    () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    clearTimeout(heldWave)
      mixer.stopAllAction()
      mixer.uncacheRoot(asset.scene)
      key.shadow.dispose()
      view.domElement.remove()
      view.dispose()
      if (view instanceof WebGLRenderer) view.forceContextLoss()
      releaseModel()
    },
    { once: true },
  )

  return {
    configure(pose: DoelPose, prop: DoelProp, still: boolean, repeat: boolean) {
      clearTimeout(heldWave)
      assigned = pose
      reduced = still
      looping = repeat && !still
      greeting = false
      chart.visible = prop === 'chart'
      drop.visible = prop === 'donor'
      targetLook.set(0, 0)
      start(pose, still, looping)
    },
    wave() {
      greeting = true
      clearTimeout(heldWave)
      start('welcome', reduced)
      if (reduced) heldWave = setTimeout(() => { greeting = false; start(assigned, true) }, 2300)
    },
    turn(angle: number) {
      targetYaw += angle
      wake()
    },
    front() {
      targetYaw += Math.atan2(Math.sin(FRONT - targetYaw), Math.cos(FRONT - targetYaw))
      wake()
    },
    look(x: number, y: number) {
      if (!reduced) {
        targetLook.set(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)))
        wake()
      }
    },
  }
}

export type DoelController = Awaited<ReturnType<typeof mountDoel>>
