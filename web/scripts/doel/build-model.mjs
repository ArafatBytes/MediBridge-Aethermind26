/** Rebuild the self-contained Doel asset with: node scripts/doel/build-model.mjs */
import { writeFile } from 'node:fs/promises'
import {
  BufferGeometry,
  Float32BufferAttribute,
  CatmullRomCurve3,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  QuadraticBezierCurve3,
  Scene,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { pack } from 'gltfpack'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { createClips } from './gestures.mjs'

// The exporter uses the browser FileReader API, including for texture-free binary glTF.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer
      this.onloadend?.()
    })
  }
}

const material = (color, roughness = 0.65, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness })

const featherInk = material('#30304a')
const wingInk = material('#383850')
const featherEdge = material('#44415d')
const cream = material('#fff4e4')
const ivory = material('#fffaf1')
const gold = material('#ffb51c', 0.45)
const amber = material('#ef9b19', 0.48)
const mouth = material('#652e35')
const tongue = material('#ff8471', 0.48)
const iris = material('#352a31', 0.32)
const pupil = material('#171724', 0.18)
const shine = material('#ffffff', 0.24)
shine.emissive.setHex(0x555555)
const scarf = material('#0ea69d', 0.52)
const scarfEdge = material('#087c7a')
const rubber = material('#17464e', 0.48)
const metal = material('#afbecb', 0.3, 0.38)
const enamel = material('#e3ebef', 0.32, 0.12)
const coral = material('#c74c56', 0.44)

const sphere = new SphereGeometry(1, 28, 18)
const detailSphere = new SphereGeometry(1, 16, 10)
const v = (xyz) => new Vector3(...xyz)

function joint(parent, name, position = [0, 0, 0]) {
  const node = new Group()
  node.name = name
  node.position.set(...position)
  parent.add(node)
  return node
}
function part(parent, geometry, paint, position = [0, 0, 0]) {
  const mesh = new Mesh(geometry, paint)
  mesh.position.set(...position)
  parent.add(mesh)
  return mesh
}
function oval(parent, paint, position, radii, geometry = sphere) {
  const mesh = part(parent, geometry, paint, position)
  mesh.scale.set(...radii)
  return mesh
}
function hose(parent, paint, points, radius) {
  const curve = new CatmullRomCurve3(points.map(v))
  return part(parent, new TubeGeometry(curve, 22, radius, 8, false), paint)
}

// A parametric skin patch follows the underlying curved surface, including in profile.
function surface(rows, columns, at) {
  const positions = [],
    indices = []
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= columns; j++) {
      positions.push(...at(i / rows, j / columns).toArray())
      if (i === rows || j === columns) continue
      const a = i * (columns + 1) + j
      indices.push(a, a + columns + 1, a + 1, a + 1, a + columns + 1, a + columns + 2)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

// Both the plume and its white markings use the same curved cross-sections.
function feather(parent, paint, points, width, thickness, faceNormal = [0, 0, 1], whiteFlash = false) {
  const spine = new QuadraticBezierCurve3(...points.map(v))
  const normal = v(faceNormal).normalize()
  const vertex = (t, x, z) => {
    const tangent = spine.getTangent(t)
    const across = new Vector3().crossVectors(tangent, normal).normalize()
    const depth = new Vector3().crossVectors(across, tangent)
    return spine
      .getPoint(t)
      .addScaledVector(across, x * width * (1.16 - 0.3 * t))
      .addScaledVector(depth, z * thickness)
  }
  const geometry = (whiteFlash ? sphere : detailSphere).clone()
  const positions = geometry.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const pt = vertex((positions.getY(i) + 1) / 2, positions.getX(i), positions.getZ(i))
    positions.setXYZ(i, pt.x, pt.y, pt.z)
  }
  geometry.computeVertexNormals()
  part(parent, geometry, paint)
  if (whiteFlash) {
    const flash = surface(18, 14, (along, across) => {
      const t = 0.19 + along * 0.58
      const angle = Math.PI / 2 + (2 * across - 1) * 1.26 * Math.sin(Math.PI * along) ** 0.55 + 0.23 * (along - 0.5)
      const section = Math.sqrt(4 * t * (1 - t)) * 1.012
      return vertex(t, section * Math.cos(angle), section * Math.sin(angle))
    })
    part(parent, flash, plumageMark)
  }
}
const plumageMark = cream.clone()
plumageMark.side = DoubleSide

const scene = new Scene()
const actor = joint(scene, 'Doel')
const body = joint(actor, 'Body')

