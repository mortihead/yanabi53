import { distantVersion } from './staticBatches.js'
import * as T from 'three'
import { illuminate } from './night.js'
import { PI, instance, frame, block, shadow } from './world.js'

// Длина, полуширина, высота, база, радиус колеса, задняя и передняя
// кромки остекления внизу и на крыше, высота поясной линии.
const profiles = {
  kalina: [4.04, 0.85, 1.51, 2.47, 0.294, -1.89, -1.34, 0.4, 1.14, 0.94],
  rio: [4.37, 0.87, 1.46, 2.57, 0.304, -1.62, -0.89, 0.32, 1.19, 0.97],
  niva: [3.84, 0.846, 1.67, 2.24, 0.354, -1.86, -1.59, 0.48, 1.04, 1.02],
  focus: [4.33, 0.9, 1.49, 2.64, 0.315, -2, -1.43, 0.34, 1.34, 0.99],
  accent: [4.23, 0.84, 1.41, 2.44, 0.289, -1.58, -0.88, 0.37, 1.12, 0.88],
  creta: [4.29, 0.89, 1.63, 2.59, 0.337, -2, -1.48, 0.5, 1.22, 1.06],
  vaz2110: [4.26, 0.84, 1.42, 2.49, 0.288, -1.62, -0.98, 0.39, 1.08, 0.91],
  vaz2108: [4.01, 0.825, 1.4, 2.46, 0.286, -1.91, -1.22, 0.44, 1, 0.87],
}
const rubber = 0x1d1d21,
  trim = 0x282b30,
  alloy = 0xc0c3c4
const finish = new T.MeshPhongMaterial({ shininess: 54, specular: 0x555555 })
finish.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
 float reflection=night ? .085 : 1.;
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float sky=smoothstep(.03,.43,ray.y);
 float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 outgoingLight*=.73+.43*sky;
 outgoingLight+=reflection*vec3(.09,.113,.139)*(sky*.67+rim*.81);
 outgoingLight+=reflection*vec3(.043,.047,.05)*exp(-25.*abs(ray.y-.23));
 #include <opaque_fragment>`,
  )
  illuminate(shader)
}
const glass = new T.MeshPhongMaterial({ shininess: 85, specular: 0x919ba7 })
// Светлая полоса неба в отражении меняется при обходе автомобиля.
glass.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
 float reflection=night ? .085 : 1.;
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float sky=smoothstep(-.05,.48,ray.y);
 outgoingLight+=reflection*vec3(.11,.155,.21)*sky;
 outgoingLight+=reflection*vec3(.032,.039,.045)*smoothstep(.76,.97,sin(10.*ray.x+4.*ray.y));
 #include <opaque_fragment>`,
  )
  illuminate(shader)
}
const wheel = new T.CylinderGeometry(0.5, 0.5, 1, 24)
const tire = new T.TorusGeometry(0.79, 0.21, 8, 24)
const mirror = new T.SphereGeometry(0.5, 12, 8)
const matte = new T.MeshLambertMaterial()

