import { Color, Matrix3, Matrix4, Mesh, type MeshStandardMaterial, type OrthographicCamera, type Scene } from 'three'

// The app also runs in embedded browsers with WebGL disabled. Rasterize the
// same animated meshes into a small depth buffer, including back-side occlusion.
export class SoftwareView {
  readonly domElement = document.createElement('canvas')
  private readonly ctx = this.domElement.getContext('2d')!
  private frame!: ImageData
  private depth = new Float32Array(0)
  private pixels = new Uint32Array(0)
  private vertices = new Float32Array(0)
  private readonly projection = new Matrix4()
  private readonly transform = new Matrix4()
  private readonly normals = new Matrix3()
  private readonly palettes = new Map<MeshStandardMaterial, Uint32Array>()

  constructor() {
    this.domElement.dataset.renderer = 'software'
  }

  setSize(width: number, height: number) {
    const scale = Math.min(1.5, 300 / Math.max(width, height))
    const w = Math.max(1, Math.round(width * scale))
    const h = Math.max(1, Math.round(height * scale))
    if (this.frame?.width === w && this.frame.height === h) return
    this.domElement.width = w
    this.domElement.height = h
    this.frame = this.ctx.createImageData(w, h)
    this.depth = new Float32Array(w * h)
    this.pixels = new Uint32Array(this.frame.data.buffer)
  }

  private palette(material: MeshStandardMaterial) {
    const existing = this.palettes.get(material)
    if (existing) return existing
    const ramp = new Uint32Array(256)
    const color = new Color()
    for (let i = 0; i < ramp.length; i++) {
      color
        .copy(material.color)
        .multiplyScalar(0.46 + (i / 255) * 1.19)
        .add(material.emissive)
        .convertLinearToSRGB()
      const r = Math.min(255, Math.round(color.r * 255))
      const g = Math.min(255, Math.round(color.g * 255))
      const b = Math.min(255, Math.round(color.b * 255))
      ramp[i] = (255 << 24) | (b << 16) | (g << 8) | r
    }
    this.palettes.set(material, ramp)
    return ramp
  }

  render(scene: Scene, camera: OrthographicCamera) {
    if (!this.frame) return
    this.depth.fill(Infinity)
    this.pixels.fill(0)
    scene.updateMatrixWorld()
    this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const { width, height } = this.frame
    scene.traverseVisible((mesh) => {
      if (!(mesh instanceof Mesh)) return
      const geometry = mesh.geometry
      const pos = geometry.getAttribute('position')
      const normal = geometry.getAttribute('normal')
      const m = this.transform.multiplyMatrices(this.projection, mesh.matrixWorld).elements
      const n = this.normals.getNormalMatrix(mesh.matrixWorld).elements
      if (this.vertices.length < pos.count * 4) this.vertices = new Float32Array(pos.count * 4)
      const points = this.vertices
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          y = pos.getY(i),
          z = pos.getZ(i)
        const j = 4 * i
        points[j] = ((1 + m[0] * x + m[4] * y + m[8] * z + m[12]) * width) / 2
        points[j + 1] = ((1 - m[1] * x - m[5] * y - m[9] * z - m[13]) * height) / 2
        points[j + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]
        const a = normal.getX(i),
          b = normal.getY(i),
          c = normal.getZ(i)
        const nx = n[0] * a + n[3] * b + n[6] * c
        const ny = n[1] * a + n[4] * b + n[7] * c
        const nz = n[2] * a + n[5] * b + n[8] * c
        const length = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1
        const key = Math.max(0, (-0.43 * nx + 0.72 * ny + 0.54 * nz) / length)
        const rim = Math.max(0, (0.54 * nx + 0.43 * ny - 0.72 * nz) / length)
        points[j + 3] = Math.min(255, 28 + key * 170 + rim * 54)
      }

      const ramp = this.palette(mesh.material as MeshStandardMaterial)
      const indices = geometry.index?.array
      const count = indices?.length ?? pos.count
      for (let i = 0; i < count; i += 3) {
        const a = (indices?.[i] ?? i) * 4
        const b = (indices?.[i + 1] ?? i + 1) * 4
        const c = (indices?.[i + 2] ?? i + 2) * 4
        const ax = points[a],
          ay = points[a + 1]
        const bx = points[b] - ax,
          by = points[b + 1] - ay
        const cx = points[c] - ax,
          cy = points[c + 1] - ay
        const area = bx * cy - by * cx
        if (area >= -0.00001) continue
        const minX = Math.max(0, Math.ceil(ax + Math.min(0, bx, cx) - 0.5))
        const maxX = Math.min(width - 1, Math.floor(ax + Math.max(0, bx, cx) - 0.5))
        const minY = Math.max(0, Math.ceil(ay + Math.min(0, by, cy) - 0.5))
        const maxY = Math.min(height - 1, Math.floor(ay + Math.max(0, by, cy) - 0.5))
        for (let y = minY; y <= maxY; y++) {
          for (let x = minX; x <= maxX; x++) {
            const dx = x + 0.5 - ax,
              dy = y + 0.5 - ay
            const u = (dx * cy - dy * cx) / area,
              v = (bx * dy - by * dx) / area
            if (u < 0 || v < 0 || u + v > 1) continue
            const w = 1 - u - v
            const z = w * points[a + 2] + u * points[b + 2] + v * points[c + 2]
            const at = y * width + x
            if (z >= this.depth[at]) continue
            this.depth[at] = z
            this.pixels[at] = ramp[Math.round(w * points[a + 3] + u * points[b + 3] + v * points[c + 3])]
          }
        }
      }
    })
    this.ctx.putImageData(this.frame, 0, 0)
  }

  dispose() {
    this.palettes.clear()
  }
}