// Golden ankles and three soft, joined toes on each foot.
for (const s of [-1, 1]) {
  const foot = joint(actor, s < 0 ? 'LeftFoot' : 'RightFoot', [s * 0.27, 0, 0.04])
  foot.rotation.y = s * 0.13
  oval(foot, amber, [0, 0.24, 0], [0.092, 0.22, 0.092], detailSphere)
  oval(foot, gold, [0, 0.104, 0.093], [0.179, 0.101, 0.224])
  for (const toe of [-1, 0, 1]) {
    const end = oval(
      foot,
      gold,
      [toe * 0.078, 0.078, 0.204 - Math.abs(toe) * 0.027],
      [0.082, 0.061, 0.115],
      detailSphere,
    )
    end.rotation.y = toe * 0.2
  }
}

// The ivory bib wraps around the torso as a marking on the feathers.
const torso = joint(body, 'Breast', [0, 0.96, 0.029])
torso.scale.set(0.68, 0.685, 0.558)
oval(torso, featherInk, [0, 0, 0], [1, 1, 1])
const bib = surface(28, 42, (v, u) => {
  const latitude = Math.PI * v
  const y = Math.cos(latitude),
    radius = 1.005 * Math.sin(latitude)
  const longitude = (2 * u - 1) * (1.73 - 0.34 * y)
  return new Vector3(radius * Math.sin(longitude), 1.004 * y, radius * Math.cos(longitude))
})
part(torso, bib, plumageMark)

const tail = joint(body, 'Tail', [0, 0.65, -0.39])
for (const s of [-1, 1]) {
  feather(
    tail,
    cream,
    [
      [s * 0.1, 0, 0],
      [s * 0.24, -0.13, -0.46],
      [s * 0.29, -0.26, -1.13],
    ],
    0.15,
    0.088,
    [0, 1, 0],
  )
  feather(
    tail,
    wingInk,
    [
      [s * 0.08, 0.02, 0],
      [s * 0.17, -0.06, -0.54],
      [s * 0.17, -0.2, -1.29],
    ],
    0.17,
    0.098,
    [0, 1, 0],
  )
}
feather(
  tail,
  featherInk,
  [
    [0, 0.09, 0],
    [0, -0.04, -0.65],
    [0, -0.18, -1.35],
  ],
  0.2,
  0.109,
  [0, 1, 0],
)

for (const s of [-1, 1]) {
  const wing = joint(body, s < 0 ? 'LeftWing' : 'RightWing', [s * 0.53, 1.35, -0.015])
  const normal = [s * 0.81, 0, 0.58]
  // The overlapping flight feathers separate at their tips when Doel waves.
  feather(
    wing,
    featherInk,
    [
      [0, 0, 0],
      [s * 0.22, -0.36, -0.13],
      [s * 0.17, -0.87, -0.29],
    ],
    0.234,
    0.128,
    normal,
  )
  feather(
    wing,
    wingInk,
    [
      [s * 0.015, 0.025, 0.02],
      [s * 0.27, -0.36, 0.02],
      [s * 0.22, -0.79, -0.13],
    ],
    0.243,
    0.155,
    normal,
    true,
  )
}

const collar = part(
  body,
  new LatheGeometry(
    [
      [0.3, 1.34],
      [0.43, 1.33],
      [0.51, 1.38],
      [0.537, 1.45],
      [0.5, 1.53],
      [0.41, 1.55],
    ].map(([r, y]) => new Vector2(r, y)),
    48,
  ),
  scarf,
)
collar.scale.z = 0.91
collar.rotation.z = -0.065
collar.material.side = DoubleSide
const knot = oval(body, scarfEdge, [-0.37, 1.43, -0.31], [0.135, 0.107, 0.14], detailSphere)
knot.rotation.z = 0.3
feather(
  body,
  scarf,
  [
    [-0.39, 1.43, -0.34],
    [-0.52, 1.31, -0.43],
    [-0.52, 1.22, -0.49],
  ],
  0.091,
  0.036,
)

// The two ends of a real stethoscope: binaural ear tubes and a metal diaphragm.
hose(
  body,
  rubber,
  [
    [-0.4, 1.52, 0.18],
    [-0.42, 1.4, 0.36],
    [-0.38, 1.27, 0.49],
    [-0.34, 1.16, 0.53],
  ],
  0.04,
)
hose(
  body,
  scarf,
  [
    [-0.37, 1.31, 0.465],
    [-0.34, 1.22, 0.52],
    [-0.34, 1.14, 0.535],
  ],
  0.044,
)
hose(
  body,
  metal,
  [
    [-0.34, 1.15, 0.535],
    [-0.44, 1.045, 0.54],
    [-0.425, 0.86, 0.55],
    [-0.369, 0.823, 0.575],
  ],
  0.023,
)
hose(
  body,
  metal,
  [
    [-0.34, 1.15, 0.535],
    [-0.25, 1.09, 0.565],
    [-0.216, 0.95, 0.61],
    [-0.245, 0.883, 0.628],
  ],
  0.023,
)
oval(body, rubber, [-0.361, 0.825, 0.578], [0.041, 0.035, 0.036], detailSphere)
oval(body, rubber, [-0.251, 0.877, 0.629], [0.04, 0.033, 0.035], detailSphere)
hose(
  body,
  rubber,
  [
    [0.37, 1.54, 0.2],
    [0.41, 1.41, 0.38],
    [0.388, 1.24, 0.497],
    [0.32, 1.03, 0.57],
  ],
  0.039,
)
const bell = joint(body, 'Chestpiece', [0.312, 0.973, 0.577])
bell.rotation.y = 0.26
oval(bell, rubber, [0, 0, 0], [0.158, 0.166, 0.054])
oval(bell, metal, [0, 0, 0.038], [0.135, 0.14, 0.043])
oval(bell, enamel, [0, 0, 0.065], [0.097, 0.1, 0.03])
oval(bell, metal, [0, 0, 0.088], [0.049, 0.049, 0.012], detailSphere)

