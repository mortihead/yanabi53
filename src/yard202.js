import * as T from 'three'
import { illuminate } from './night.js'
import { PI, canvas, box, frame, shadow, cyl, lampLight, pane } from './world.js'
import { glazing, compressor } from './frontage.js'
import { panelWall } from './openings.js'
import { yardPanel, yardJoint, yardJoints, windowColumns } from './cladding.js'

const white = 0xf2f1e9,
  wood = 0x855336,
  steel = 0x413b39
const wall = frame(164.5, 5)

// Карта пятен привязана к плоскости всего фасада, чтобы полосы под отливами
// совпадали с окнами и не повторялись на каждом фрагменте стены.
function cladding(windows) {
  const map = canvas(1536, 1728, (p, w, h) => {
    p.fillStyle = '#fff'
    p.fillRect(0, 0, w, h)
    // Собственная последовательность не сдвигает раскраску соседних домов.
    let seed = 202
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    p.scale(w / 25, h / 28.1)
    p.translate(12.5, 28.1)
    const streak = (x, y, length) => {
      for (let j = 0; j < 20; j++) {
        p.fillStyle = 'rgba(129,72,21,' + (0.008 + random() * 0.085) + ')'
        p.fillRect(x + (random() - 0.5) * 0.136, -y, 0.009 + random() * 0.043, random() * length)
      }
    }
    for (const [x, z, width, height] of windows) {
      for (const s of [-1, 1]) streak(x + (s * width) / 2, z - height / 2, 1.18)
    }
    for (let i = 0; i < 4400; i++) {
      p.fillStyle = 'rgba(140,106,65,.036)'
      p.fillRect(random() * 25 - 12.5, -random() * 28, 0.01 + random() * 0.14, random() * 0.95)
    }
    p.globalCompositeOperation = 'multiply'
    p.fillStyle = '#d9c49e'
    p.fillRect(-6.5, -4.1, 13, 4.1)
    p.globalCompositeOperation = 'source-over'
    // Следы побелки на цоколе.
    for (const x of [-6.25, -5.7, -4.11, 3.49, 5.41]) {
      const width = 0.4 + random() * 0.56
      const top = 0.81 + random() * 0.67
      for (let i = 0; i < 32; i++) {
        p.fillStyle = 'rgba(255,255,255,' + (0.32 + random() * 0.56) + ')'
        p.fillRect(x + (i * width) / 32, -top + random() * 0.047, width / 31, 0.52 + random() * 0.1)
      }
    }
    for (let i = 0; i < 2400; i++) {
      p.fillStyle = 'rgba(83,51,29,.19)'
      p.fillRect(random() * 13 - 6.5, -(random() ** 2) * 2.7, 0.009 + random() * 0.022, random() * 0.045)
    }
  })
  const material = new T.MeshLambertMaterial({ map })
  material.onBeforeCompile = (shader) => {
    illuminate(shader)
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `#include <uv_vertex>
      vec3 point=(instanceMatrix*vec4(position,1.)).xyz;
      vMapUv=vec2((point.x-152.)/25.,point.y/28.1);`,
    )
  }
  return { b: (u, v, z, w, d, h, c) => box(...wall.at(u, v), z, w, d, h, c, 0, false, material) }
}

function yardWindow(u, z, i) {
  const { b, at } = wall
  b(u, 0.04, z, 1.37, 0.056, 1.59, white)
  for (const [offset, width] of [
    [-0.439, 0.373],
    [0.217, 0.826],
  ]) {
    pane(
      ...at(u + offset, 0.083),
      0,
      width,
      1.47,
      z,
      [0x485c71, 0x65768a, 0x576574, 0x475465][i % 4],
      at(u, 0),
    )
  }
  b(u + 0.217, 0.112, z + 0.403, 0.865, 0.045, 0.053, white)
  b(u, 0.19, z - 0.778, 1.39, 0.31, 0.053, steel)
}

function glassBlocks(u) {
  const { b } = wall
  b(u, 0.1, 3.04, 2.14, 0.2, 0.91, 0xaaa18a)
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 4; j++) {
      const x = u + (i - 4.5) * 0.208,
        z = 3.04 + (j - 1.5) * 0.208
      const color = [0x476879, 0x355d73, 0x59818c, 0x527278, 0x3c5960][(i * 3 + j * j + i * j) % 5]
      pane(...wall.at(x, 0.207), 0, 0.193, 0.193, z, color)
      b(x, 0.224, z + 0.071, 0.156, 0.014, 0.011, 0x86a8ac)
      b(x - 0.067, 0.223, z, 0.012, 0.012, 0.138, 0x78979c)
    }
  }
}

