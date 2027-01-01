import { PI, box, block, cyl, frame, lampLight, shadow, setSeed, wall } from './world.js'
import { wheel } from './garden51.js'
import { glazing, compressor } from './frontage.js'
import { parkedCar } from './parking.js'
import { leafyTree, shrubs } from './trees.js'

const white = 0xe9ebe6
const wood = 0x6a4833
const ochre = 0xe5ae47
const zinc = 0xc9d2d6
const edge = 0x675a4f

// По этажам снизу вверх. На углу над старой столяркой стоит белая лоджия из профлиста.
const stacks = ['дбжжбдбж', 'ждбжбжбб', 'бждбжжбд', 'бжбждббж']
function loggia(face, u, base, pitch, row, column) {
  const { b, at, angle } = face
  const style = stacks[column][row]
  const ribbed = style === 'б'
  const timber = style === 'д'
  const trim = timber ? wood : white
  const panel = ribbed ? zinc : ochre
  const key = row + column * 3
  const width = 4.12
  b(u, 0.6, base + 0.066, width + 0.05, 1.24, 0.132, 0x94897b)
  b(u, 1.13, base + 0.647, width, 0.127, 1.02, panel)
  for (const h of [0.164, 1.134]) b(u, 1.201, base + h, width, 0.045, 0.046, ribbed ? white : edge)
  if (ribbed) {
    for (let j = -17; j <= 17; j++) b(u + j * 0.116, 1.203, base + 0.646, 0.029, 0.028, 0.943, 0xa2adb1)
  } else {
    for (const s of [-1, 1]) b(u + (s * width) / 6, 1.197, base + 0.646, 0.018, 0.016, 0.937, 0x92703e)
  }
  for (const s of [-1, 1]) {
    const x = u + s * (width / 2 - 0.05)
    b(x, 0.54, base + 0.647, 0.099, 1.09, 1.02, panel)
    if (timber) {
      for (let j = 0; j < 9; j++)
        b(
          x,
          0.057 + j * 0.114,
          base + 1.995,
          0.098,
          0.112,
          1.687,
          [0x735640, 0x806454, 0x644939][(j + key) % 3],
        )
    } else {
      const side = frame(...at(x, 0.52), angle - (s * PI) / 2)
      glazing(side, 0, base + 2, 1.04, 1, white, key + 1, -0.11, 1.69)
    }
  }
  glazing(face, u, base + 2, width - (timber ? 0.12 : 0.21), timber ? 7 : 5, trim, key, 1.04, 1.69, timber)
  b(u, 1.122, base + 1.158, width + 0.016, 0.172, 0.042, ribbed ? white : edge)
  if (row === 7) b(u, 0.61, base + pitch, width + 0.12, 1.29, 0.13, 0x776e65)
}

// На юго-западном углу метр первого этажа отдан проходу.
// Выше перекрытия сохраняется полный контур здания.
export function shell493(x, y, w, d, height, tone) {
  const end = y + d / 2
  box(x, y - 0.35, height / 2, w - 0.6, d - 1.3, height, tone, 0, false, wall)
  box(x + 2.475, end - 0.65, height / 2, w - 5.55, 0.7, height, tone, 0, false, wall)
  block(x, y - 0.5, w, d - 1)
  block(x + 2.625, end - 0.5, w - 5.25, 1)
  box(x, y - 0.5, 0.4, w + 0.08, d - 0.92, 0.8, 0x777e84)
  box(x + 2.625, end - 0.46, 0.4, w - 5.17, 1, 0.8, 0x777e84)
  box(x - w / 2 + 0.15, end - 1.15, 1.65, 0.3, 0.3, 3.3, tone, 0, false, wall)
}

export function section493(face, panels, u, index, pitch, yard) {
  const { b } = face
  const last = yard && index === 3
  const bay = u + (last ? 5.82 : -4.14)
  for (let row = 0; row <= 8; row++) {
    const base = 3.9 + (row - 1) * pitch
    const z = row ? base + 1.59 : 2.08
    const key = row + index * 2
    if (last) {
      panels.window(u - 6.96, z, 1.42, 1.49, 2, key)
      panels.window(u - 3.49, z, 1.34, 1.49, 2, key + 1)
      panels.window(u + 2.66, z, 1.28, 1.49, 2, key + 2)
    } else {
      panels.window(u - 7.51, z, 1.09, 1.49, 2, key)
      panels.window(u + 2.89, z, 1.41, 1.49, 2, key + 2)
      panels.window(u + 6.05, z, 2.09, 1.49, 3, key + 4)
    }
    if (!yard || row)
      panels.window(u, z - (yard ? 0.69 : 0), yard ? 2.34 : 1.31, yard ? 0.91 : 1.49, yard ? 3 : 2, key)
    if (!row) {
      panels.window(bay, z, 2.21, 1.59, 3, key + 1)
      continue
    }
    loggia(face, bay, base, pitch, row - 1, index)
    if (!last && key % 6 === 3) compressor(face, u + 4.18, z - 0.82, 0.03)
    if (!index && yard && row <= 2) {
      // Серая заплата обходит оконный проём со всех сторон.
      const center = u - 7.51
      for (const s of [-1, 1]) {
        b(center + s * 0.919, 0.039, z - 0.14, 0.748, 0.083, pitch, 0x928a80)
        b(center, 0.039, z + s * 1.095 - 0.07, 1.09, 0.083, 0.7 - s * 0.14, 0x928a80)
      }
      if (row === 2) compressor(face, u - 8.19, z - 1.042, 0.085)
    }
  }
}