const neck = joint(body, 'Neck', [0, 1.405, -0.025])
const head = joint(neck, 'Gaze')
const headShape = new SphereGeometry(1, 40, 28)
const headPoints = headShape.attributes.position
for (let i = 0; i < headPoints.count; i++) {
  const y = headPoints.getY(i)
  headPoints.setX(i, headPoints.getX(i) * (1 - 0.11 * y))
  headPoints.setZ(i, headPoints.getZ(i) * (1 - 0.055 * y))
}
headShape.computeVertexNormals()
oval(head, featherInk, [0, 0.64, 0.027], [0.863, 0.774, 0.713], headShape)

// Swept crown feathers break the silhouette from the front, side and back.
feather(
  head,
  featherEdge,
  [
    [-0.29, 1.23, 0.09],
    [0.11, 1.57, -0.09],
    [0.66, 1.32, -0.29],
  ],
  0.152,
  0.108,
  [0, 1, 0.34],
)
feather(
  head,
  wingInk,
  [
    [-0.09, 1.24, 0.02],
    [0.28, 1.47, -0.16],
    [0.76, 1.17, -0.36],
  ],
  0.135,
  0.094,
  [0, 1, 0.4],
)
for (const s of [-1, 1]) {
  const side = s < 0 ? 'Left' : 'Right'
  const surfaceZ = (x, y) => {
    const ny = (y - 0.64) / 0.774
    const nx = x / (0.863 * (1 - 0.11 * ny))
    return 0.027 + 0.713 * (1 - 0.055 * ny) * Math.sqrt(Math.max(0, 1 - ny * ny - nx * nx))
  }
  const cx = s * 0.355,
    cy = 0.675
  const mask = surface(9, 44, (radius, angle) => {
    const x = cx + Math.cos(angle * Math.PI * 2) * 0.254 * radius
    const y = cy + Math.sin(angle * Math.PI * 2) * 0.318 * radius - s * (x - cx) * 0.095
    return new Vector3(x, y, surfaceZ(x, y) + 0.005 + 0.009 * (1 - radius * radius))
  })
  part(head, mask, ivory)
  const face = joint(head, side + 'Mask', [cx, cy, surfaceZ(cx, cy) + 0.003])
  face.rotation.y = s * 0.42
  face.rotation.z = -s * 0.075
  const aim = joint(face, side + 'Look', [-s * 0.01, 0.012, 0.002])
  const eye = joint(aim, side + 'Eye')
  oval(eye, iris, [0, 0, 0], [0.168, 0.204, 0.052])
  oval(eye, pupil, [-s * 0.005, 0.013, 0.031], [0.147, 0.174, 0.038])
  oval(eye, shine, [-0.052, 0.081, 0.06], [0.051, 0.058, 0.022], detailSphere)
  oval(eye, shine, [0.055, -0.043, 0.064], [0.018, 0.019, 0.01], detailSphere)
  const lid = joint(face, side + 'Lid', [0, -0.002, 0.027])
  hose(
    lid,
    pupil,
    [
      [-0.125, -0.01, 0],
      [-0.068, 0.053, 0.014],
      [0, 0.067, 0.02],
      [0.069, 0.049, 0.014],
      [0.124, -0.012, 0],
    ],
    0.022,
  )
  lid.scale.setScalar(0.001)
  const brow = joint(face, side + 'Brow', [0, 0.314, -0.017])
  oval(brow, cream, [0, 0, 0], [0.118, 0.026, 0.045], detailSphere)
  brow.rotation.z = s * 0.16
  brow.scale.setScalar(0.001)
}