function canopy() {
  const { b, line } = wall
  const slope = Math.atan2(0.78, 1.56)
  b(-0.12, 1.06, 2.79, 5.48, 1.75, 0.053, 0x1160c5, false, slope)
  for (let i = 0; i <= 54; i++) b(-2.82 + i * 0.1, 1.065, 2.823, 0.033, 1.759, 0.035, 0x237de1, false, slope)
  for (const s of [-1, 1]) {
    const x = -0.12 + 2.55 * s
    line(x, 0.29, 3.13, x, 1.77, 2.397, 0.072, 0x828684)
    line(x, 0.29, 2.36, x, 1.77, 2.397, 0.058, 0xb7bbb4)
    line(x, 0.29, 2.08, x, 1.12, 2.37, 0.055, 0x939694)
  }
  // Вертикальная перегородка из того же профлиста разделяет входы.
  b(-0.46, 0.86, 1.23, 0.063, 1.14, 2.46, 0x07579f, true)
  for (let i = 0; i < 15; i++) {
    const v = 0.34 + i * 0.077,
      h = 3.14 - (v - 0.28) * 0.5
    b(-0.46, v, h / 2, 0.106, 0.063, h, 0x176ec0)
  }
  lampLight(...wall.at(-1.15, 0.397), 2.39, 0, 0.19, 0.17, 0.13)
}

function serviceDoor() {
  const { b, sign } = wall
  b(1.86, 0.315, 1.07, 1.32, 0.08, 2.14, 0x585352)
  b(1.86, 0.363, 1.01, 1.16, 0.031, 1.98, 0x252326)
  b(1.86, 0.39, 0.093, 1.2, 0.23, 0.09, 0x756b60)
  sign(1.086, 0.329, 1.66, 0.2, 0.17, 'СЛУЖЕБНОЕ', 'white', '#315c95', 0.33)
  sign(0.72, 0.326, 1.21, 0.17, 0.14, 'К.К.', '#66483e')
  sign(0.72, 0.326, 1.08, 0.12, 0.13, '3', '#66483e')
  wall.line(0.79, 0.72, 0.24, 0.92, 0.44, 1.38, 0.026, 0x886141)
  b(0.79, 0.72, 0.177, 0.263, 0.096, 0.137, 0x8e704d)
  wall.line(1.48, 0.404, 0.18, 1.6, 0.404, 0.92, 0.042, 0x853323)
  wall.line(1.6, 0.404, 0.92, 1.77, 0.404, 0.92, 0.042, 0x853323)
  const door = frame(...wall.at(2.46, 0.375), 1.08)
  door.b(0.58, 0, 1.05, 1.16, 0.074, 2.06, 0x894834, true)
  for (const z of [0.08, 0.95, 2.03]) door.b(0.58, 0.05, z, 1.16, 0.036, 0.055, steel)
  for (const x of [0.03, 1.13]) door.b(x, 0.05, 1.06, 0.054, 0.03, 1.97, steel)
  door.b(1.07, 0.08, 1.07, 0.075, 0.05, 0.18, 0xacaaa1)
}

function utilities() {
  const { b, line, sign } = wall
  for (const h of [3.77, 3.832]) {
    b(0, 0.333, h, 25, 0.032, 0.031, 0x323136)
    for (let i = -12; i <= 12; i++) b(i, 0.356, h, 0.029, 0.036, 0.052, 0x8c8275)
  }
  line(2.78, 0.344, 3.77, 2.78, 0.344, 3.26, 0.035, steel)
  line(2.78, 0.344, 3.26, 2.59, 0.344, 3.11, 0.035, steel)
  line(-1.98, 0.35, 3.75, -1.98, 0.35, 3.16, 0.033, steel)
  b(-2.28, 0.376, 3.65, 0.18, 0.18, 0.21, 0xc3bfb4)
  line(-2.28, 0.39, 3.57, -2.28, 0.61, 3.48, 0.06, steel)
  b(-2.28, 0.68, 3.51, 0.112, 0.29, 0.105, white, false, 0.27)
  b(-2.28, 0.824, 3.467, 0.087, 0.019, 0.069, 0x2a2a2d, false, 0.27)
  cyl(...wall.at(-2.87, 0.445), 0.97, 0.044, 1.94, 0xdda327, true)
  cyl(...wall.at(-2.87, 0.445), 0.82, 0.094, 0.18, 0xe6a423)
  line(-2.87, 0.445, 1.94, -2.87, 0.265, 2.08, 0.079, 0x427058)
  b(-2.87, 0.52, 0.97, 0.18, 0.058, 0.032, steel)
  b(-2.14, 0.32, 1.32, 0.48, 0.052, 0.77, 0x455475)
  b(-2.14, 0.35, 1.32, 0.445, 0.024, 0.72, 0xd4d0bf)
  sign(-2.14, 0.369, 1.603, 0.41, 0.071, 'ОБЪЯВЛЕНИЯ', '#31345b')
  for (let j = 0; j < 12; j++)
    b(-2.16, 0.368, 1.5 - j * 0.041, 0.27 + 0.075 * Math.cos(j), 0.01, 0.012, 0x878887)
}