export function gasPipe493({ at, b }, length) {
  const color = 0xeab123
  const start = -length / 2 + 2.41
  const span = length - 2.83
  b(start + span / 2, 0.218, 3.28, span, 0.093, 0.093, color)
  cyl(...at(start, 0.218), 1.64, 0.057, 3.32, color)
  for (const z of [0.78, 0.89, 1.04]) cyl(...at(start, 0.218), z, 0.104, 0.063, 0x696761)
  for (let x = start; x < length / 2; x += 3.72) b(x, 0.124, 3.226, 0.041, 0.297, 0.041, edge)
}

export function yard493(path, lamp) {
  setSeed(493)
  // Между машинами у подъездов и поперечными карманами остаётся сквозной проезд.
  path(46.43, 102, 46.43, 175.5, 6.14)
  path(51.98, 106, 51.98, 177.8, 1.9, true)
  for (const [from, to] of [
    [106, 114.2],
    [116.94, 131.83],
    [134.55, 149.44],
    [152.18, 167.07],
    [169.81, 176.8],
  ]) {
    box(49.55, (from + to) / 2, 0.067, 0.15, to - from, 0.159, 0xb7af9c)
    box(51, (from + to) / 2, 0.07, 0.11, to - from, 0.137, 0xaaa18c)
  }
  for (const [from, to] of [
    [106, 119.3],
    [129.7, 132.8],
    [134.45, 137],
    [150.1, 153.3],
    [155, 158],
  ])
    box(43.34, (from + to) / 2, 0.065, 0.142, to - from, 0.158, 0xb7af9c)
  for (const [y, color, type, angle] of [
    [110.74, 0xadb4b5, 'granta', 1.57],
    [120.13, 0xefece2, 'lanos', -1.6],
    [126.43, 0x33404c, 'niva', 1.54],
    [138.54, 0x384043, 'granta', -1.55],
    [145.49, 0x9b2f26, 'vaz2110', 1.58],
    [155.67, 0xd7d8ce, 'vaz2107', 1.52],
    [162.88, 0x627582, 'volga', -1.55],
    [172.2, 0x8e3131, 'granta', 1.59],
  ])
    parkedCar(48.27, y, color, type, angle)
  for (const [from, to] of [
    [119.3, 129.7],
    [137, 150.1],
  ])
    path(38.26, (from + to) / 2, 43.58, (from + to) / 2, to - from)
  for (const [y, color, type, angle] of [
    [120.62, 0x333d44, 'lanos', 0.052],
    [123.22, 0xae4534, 'vaz2107', -0.032],
    [125.84, 0x859790, 'vaz2110', PI - 0.044],
    [128.36, 0xe3e1d8, 'granta', 0.008],
    [138.32, 0xc0c4c6, 'vaz2110', -0.051],
    [140.95, 0x556443, 'niva', 0.023],
    [143.57, 0xd2c5ad, 'volga', PI + 0.008],
    [146.19, 0x596573, 'lanos', 0.055],
    [148.78, 0xa6a6a8, 'granta', -0.029],
  ])
    parkedCar(40.91, y, color, type, angle)
  path(41.16, 172.1, 43.58, 172.1, 4.84)
  parkedCar(42.54, 172.05, 0x253741, 'vaz2107', -1.6)
  parkedCar(45.4, 172.0, 0xdfdaca, 'granta', 1.55)
  for (const y of [114.7, 136.2, 155.8]) lamp(43.06, y, -PI / 2)
  for (const [x, y, h] of [
    [42.52, 106.4, 8.8],
    [42.89, 111.97, 7.3],
    [42.61, 117.7, 9.3],
    [41.58, 132.14, 8.4],
    [41.76, 151.65, 7.6],
    [42.86, 164.31, 7.2],
    [50.22, 111.9, 3.8],
    [50.18, 118.16, 4.76],
    [50.31, 124.4, 6.12],
    [50.15, 129.7, 4.47],
    [50.28, 140.36, 5.25],
    [50.26, 147.2, 3.76],
    [50.22, 158.96, 5.8],
    [50.2, 172.6, 4.22],
  ])
    leafyTree(x, y, h)
  for (const y of [109.5, 112.9, 119, 124.8, 128.8, 136.45, 140.2, 146.8, 154.6, 161.4, 170.8])
    shrubs(50.28, y, 0.56)
}