function billHalf(upper) {
  const shape = sphere.clone()
  const p = shape.attributes.position
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i)
    const y = p.getY(i)
    p.setXYZ(
      i,
      p.getX(i) * (upper ? 0.2 : 0.186) * (1 - 0.22 * z),
      y * (upper ? (y > 0 ? 0.139 : 0.013) : y < 0 ? 0.1 : 0.009) - 0.019 * z,
      (z + 0.45) * (upper ? 0.218 : 0.203),
    )
  }
  shape.computeVertexNormals()
  return shape
}
const bill = joint(head, 'Beak', [0, 0.543, 0.697])
part(bill, billHalf(true), gold)
oval(bill, mouth, [0, -0.032, 0.068], [0.15, 0.049, 0.134], detailSphere)
const jaw = joint(bill, 'Jaw', [0, -0.015, -0.007])
part(jaw, billHalf(false), amber)
oval(jaw, mouth, [0, 0.005, 0.117], [0.171, 0.01, 0.168])
oval(jaw, tongue, [0, 0.014, 0.162], [0.11, 0.012, 0.1], detailSphere)

// A little chart tucked under the wing on record screens.
function roundedCard(w, h, r) {
  const x = -w / 2,
    y = -h / 2
  const shape = new Shape()
  shape.moveTo(x + r, y)
  shape.lineTo(x + w - r, y)
  shape.quadraticCurveTo(x + w, y, x + w, y + r)
  shape.lineTo(x + w, y + h - r)
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  shape.lineTo(x + r, y + h)
  shape.quadraticCurveTo(x, y + h, x, y + h - r)
  shape.lineTo(x, y + r)
  shape.quadraticCurveTo(x, y, x + r, y)
  return shape
}
function plaque(parent, shape, paint, depth, position) {
  const geo = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.009,
    bevelSegments: 2,
    curveSegments: 7,
  })
  return part(parent, geo, paint, position)
}
const chart = joint(body, 'RecordChart', [-0.625, 0.87, 0.39])
chart.rotation.set(-0.13, -0.29, -0.21)
plaque(chart, roundedCard(0.45, 0.6, 0.045), rubber, 0.035, [0, 0, 0])
plaque(chart, roundedCard(0.392, 0.52, 0.024), ivory, 0.009, [0, -0.006, 0.046])
plaque(chart, roundedCard(0.18, 0.07, 0.024), scarf, 0.019, [0, 0.25, 0.057])
for (const y of [0.125, 0.012, -0.105]) {
  hose(
    chart,
    scarf,
    [
      [-0.148, y, 0.068],
      [-0.125, y - 0.025, 0.068],
      [-0.085, y + 0.03, 0.068],
    ],
    0.01,
  )
  oval(chart, metal, [0.052, y, 0.064], [0.084, 0.01, 0.006], detailSphere)
}
chart.scale.setScalar(0)

// A crimson enamel drop clips to the diaphragm for Blood Bridge.
const donorPin = joint(bell, 'DonorPin', [0, 0.006, 0.112])
const drop = new Shape()
drop.moveTo(0, 0.07)
drop.bezierCurveTo(0.017, 0.035, 0.053, 0.006, 0.053, -0.023)
drop.bezierCurveTo(0.053, -0.082, -0.053, -0.082, -0.053, -0.023)
drop.bezierCurveTo(-0.053, 0.006, -0.017, 0.035, 0, 0.07)
plaque(donorPin, drop, coral, 0.009, [0, 0, 0])
donorPin.scale.setScalar(0)

// Degenerate pole triangles have no face normal. Borrow the normal of the
// adjacent ring before exporting the curved feathers and their paint patches.
const geometries = new Set()
scene.traverse((node) => {
  if (node.isMesh) geometries.add(node.geometry)
})
for (const geometry of geometries) {
  geometry.deleteAttribute('uv')
  const normals = geometry.getAttribute('normal')
  const normal = new Vector3()
  for (let i = 0; i < normals.count; i++) {
    normal.fromBufferAttribute(normals, i)
    if (normal.lengthSq() > 0.0001) continue
    for (let offset = 1; offset < normals.count; offset++) {
      normal.fromBufferAttribute(normals, (i + offset) % normals.count)
      if (normal.lengthSq() > 0.5) break
    }
    normal.normalize()
    normals.setXYZ(i, normal.x, normal.y, normal.z)
  }
}
const animations = createClips()
scene.userData = { title: 'Doel, the MediBridge health companion', reference: 'MediBridge Mascot Asset Library' }
const glb = await new GLTFExporter().parseAsync(scene, { binary: true, animations })
let optimized
await pack(['-i', 'studio.glb', '-o', 'doel.glb', '-kn', '-ke', '-ac'], {
  read: () => new Uint8Array(glb),
  write: (_, bytes) => {
    optimized = Buffer.from(bytes)
  },
})
await writeFile(new URL('../../src/assets/doel/doel.glb', import.meta.url), optimized)
console.log(
  'Wrote Doel with ' + animations.length + ' articulated poses (' + Math.round(optimized.length / 1024) + ' KiB).',
)