function entrance(panels, gaps) {
  const { b, sign } = wall
  panelWall(panels, -6.5, 6.5, 0, 4.1, 0.26, 0.26, 0xffffff, gaps)
  for (const side of [-1, 1]) {
    glassBlocks(side * 4.7)
    b(side * 11.5, 0.13, 2.05, 2, 0.26, 4.1, 0xd9c49e)
    b(side * 8.5, 0.13, 3.92, 4, 0.26, 0.36, 0xcdbb9e)
    b(side * 4.76, 0.268, 0.174, 3.48, 0.039, 0.348, 0xa38968)
    for (const z of [1.32, 2.56, 3.53]) b(side * 4.75, 0.267, z, 3.5, 0.024, 0.022, 0xb9a482)
    for (const u of [3.58, 4.71, 5.82]) {
      b(side * u, 0.266, 1.29, 0.019, 0.026, 2.58, 0xb29b7a)
      b(side * u, 0.266, 3.823, 0.019, 0.026, 0.55, 0xb29b7a)
    }
  }
  b(0, 0.276, 1.59, 6.02, 0.049, 3.18, 0xe8e8de)
  b(-0.03, 0.3, 1.53, 5.41, 0.03, 3.06, 0xb7d2d4)
  b(-1.27, 0.367, 1.115, 1.32, 0.133, 2.23, 0x382e2c, true)
  b(-1.27, 0.448, 1.1, 1.214, 0.062, 2.115, 0x59423b)
  b(-1.71, 0.501, 1.35, 0.122, 0.054, 0.365, 0x282b2d)
  for (let i = 0; i < 12; i++)
    b(-1.71 + ((i % 3) - 1) * 0.031, 0.534, 1.36 - Math.floor(i / 3) * 0.035, 0.021, 0.015, 0.022, 0xacadac)
  b(-1.71, 0.532, 1.46, 0.073, 0.018, 0.042, 0x629772)
  b(-1.57, 0.54, 0.988, 0.038, 0.115, 0.218, 0x302a29)
  sign(-1.57, 0.336, 2.373, 0.424, 0.148, 'П 1', 'white', '#264d88')
  sign(-1.57, 0.336, 2.26, 0.424, 0.083, 'КВ. 1-28', 'white', '#264d88')
  b(-0.18, 1, 0.057, 5.94, 1.67, 0.106, 0x97928a)
  canopy()
  serviceDoor()
  utilities()
  shadow(164.5, 5.83, 6.94, 3.5, 0, 0.119)
}

// Слева и справа от лестничных окон по две смежные лоджии.
// Снизу вверх указаны белый профиль, дерево и старые серые экраны.
const finishes = [
  ['white', 'white', 'old', 'white', 'old', 'white', 'white'],
  ['wood', 'old', 'wood', 'white', 'old', 'wood', 'old'],
  ['white', 'white', 'white', 'wood', 'white', 'wood', 'white'],
  ['wood', 'wood', 'old', 'wood', 'white', 'white', 'old'],
]

