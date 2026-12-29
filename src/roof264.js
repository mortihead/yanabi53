import * as T from 'three'
import { PI, beam, cyl, frame, instance } from './world.js'
import { glazing } from './frontage.js'

const green = 0x23665f,
  trim = 0x194743
// Нижний скат начинается за краем карниза и уходит внутрь на 85 см.
// В местах примыкания бокового крыла пропускаем окна.
export function mansardWindows(f, length) {
  const { b } = f
  const n = Math.floor(length / 2.66)
  b(0, 0.53, 7.19, length + 1.08, 0.13, 0.16, trim)
  b(0, -0.29, 10.1, length - 0.53, 0.17, 0.105, trim)
  for (let j = 0; j < n; j++) {
    const x = ((j - (n - 1) / 2) * (length - 1.04)) / n
    b(x, 0.16, 8.67, 1.67, 0.46, 1.92, trim)
    glazing(f, x, 8.67, 1.49, 2, 0xf3f1e4, j, 0.403, 1.7, true)
    b(x, 0.13, 9.65, 1.83, 0.75, 0.09, green, false, 0.14)
  }
}

export function roof264() {
  const vertices = []
  function slope(a, b, c, d) {
    for (const [x, y, z] of [a, c, b]) vertices.push(x, z, y)
    if (d) for (const [x, y, z] of [a, d, c]) vertices.push(x, z, y)
  }
  // Два конька соединяются над пересечением корпусов.
  function hip(x, y, angle, width, length, wing = false) {
    const { at } = frame(x, y, angle)
    const ring = (w, l, z) =>
      [
        [-w, -l],
        [w, -l],
        [w, l],
        [-w, l],
      ].map(([u, v]) => [...at(u, v), z])
    const lower = ring(width / 2 + 0.54, length / 2 + 0.54, 7.19)
    const upper = ring(width / 2 - 0.31, length / 2 - 0.31, 10.1)
    const ridge = (length - width) / 2
    const front = [...at(0, -ridge), 12.98],
      back = [...at(0, wing ? length / 2 : ridge), 12.98]
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      slope(lower[i], lower[j], upper[j], upper[i])
      beam(...lower[i], ...upper[i], 0.082, trim)
      beam(...upper[i], ...(i < 2 ? front : back), 0.073, trim)
      const steps = Math.round((i % 2 ? length : width) / 0.18)
      for (let k = 1; k < steps; k++) {
        const along = (row) => row[i].map((v, p) => v + ((row[j][p] - v) * k) / steps)
        beam(...along(lower), ...along(upper), 0.038, 0x378077)
      }
    }
    const first = length / 2 - 0.31
    const last = wing ? length / 2 : ridge
    for (let v = -first + 0.3; v < first; v += 0.38) {
      const offset = Math.max(0, -ridge - v, v - last)
      for (const sign of [-1, 1]) {
        beam(
          ...at(sign * (width / 2 - 0.31), v),
          10.1,
          ...at(sign * offset, v),
          12.98 - (2.88 * offset) / (width / 2 - 0.31),
          0.033,
          0x296e67,
        )
      }
    }
    slope(upper[0], upper[1], front)
    slope(upper[1], upper[2], back, front)
    slope(upper[2], upper[3], back)
    slope(upper[3], upper[0], front, back)
    beam(...front, ...back, 0.129, trim)
  }
  hip(200.5, 57, 0, 13, 42)
  hip(189.25, 59, -PI / 2, 14, 22.5, true)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.computeVertexNormals()
  instance(geometry, new T.MeshLambertMaterial({ side: T.DoubleSide }), green, 0, 0, 0, 1, 1, 1)
  for (const [x, y] of [
    [198, 42],
    [203, 48],
    [198, 69],
    [186, 61],
  ]) {
    cyl(x, y, 12.21, 0.18, 1.9, trim)
    cyl(x, y, 13.15, 0.29, 0.12, 0x536060)
  }
}