// Замкнутые поперечные сечения с отдельными торцами.
function loft(rings) {
  const positions = rings.flat(2),
    indices = [],
    n = rings[0].length
  for (let k = 1; k < rings.length; k++)
    for (let j = 0; j < n; j++) {
      const a = k * n + j,
        b = k * n + ((j + 1) % n)
      indices.push(a - n, a, b, a - n, b, b - n)
    }
  for (const i of [0, rings.length - 1]) {
    const start = positions.length / 3
    positions.push(...rings[i].flat())
    for (let j = 1; j < n - 1; j++) {
      if (i) indices.push(start, start + j + 1, start + j)
      else indices.push(start, start + j, start + j + 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
function model([length, w, h, base, r, rear, tail, front, nose, belt], square) {
  const L = length / 2,
    A = base / 2,
    R = r + 0.045
  const cuts = [-L, -L + 0.055, -L + 0.18, 0, L - 0.18, L - 0.055, L]
  for (const s of [-1, 1]) {
    for (let j = 0; j <= 14; j++) cuts.push(s * A + R * Math.cos((PI * j) / 14))
    cuts.push(s * A - R - 0.023, s * A + R + 0.023)
  }
  const body = loft(
    cuts
      .sort((a, b) => a - b)
      .map((x) => {
        const d = Math.abs(Math.abs(x) - A)
        const z = d <= R + 0.0001 ? r + 0.032 + Math.sqrt(Math.max(0, R * R - d * d)) : r - 0.085
        const bend = Math.max(0, 1 - (L - Math.abs(x)) / 0.28) ** 2
        const width = w - bend * (square ? 0.075 : 0.159)
        const top =
          belt - (x > 0 ? (square ? 0.08 : 0.18) * Math.max(0, (x - nose) / (L - nose)) ** 1.6 : 0.033 * bend)
        const side = [
          [0, width - 0.055],
          [0.09, width - 0.012],
          [0.52, width],
          [0.8, width - 0.009],
          [0.94, width - 0.045],
          [1, width - 0.123],
          [1.016, width * 0.57],
        ]
        const edge = side.map(([p, v]) => [x, z + p * (top - z), v])
        return [
          ...edge,
          ...edge
            .slice()
            .reverse()
            .map(([a, b, c]) => [a, b, -c]),
        ]
      }),
  )
  // Крыша и стёкла с закруглёнными стойками и выпуклым лобовым стеклом.
  function ring(back, fore, width, z) {
    const d = square ? 0.045 : 0.109
    const side = [
      [back + 0.18, z, -width],
      [back + 0.041, z, -width + 0.075],
      [back, z, -width + 0.21],
      [back - d, z, 0],
      [back, z, width - 0.21],
      [back + 0.041, z, width - 0.075],
      [back + 0.18, z, width],
      [fore - 0.19, z, width],
      [fore - 0.04, z, width - 0.092],
      [fore, z, width - 0.21],
      [fore + d, z, 0],
      [fore, z, -width + 0.21],
      [fore - 0.04, z, -width + 0.092],
      [fore - 0.19, z, -width],
    ]
    return side.reverse()
  }
  const U = w - (square ? 0.107 : 0.164)
  const cabin = loft([
    ring(rear, nose, w - 0.059, belt - 0.062),
    ring(rear + 0.021, nose - 0.028, w - 0.061, belt + 0.012),
    ring(tail, front, U, h - 0.059),
  ])
  const roof = loft([
    ring(tail - 0.03, front + 0.03, U + 0.02, h - 0.078),
    ring(tail + 0.015, front - 0.014, U, h - 0.031),
    ring(tail + 0.16, front - 0.14, U - 0.119, h),
  ])
  return { body, cabin, roof, U }
}
const lamp = new T.CylinderGeometry(0.5, 0.5, 1, 16)
// У дальних машин сохраняем размеры дисков, шин, зеркал и фар, но тратим меньше граней на скругления.
distantVersion(wheel, new T.CylinderGeometry(0.5, 0.5, 1, 10))
distantVersion(tire, new T.TorusGeometry(0.79, 0.21, 4, 12))
distantVersion(mirror, new T.SphereGeometry(0.5, 6, 4))
distantVersion(lamp, new T.CylinderGeometry(0.5, 0.5, 1, 6))

const models = new Map()
export function parkedCar(x, y, paint, style, angle = -PI / 2) {
  const { at, b, line } = frame(x, y, angle)
  const [length, w, h, base, r, rear, tail, front, nose, belt] = profiles[style]
  const suv = style === 'niva' || style === 'creta',
    square = style === 'niva' || style === 'vaz2108'
  const L = length / 2,
    A = base / 2
  if (!models.has(style)) models.set(style, model(profiles[style], square))
  const { body, cabin, roof, U } = models.get(style)
  block(x, y, length + 0.05, w * 2 + 0.055, angle)
  instance(body, finish, paint, x, y, 0, 1, 1, 1, angle)
  instance(cabin, glass, 0x263244, x, y, 0, 1, 1, 1, angle)
  instance(roof, finish, paint, x, y, 0, 1, 1, 1, angle)
  b(0, 0, r, base + 0.52, w * 1.52, 0.17, rubber)
  const disk = (u, v, z, d, thick, c) =>
    instance(wheel, finish, c, ...at(u, v), z, d, d, thick, angle, PI / 2)
  const lens = (u, v, z, d, depth, c) =>
    instance(lamp, finish, c, ...at(u, v), z, d, d, depth, angle - PI / 2, PI / 2)
  const spokeCount = square ? 8 : style === 'rio' ? 6 : 5
  for (const s of [-1, 1]) {
    const side = s * (w - 0.045),
      top = s * U
    line(rear + 0.074, side, belt, tail + 0.062, top, h - 0.05, square ? 0.122 : 0.156, paint)
    line(nose - 0.058, side, belt, front - 0.041, top, h - 0.055, 0.082, paint)
    const mid = square ? -0.55 : -0.16
    line(mid, side, belt, mid - 0.095, top, h - 0.056, 0.105, trim)
    if (suv || style === 'focus') line(-1.18, side, belt, -1.06, top, h - 0.04, 0.103, paint)
    line(rear + 0.05, side, belt, nose - 0.05, side, belt, 0.038, trim)
    const doors = square ? [0.83] : [mid, 0.89]
    for (const u of doors) {
      line(u, s * (w + 0.003), r + 0.02, u + 0.036, s * (w - 0.005), belt - 0.105, 0.014, trim)
      b(
        u - (square ? 1.19 : 0.863),
        s * (w + 0.006),
        belt - 0.153,
        0.171,
        0.039,
        0.038,
        square ? trim : alloy,
      )
    }
    b(
      0,
      s * (w - 0.009),
      r + 0.022,
      base - 2 * r - 0.08,
      0.043,
      suv ? 0.109 : 0.043,
      suv || square ? trim : paint,
    )
    line(nose - 0.21, side, belt + 0.03, nose - 0.29, s * (w + 0.088), belt + 0.113, 0.049, trim)
    instance(
      mirror,
      finish,
      paint,
      ...at(nose - 0.285, s * (w + 0.105)),
      belt + 0.129,
      0.18,
      0.23,
      0.139,
      angle,
    )
    instance(
      mirror,
      glass,
      0x445661,
      ...at(nose - 0.358, s * (w + 0.109)),
      belt + 0.13,
      0.036,
      0.159,
      0.095,
      angle,
    )
    if (suv) {
      line(tail + 0.19, s * (U - 0.12), h + 0.041, front - 0.12, s * (U - 0.12), h + 0.041, 0.047, trim)
      for (const u of [tail + 0.2, front - 0.13]) b(u, s * (U - 0.12), h + 0.009, 0.13, 0.06, 0.099, trim)
    }
    for (const u of [-A, A]) {
      const z = r + 0.032
      disk(u, s * (w - 0.124), z, r * 2 + 0.068, 0.06, rubber)
      instance(tire, matte, rubber, ...at(u, s * (w - 0.071)), z, r, r * 1.58, r, angle)
      disk(u, s * (w - 0.016), z, r * 1.37, 0.099, alloy)
      disk(u, s * (w + 0.037), z, r * 1.16, 0.019, trim)
      disk(u, s * (w + 0.057), z, 0.101, 0.038, alloy)
      for (let j = 0; j < spokeCount; j++) {
        const a = (j * 2 * PI) / spokeCount
        line(
          u,
          s * (w + 0.054),
          z,
          u + Math.cos(a) * r * 0.603,
          s * (w + 0.048),
          z + Math.sin(a) * r * 0.603,
          square ? 0.031 : 0.043,
          alloy,
        )
      }
      for (let j = 0; j < 14; j++) {
        const a = (PI * j) / 14,
          t = a + PI / 14,
          R = r + 0.048
        line(
          u + R * Math.cos(a),
          s * w,
          z + R * Math.sin(a),
          u + R * Math.cos(t),
          s * w,
          z + R * Math.sin(t),
          suv ? 0.049 : 0.022,
          suv ? trim : paint,
        )
      }
      shadow(...at(u, s * 0.78), 1.09, 0.61, angle, 0.089)
    }
    const head = belt - (square ? 0.17 : 0.269)
    if (style === 'niva') {
      b(L + 0.01, s * 0.54, head, 0.055, 0.384, 0.268, trim)
      lens(L + 0.046, s * 0.54, head, 0.234, 0.035, alloy)
      lens(L + 0.067, s * 0.54, head, 0.195, 0.019, 0xf3ebd2)
      b(L + 0.02, s * 0.534, head + 0.166, 0.048, 0.224, 0.051, 0xe29d3a)
    } else {
      line(L + 0.01, s * 0.322, head, L - 0.044, s * (w - 0.129), head + 0.044, 0.159, trim)
      for (const i of [0, 1]) {
        const v = 0.415 + i * 0.146
        lens(L + 0.071 - i * 0.021, s * v, head + 0.014 + i * 0.019, 0.111, 0.023, 0xbcc4c5)
        lens(L + 0.084 - i * 0.021, s * v, head + 0.014 + i * 0.019, 0.073, 0.018, 0xf8f2d8)
      }
      line(L + 0.008, s * 0.322, head, L - 0.044, s * (w - 0.129), head + 0.044, 0.122, 0xb5c2c7)
      line(L - 0.05, s * (w - 0.15), head + 0.054, L - 0.28, s * (w - 0.026), head + 0.113, 0.086, 0xd3d9d7)
      b(L - 0.105, s * (w - 0.094), head + 0.04, 0.091, 0.069, 0.061, 0xf0922f)
    }
    const blade = nose + (square ? 0.024 : 0.062)
    line(blade, s * 0.57, belt + 0.054, blade + 0.015, s * 0.12, belt + 0.064, 0.021, trim)
    line(
      nose + 0.047,
      s * (w - 0.234),
      belt + 0.01,
      L - 0.228,
      s * (w - 0.211),
      belt - (square ? 0.024 : 0.094),
      0.012,
      trim,
    )
    b(s * (L + 0.093), 0, r + 0.223, 0.028, 0.526, 0.126, trim)
    b(s * (L + 0.11), 0, r + 0.224, 0.015, 0.495, 0.101, 0xdedbd1)
    b(s * (L + 0.119), 0.147, r + 0.224, 0.009, 0.009, 0.096, 0x444444)
    lens(L + 0.07, s * 0.535, r + 0.107, 0.074, 0.022, 0xd3cfc5)
    b(-L - 0.008, s * (w - 0.302), belt - 0.174, 0.043, 0.337, 0.145, 0xaf181f)
    line(
      -L + 0.01,
      s * (w - 0.157),
      belt - 0.18,
      -L + 0.21,
      s * (w - 0.016),
      belt - (style === 'focus' ? -0.038 : 0.113),
      0.119,
      0xad1d27,
    )
    b(-L - 0.033, s * (w - 0.315), belt - 0.164, 0.016, 0.196, 0.034, 0xe9c5a5)
    b(s * (L + 0.015), 0, r + 0.107, 0.084, w * 1.62, 0.105, square ? trim : paint)
  }
  b(L + 0.014, 0, belt - (square ? 0.18 : 0.26), 0.052, 0.702, style === 'niva' ? 0.254 : 0.161, trim)
  for (let j = 0; j < 3; j++)
    b(L + 0.043, 0, belt - (square ? 0.23 : 0.31) + j * 0.047, 0.013, 0.681, 0.012, alloy)
  b(L + 0.061, 0, r + 0.076, 0.029, 0.803, 0.088, rubber)
  b(-L - 0.045, 0.49, r - 0.026, 0.15, 0.103, 0.059, trim)
  if (style === 'niva') {
    instance(wheel, matte, rubber, ...at(-L - 0.138, 0), 1.02, 0.68, 0.68, 0.222, angle + PI / 2, PI / 2)
    instance(wheel, finish, trim, ...at(-L - 0.253, 0), 1.02, 0.429, 0.429, 0.026, angle + PI / 2, PI / 2)
  }
  shadow(x, y, length * 1.68, 3.8, angle, 0.091)
  shadow(x, y, length * 1.49, 3.11, angle, 0.092)
}
export function parking() {
  // Между рядами оставлен проход с проезда к горке и во двор.
  for (const [x, y, paint, style, turn] of [
    [21.64, 11.86, 0x2d6752, 'niva', 0.019],
    [24.42, 11.49, 0x293343, 'creta', -0.04],
    [27.16, 11.64, 0xebece8, 'focus', 0.02],
    [30.07, 11.69, 0xafbcc3, 'rio', -0.018],
    [32.68, 11.89, 0xe7e3da, 'kalina', 0.029],
    [35.34, 11.86, 0x424a55, 'creta', PI - 0.049],
    [38.05, 11.98, 0x374965, 'accent', 0.024],
    [47.9, 11.93, 0x29323e, 'focus', 0.046],
    [50.86, 11.88, 0x2d5483, 'vaz2110', PI + 0.01],
    [53.72, 11.93, 0xb7b9b8, 'focus', -0.039],
    [56.45, 11.83, 0x633f3b, 'creta', 0.023],
    [59.24, 11.82, 0x353b47, 'vaz2108', -0.014],
    [62.96, 11.83, 0x2454a2, 'rio', PI],
    [65.6, 11.82, 0xdadcda, 'kalina', -0.02],
    [68.33, 11.86, 0xf1eee5, 'accent', 0.02],
  ])
    parkedCar(x, y, paint, style, turn - PI / 2)
  parkedCar(73.46, 15.04, 0xb72627, 'rio', 0.03)
  parkedCar(73.49, 17.65, 0xdadada, 'focus', PI - 0.05)
  parkedCar(61.46, 6.11, 0xf1f0eb, 'vaz2110', PI + 0.04)
  parkedCar(65.9, 6.08, 0xd1d6db, 'creta', PI - 0.02)
}