function balconyPair(side, row, z) {
  const u = side * 6.4
  const { b, at } = frame(...wall.at(u, 0))
  const bottom = z - 1.54
  b(0, 0.866, bottom, 7.37, 1.25, 0.148, 0x897d6d)
  b(0, 0.88, bottom - 0.077, 0.035, 1.18, 0.014, 0x676056)
  b(0, 1.48, bottom, 7.39, 0.062, 0.125, 0x51483e)
  if (row === 6) b(0, 0.88, bottom + 2.9, 7.49, 1.32, 0.153, 0x666258)
  for (const s of [-1, 1]) {
    const index = (side > 0 ? 2 : 0) + (s > 0 ? 1 : 0)
    const type = finishes[index][row]
    const modern = type === 'white'
    const trim = modern ? white : type === 'wood' ? wood : 0x564239
    const panel = modern ? 0xe4e7e6 : [0xaba899, 0xb7b4a8, 0xc0b89f, 0x9b9b93][(index + row) % 4]
    const x = s * 2.016
    const face = frame(...at(x, 0))
    b(x, 1.397, bottom + 0.59, 3.295, 0.146, 1.055, panel)
    if (modern) {
      for (let j = -15; j <= 15; j++) b(x + j * 0.104, 1.48, bottom + 0.59, 0.026, 0.031, 1.055, 0xc6cece)
    } else {
      for (let j = -2; j <= 2; j++) {
        b(x + j * 0.812, 1.48, bottom + 0.59, 0.026, 0.028, 1.055, 0x53463a)
        if ((row + j) % 3 === 0) b(x + j * 0.812 + 0.04, 1.474, bottom + 0.89, 0.039, 0.013, 0.434, 0x967858)
      }
    }
    const width = modern && row % 3 === 0 ? 2.68 : 3.29
    const shift = (3.29 - width) / 2
    glazing(face, -s * shift, bottom + 1.97, width, modern ? 4 : 5, trim, index + row, 1.389, 1.738, !modern)
    if (shift) b(x + s * (1.645 - shift), 1.415, bottom + 1.97, shift * 2, 0.115, 1.74, panel)
    b(x, 1.48, bottom + 1.114, 3.32, 0.175, 0.064, modern ? 0xb7bdbe : steel)
    // Боковины на нижней лоджии обшиты узкой деревянной вагонкой.
    const end = frame(...at(s * 3.614, 0.856), (-s * PI) / 2)
    end.b(0, 0, bottom + 0.59, 1.22, 0.093, 1.06, panel)
    if (!modern && (row === 0 || row === 2)) {
      end.b(0, 0, bottom + 1.97, 1.22, 0.104, 1.74, wood)
      for (let j = 0; j < 16; j++) end.b(0, 0.06, bottom + 1.16 + j * 0.107, 1.22, 0.02, 0.018, 0x613c27)
    } else glazing(end, 0, bottom + 1.97, 1.22, 2, trim, row, 0.006, 1.74, !modern)
    end.b(0, 0.047, bottom + 1.12, 1.24, 0.11, 0.064, steel)
  }
  b(
    0,
    1.3,
    bottom + 1.45,
    0.75,
    0.19,
    2.77,
    [0x744932, 0x755642, 0x955335, 0x6a483d, 0xc2c3bd, 0x9a927f, 0x68605b][row],
  )
  for (let j = -3; j <= 3; j++) b(0.107 * j, 1.473, bottom + 1.45, 0.023, 0.034, 2.79, steel)
  for (let j = 0; j < 9; j++) b(0, 1.482, bottom + 0.16 + 0.32 * j, 0.757, 0.035, 0.025, steel)
}

export function infillYard() {
  const gaps = [-4.7, 4.7].map((x) => [x, 3.04, 2.14, 0.91])
  const { b } = wall
  const windows = []
  const columns = [
    [-11.26, 1.37],
    [-1.54, 1.37],
    [1.54, 1.37],
    [11.26, 1.37],
  ]
  for (let i = 0; i < 8; i++) {
    const z = 5.7 + i * 2.9
    for (const [x, w] of columns) {
      windows.push([x, z, w, 1.59])
      yardWindow(x, z, i)
    }
    for (const s of [-1, 1]) {
      if (i === 0) {
        for (const x of [s * 4.52, s * 8.34]) {
          windows.push([x, z, 2.16, 1.59])
          glazing(wall, x, z, 2.16, 2, white, 3, 0.036, 1.59, true)
          b(x, 0.19, z - 0.78, 2.18, 0.31, 0.058, steel)
        }
      } else balconyPair(s, i - 1, z)
    }
    for (const dz of [-0.822, 0.817]) b(0, 0.265, z + dz, 25, 0.016, 0.026, yardJoint)
  }
  const panels = cladding([...windows, ...gaps])
  entrance(panels, gaps)
  panelWall(panels, -12.5, 12.5, 4.1, 28.1, 0.26, 0.26, yardPanel, windows)
  yardJoints(wall, -12.5, 12.5, 4.1, 28.1, 0.26, windowColumns(windows))
  for (const u of [-12.01, -10.51, -2.27, -0.82, 0.82, 2.27, 10.51, 12.01])
    b(u, 0.267, 16.1, 0.021, 0.022, 24, 0xbeaf96)
  for (const [x, z] of [
    [-2.46, 15.78],
    [2.47, 18.75],
    [10.49, 21.64],
  ])
    compressor(wall, x, z, 0.27)
  b(0, 0.11, 28.16, 25, 0.58, 0.115, 0x635e55)
}
