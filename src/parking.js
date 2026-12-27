import * as T from 'three'
import { PI, instance, frame, block, shadow } from './world.js'

const rubber = 0x232429,
  trim = 0x34383b,
  alloy = 0xa5a7a4
const finish = new T.MeshLambertMaterial({ flatShading: true })
const wheel = new T.CylinderGeometry(0.5, 0.5, 1, 20)
const glass = 0x324760
const windows = new T.MeshLambertMaterial({ flatShading: true })
windows.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying float paneHeight;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
  paneHeight = position.y;`,
    )
  shader.fragmentShader =
    'varying float paneHeight;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
  diffuseColor.rgb *= .48 + .96 * smoothstep(1.05,1.71,paneHeight);
  diffuseColor.rgb += vec3(.035,.041,.045) * smoothstep(1.48,1.76,paneHeight);`,
    )
}

// Сечения поперёк кузова от заднего бампера к капоту. Верхняя кромка
// каждого сечения сужается, чтобы стёкла сходились к крыше.
function shell(sections) {
  const vertices = [],
    faces = []
  for (const [x, w, z, topX, topW, h] of sections) {
    const n = vertices.length / 3
    vertices.push(x, z, -w, x, z, w, topX, h, topW, topX, h, -topW)
    if (n) {
      for (let i = 0; i < 4; i++) {
        const a = n + i,
          b = n + ((i + 1) % 4)
        faces.push(a - 4, a, b, a - 4, b, b - 4)
      }
    }
  }
  const end = vertices.length / 3 - 4
  faces.push(0, 1, 2, 0, 2, 3, end, end + 2, end + 1, end, end + 3, end + 2)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

const body = shell([
  [-2.08, 0.76, 0.38, -2.02, 0.76, 0.94],
  [-1.85, 0.88, 0.31, -1.85, 0.86, 1.01],
  [1.32, 0.88, 0.31, 1.32, 0.86, 1.01],
  [1.94, 0.83, 0.37, 1.93, 0.82, 0.92],
  [2.09, 0.73, 0.45, 2.06, 0.73, 0.86],
])
const roofs = {
  compact: [-1.42, -0.92, 0.52, 1.26, 0.71, 1.51],
  wagon: [-1.9, -1.67, 0.56, 1.29, 0.74, 1.61],
  niva: [-1.98, -1.79, 0.65, 1.23, 0.75, 1.73],
}
const cabins = Object.fromEntries(
  Object.entries(roofs).map(([name, [rear, tail, front, base, w, h]]) => [
    name,
    shell([
      [rear, 0.82, 0.97, tail, w, h],
      [base, 0.82, 0.97, front, w, h],
    ]),
  ]),
)

function parkedCar(x, y, paint, style, angle = -PI / 2) {
  const { at, b, line } = frame(x, y, angle)
  const suv = style === 'niva'
  const [rear, tail, front, base, w, h] = roofs[style]
  const radius = suv ? 0.385 : 0.333
  const lift = radius - 0.3
  const roof = (tail + front) / 2
  block(x, y, suv ? 4.47 : 4.2, 1.82, angle)
  instance(body, finish, paint, x, y, lift, 1, 1, 1, angle)
  instance(cabins[style], windows, glass, x, y, lift, 1, 1, 1, angle)
  const disk = (u, v, z, diameter, depth, c, spare = false) =>
    instance(
      wheel,
      finish,
      c,
      ...at(u, v),
      z,
      diameter,
      diameter,
      depth,
      angle + (spare ? PI / 2 : 0),
      PI / 2,
    )
  b(roof, 0, h + lift, front - tail + 0.07, w * 2 + 0.05, 0.084, paint)
  b(0, 0, 0.39 + lift, 3.8, 1.65, 0.21, rubber)
  for (const s of [-1, 1]) {
    line(rear, s * 0.82, 0.98 + lift, tail, s * w, h + lift, 0.092, paint)
    line(base, s * 0.82, 0.98 + lift, front, s * w, h + lift, 0.084, paint)
    line(-0.41, s * 0.829, 0.98 + lift, -0.47, s * w, h + lift, 0.094, trim)
    for (const door of [-0.42, 0.99]) b(door, s * 0.884, 0.751 + lift, 0.012, 0.014, 0.468, trim)
    if (suv) {
      b(0, s * 0.899, 0.348, 1.86, 0.112, 0.053, alloy)
      b(0.98, s * 0.882, 0.797, 0.073, 0.043, 0.045, 0xffa33a)
    }
    if (style !== 'compact') line(-1.16, s * 0.831, 0.98 + lift, -1.18, s * w, h + lift, 0.081, paint)
    b(-0.08, s * 0.857, 0.99 + lift, 3.48, 0.04, 0.055, trim)
    b(0, s * 0.882, 0.54 + lift, 3.92, 0.033, 0.068, trim)
    b(0.96, s * 0.934, 1.11 + lift, 0.26, 0.23, 0.139, trim)
    b(0.83, s * 0.967, 1.119 + lift, 0.025, 0.14, 0.088, alloy)
    for (const door of [-1.12, -0.32]) b(door, s * 0.884, 0.87 + lift, 0.19, 0.04, 0.047, trim)
    if (style !== 'compact') {
      line(tail + 0.18, s * 0.655, h + lift + 0.057, front - 0.13, s * 0.655, h + lift + 0.057, 0.053, trim)
      for (const u of [tail + 0.2, front - 0.16]) b(u, s * 0.655, h + lift + 0.029, 0.095, 0.054, 0.095, trim)
    }
    for (const u of [-1.36, 1.36]) {
      const z = radius + 0.04
      for (let j = 0; j < 10; j++) {
        const a = (PI * j) / 10,
          end = (PI * (j + 1)) / 10,
          r = radius + 0.056
        line(
          u + Math.cos(a) * r,
          s * 0.877,
          z + Math.sin(a) * r,
          u + Math.cos(end) * r,
          s * 0.877,
          z + Math.sin(end) * r,
          0.062,
          trim,
        )
      }
      disk(u, s * 0.797, z, radius * 2, 0.266, rubber)
      disk(u, s * 0.938, z, radius * 1.25, 0.029, alloy)
      disk(u, s * 0.957, z, radius * 0.98, 0.018, trim)
      disk(u, s * 0.974, z, 0.109, 0.04, alloy)
      for (let j = 0; j < 5; j++) {
        const a = j * PI * 0.4
        line(
          u,
          s * 0.974,
          z,
          u + Math.cos(a) * radius * 0.54,
          s * 0.974,
          z + Math.sin(a) * radius * 0.54,
          0.043,
          alloy,
        )
      }
      shadow(...at(u, s * 0.8), 1.1, 0.64, angle, 0.059)
    }
    b(s * 2.08, 0, 0.458 + lift, 0.17, 1.66, 0.15, trim)
    b(2.077, s * 0.565, 0.769 + lift, 0.105, 0.387, 0.17, 0xfbf0d1)
    b(2.033, s * 0.766, 0.756 + lift, 0.121, 0.092, 0.139, 0xe68c32)
    b(-2.056, s * 0.666, 0.781 + lift, 0.097, 0.225, 0.281, 0xad2623)
    b(-2.107, s * 0.666, 0.792 + lift, 0.018, 0.213, 0.061, 0xf2aa3f)
    b(s * 2.132, 0, 0.572 + lift, 0.032, 0.51, 0.117, 0xe7e5df)
  }
  b(2.082, 0, 0.768 + lift, 0.088, 0.77, 0.193, trim)
  for (let i = 0; i < 3; i++) b(2.131, 0, 0.716 + lift + 0.053 * i, 0.014, 0.72, 0.014, alloy)
  if (suv) {
    disk(-2.198, 0, 1.19, 0.778, 0.33, rubber, true)
    disk(-2.37, 0, 1.19, 0.485, 0.021, trim, true)
  }
  shadow(x, y, 7.2, 3.88, angle, 0.061)
  shadow(x, y - 0.27, 6.45, 3.12, angle, 0.062)
}

export function parking() {
  // Между рядами оставлен проход с проезда к горке и во двор.
  for (const [x, y, paint, style, turn] of [
    [21.64, 11.86, 0x2d6752, 'niva', 0.019],
    [24.42, 11.49, 0x293343, 'wagon', -0.04],
    [27.16, 11.64, 0xebece8, 'wagon', 0.02],
    [30.07, 11.69, 0xafbcc3, 'compact', -0.018],
    [32.68, 11.89, 0xe7e3da, 'compact', 0.029],
    [35.34, 11.86, 0x424a55, 'wagon', PI - 0.049],
    [38.05, 11.98, 0x374965, 'compact', 0.024],
    [47.9, 11.93, 0x29323e, 'wagon', 0.046],
    [50.86, 11.88, 0x2d5483, 'compact', PI + 0.01],
    [53.72, 11.93, 0xb7b9b8, 'compact', -0.039],
    [56.45, 11.83, 0x633f3b, 'wagon', 0.023],
    [59.24, 11.82, 0x353b47, 'compact', -0.014],
    [62.96, 11.83, 0x2454a2, 'compact', PI],
    [65.6, 11.82, 0xdadcda, 'compact', -0.02],
    [68.33, 11.86, 0xf1eee5, 'compact', 0.02],
  ])
    parkedCar(x, y, paint, style, turn - PI / 2)
  parkedCar(73.46, 15.04, 0xb72627, 'compact', 0.03)
  parkedCar(73.49, 17.65, 0xdadada, 'wagon', PI - 0.05)
  parkedCar(61.46, 6.11, 0xf1f0eb, 'compact', PI + 0.04)
  parkedCar(66.17, 6.08, 0xd1d6db, 'wagon', PI - 0.02)
}