export function entry493({ at, b, sign, angle }, u) {
  const green = 0x287649
  b(u, 0.06, 1.41, 3.42, 0.12, 2.82, green)
  b(u, 0.72, 0.069, 3.82, 1.5, 0.138, 0x88847b)
  b(u, 0.79, 2.88, 3.78, 1.69, 0.18, 0xb5b3ac)
  b(u, 1.64, 2.885, 3.83, 0.046, 0.215, 0x969da2)
  b(u - 0.4, 0.73, 1.46, 0.115, 1.43, 2.81, 0xc3bdb0, true)
  for (const s of [-1, 1]) {
    const x = u + 0.98 * s
    b(x, 0.139, 1.128, 1, 0.062, 2.1, 0x43433f)
    b(x, 0.174, 1.128, 0.94, 0.026, 2.04, 0x72787a)
    b(x - 0.34, 0.217, 1.09, 0.038, 0.071, 0.28, 0x333632)
    b(x, 0.17, 2.47, 0.226, 0.112, 0.191, 0xdedbc8)
    cyl(...at(u + s * 1.67, 1.43), 1.41, 0.048, 2.82, green, true)
  }
  b(u + 0.023, 0.15, 1.76, 0.545, 0.064, 0.78, 0xbebca6)
  for (let i = 0; i < 6; i++)
    b(
      u + (i % 2) * 0.233 - 0.099,
      0.19,
      1.526 + Math.floor(i / 2) * 0.23,
      0.205,
      0.012,
      0.191,
      i % 3 ? 0xeee9d9 : 0xb8c1c7,
    )
  b(u + 0.391, 0.162, 1.295, 0.136, 0.093, 0.31, 0x232524)
  sign(u + 1.24, 0.134, 2.31, 0.33, 0.176, 'П. 4', 'white', '#224072')
  b(u + 1.91, 1.21, 0.38, 0.364, 0.412, 0.582, 0x33669d, true)
  b(u + 1.91, 1.21, 0.675, 0.336, 0.38, 0.018, 0x242727)
  lampLight(...at(u, 0.83), 2.75, angle)
  shadow(...at(u, 0.72), 5.31, 3.98, 0, 0.149)
}

export function passage493(path, height, pitch) {
  // Дворовый фасад 49/3 и торец 49/2 сходятся над пешеходной дорожкой.
  const ceiling = 3.3
  const gap = 2.125
  const mid = 176.25 + gap / 2
  box(55, 177.8125, (height + ceiling) / 2, 4, 1.125, height - ceiling, 0xe2afa2, 0, false, wall)
  box(55.625, 176.75, ceiling - 0.045, 5.25, 1, 0.09, 0xada18d)
  box(55, mid, height + 0.08, 4.25, gap, 0.16, 0x565557)
  box(55, 177.8125, ceiling - 0.037, 4.035, 1.125, 0.074, 0xada18d)
  for (let i = 0; i <= 8; i++) box(52.988, 177.8125, 3.9 + i * pitch, 0.025, 1.125, 0.036, 0xbf9589)
  const front = frame(53, 176.25, PI / 2)
  const side = frame(53, 178.375, PI)
  front.sign(-0.355, 0.04, 2.03, 0.44, 0.34, '49/3', 'white', '#204478')
  front.b(0.691, 0.215, 3.28, 2.34, 0.093, 0.093, 0xeab123)
  front.b(1.906, 0.215, 3.132, 0.093, 0.093, 0.39, 0xeab123)
  side.b(5.1, 0.219, 2.986, 9.83, 0.093, 0.093, 0xeab123)
  for (let i = 0; i < 4; i++) side.b(0.84 + i * 2.7, 0.134, 2.92, 0.072, 0.31, 0.083, 0x95712e)
  side.b(5, 0.128, 3.381, 10, 0.044, 0.038, 0x383432)
  front.b(-4.8, 0.125, 3.381, 13.63, 0.045, 0.038, 0x383432)
  for (const u of [0.45, 1.64, 2.83, 4.92, 6.14, 8.22, 9.41])
    side.b(u, 0.034, 1.89, 0.032, 0.017, 3.76, 0xbeaf99)
  for (const s of [-1, 1]) {
    box(55, mid + s * 1.031, 0.416, 4, 0.082, 0.832, 0x73777b)
    box(55, mid + s * 1.031, 3.15, 4, 0.073, 0.144, 0x8b7e71)
  }
  lampLight(55, mid, 3.188, 0, 0.52, 0.18, 0.075)
  shadow(55, mid, 8, 3.85, 0, 0.11)
  path(50.85, mid, 58.25, mid, 2.04, true)
  path(57.1, mid, 64, 183, 1.96, true)
  path(64, 183, 78, 190, 1.96, true)
  // Окантовка палисадника из вкопанных окрашенных шин.
  path(41.6, 176.01, 51.25, 176.01, 1.21, true)
  path(41.6, 176.01, 41.6, 179.1, 1.25, true)
  for (let i = 0; i < 11; i++) wheel(43.44 + 0.66 * i, 176.91, false, i % 3 ? 0x356764 : 0x344c50, 0)
  wheel(50.14, 177.54, false, 0x356764)
  leafyTree(47.9, 177.53, 3.54)
  shrubs(46.43, 177.48, 0.58)
}
