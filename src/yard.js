import {
  PI,
  box,
  frame,
  beam,
  cyl,
  shadow,
  block,
  blob,
  surface,
  footprints,
  rand,
  setSeed,
} from './world.js'
import { annex } from './annex.js'
import { parking } from './parking.js'

const red = 0xc43936,
  blue = 0x2483b9,
  green = 0x27835c,
  yellow = 0xf5c033,
  steel = 0x585453

function gardenFence(x, y, u, v, count) {
  const a = Math.atan2(v - y, u - x)
  const l = Math.hypot(u - x, v - y)
  const { b, line } = frame(x, y, a)
  const w = l / count
  block((x + u) / 2, (y + v) / 2, l, 0.063, a)
  for (let i = 0; i < count; i++) {
    const c = [red, blue, green, blue][i % 4]
    const start = i * w
    b(start, 0, 0.252, 0.047, 0.052, 0.505, c)
    for (const z of [0.11, 0.453]) {
      b(start + w / 2, 0, z, w, 0.038, 0.037, c)
      line(start, 0, z, start + w, 0, 0.563 - z, 0.029, c)
    }
  }
  b(l, 0, 0.252, 0.047, 0.052, 0.505, blue)
}

function bins(x, y, a) {
  const { b, at } = frame(x, y, a)
  for (const i of [-0.54, 0.54]) {
    b(i, 0, 0.545, 0.96, 0.78, 0.825, 0x444946, true)
    b(i, 0, 0.93, 1, 0.825, 0.088, 0x303636)
    b(i, 0, 0.982, 0.903, 0.697, 0.023, 0x242625)
    for (const s of [-1, 1]) {
      b(i + s * 0.466, 0, 0.56, 0.035, 0.804, 0.82, 0x473e35)
      b(i, s * 0.41, 0.779, 0.25, 0.06, 0.062, 0x252928)
      for (const t of [-1, 1]) {
        cyl(...at(i + s * 0.36, t * 0.29), 0.105, 0.056, 0.16, 0x282e2e)
      }
    }
    shadow(...at(i, 0), 1.69, 1.3, a, 0.096)
  }
}

function pigeon(x, y, a) {
  const { at, line } = frame(x, y, a)
  blob(x, y, 0.155, 0.252, 0.146, 0.156, 0x586371, true)
  blob(...at(0.104, 0), 0.223, 0.116, 0.115, 0.137, 0x354854, true)
  blob(...at(0.127, 0), 0.287, 0.088, 0.084, 0.085, 0x394251, true)
  line(0.141, 0, 0.282, 0.206, 0, 0.27, 0.021, 0x453e30)
  line(-0.061, 0, 0.169, -0.212, 0, 0.197, 0.056, 0x343542)
  for (const s of [-1, 1]) {
    line(-0.119, s * 0.049, 0.183, 0.034, s * 0.064, 0.14, 0.057, 0x424652)
    line(0, s * 0.029, 0.122, 0.01, s * 0.029, 0.041, 0.013, 0x8e5040)
  }
  shadow(x, y, 0.49, 0.28, a, 0.049)
}

function roundabout(x, y) {
  cyl(x, y, 0.175, 1.07, 0.126, 0x7b553b)
  cyl(x, y, 0.456, 0.067, 0.9, steel, true)
  for (let i = 0; i < 4; i++) {
    const { b, line } = frame(x, y, (i * PI) / 2)
    b(0.757, 0, 0.416, 0.284, 0.774, 0.071, i % 2 ? red : blue, true)
    for (const s of [-1, 1]) {
      line(0.78, s * 0.36, 0.203, 0.86, s * 0.36, 0.704, 0.042, red)
      line(0.88, s * 0.36, 0.68, 0.39, s * 0.36, 0.68, 0.039, red)
    }
    b(0.852, 0, 0.684, 0.044, 0.76, 0.045, red)
    b(0.391, 0, 0.684, 0.044, 0.76, 0.045, red)
  }
  shadow(x, y, 3.35, 3.35)
}

function bars(x, y, a) {
  const { b, at } = frame(x, y, a)
  for (let i = 0; i <= 3; i++) {
    const c = [red, green, yellow, blue][i % 4]
    const h = 2.28 - i * 0.22
    cyl(...at(i * 1.63, 0), h / 2 + 0.116, 0.044, h + 0.232, c, true)
    b(i * 1.63 - 0.815, 0, h + 0.222, 1.66, 0.054, 0.054, c)
  }
  cyl(...at(-1.63, 0), 1.25, 0.046, 2.5, red, true)
  for (let i = 0; i < 8; i++) b(0.815, 0, 0.25 + i * 0.26, 1.61, 0.043, 0.043, blue)
}

// Светлая кровля длинной одноэтажной постройки за зелёным забором.
function shed() {
  footprints.push([25, 28.95, 17.4, 3.4, ''])
  box(33.7, 30.65, 1.24, 17.4, 3.4, 2.48, 0x8d6651, 0, true)
  for (let side of [-1, 1]) box(33.7 + side * 8.74, 30.65, 1.21, 0.109, 3.49, 2.4, 0xb7b2aa)
  for (let i = 0; i < 42; i++) box(33.7 + 8.807, 29 + i * 0.081, 1.21, 0.014, 0.022, 2.4, 0x99978c)
  box(33.7, 30.65, 2.52, 17.86, 3.87, 0.17, 0xcac8c2, 0, false, undefined, 0.061)
  for (let i = 0; i < 6; i++) {
    const x = 26.49 + i * 2.88
    box(x, 28.913, 1.11, 2.55, 0.09, 2.22, [0x777e7a, 0x6a4940, 0x8d9190, 0x65594f][i % 4])
    box(x, 28.855, 1.11, 0.028, 0.03, 2.22, steel)
    box(x, 28.78, 2.63, 2.88, 0.087, 0.121, 0xdedbcf)
  }
}

function concretePole(x, y) {
  const { b, sign } = frame(x, y, PI / 2 + 0.34)
  b(0, 0, 4.52, 0.244, 0.228, 9.04, 0xa39e91, true)
  for (let i = 0; i < 3; i++) b(0, 0, 1.92 + i * 0.19, 0.251, 0.235, 0.075, i === 1 ? 0xece6d5 : red)
  for (const [z, color] of [
    [1.14, 0xe8c332],
    [1.53, 0xe3e0ce],
    [1.74, 0xcacdc9],
  ]) {
    b(0, 0.122, z, 0.192, 0.019, 0.24, color)
    for (let i = 0; i < 6; i++) b(0, 0.135, z + 0.07 - i * 0.026, i % 2 ? 0.115 : 0.164, 0.009, 0.009, steel)
  }
  sign(0, 0.138, 1.271, 0.172, 0.042, 'РЕМОНТ', '#343230', '#ebc630')
}

function paving(path) {
  // Сквозной проезд, парковочные карманы и узкий газон между двумя дорожками.
  const worn = surface('#a39889', 0.074, 6)
  const lane = (...args) => path(...args, false, false, worn)
  lane(19.65, 7.62, 64.43, 7.62, 3.82)
  lane(64.43, 7.89, 67.5, 7.89, 4.36)
  lane(9.45, 9.38, 19.65, 9.38, 10.14)
  lane(12, 14.45, 12, 21, 5)
  lane(19.65, 12.02, 64.43, 12.02, 4.98)
  lane(59, 5.254, 67.5, 5.254, 0.912)
  lane(67.5, 5.649, 68.7, 5.649, 1.702)
  path(7, 1.99, 66, 1.99, 2.05, true)
  path(21, 5.31, 60, 5.31, 0.86, true)
  for (const [a, b] of [
    [9.55, 21.7],
    [29.2, 31.6],
    [38.3, 44.1],
    [55.2, 60],
  ]) {
    path(a, 4.31, b, 4.31, 2.74, true)
  }
  lane(64.43, 12.02, 75.5, 12.02, 4.98)
  lane(70.8, 19.7, 75.5, 19.7, 10.38)
  path(15, 15.72, 59, 15.72, 1.46, true)
  path(44, 14.4, 44, 33, 1.75, true)
  path(46, 27.38, 59.55, 27.38, 1.42, true)
  path(14, 24, 30.25, 22.69, 1.41, true)
  path(17.88, 14.45, 17.88, 15.72, 1.44, true)
  const verge = surface('#92865a', 0.135, 4, true)
  for (const [a, b] of [
    [21.7, 29.2],
    [31.6, 38.3],
    [44.1, 55.2],
  ]) {
    box((a + b) / 2, 3.89, -0.026, b - a, 1.84, 0.056, 0xffffff, 0, false, verge)
    box((a + b) / 2, 4.82, 0.076, b - a, 0.155, 0.151, 0xbaafa0)
    box((a + b) / 2, 5.76, 0.08, b - a, 0.153, 0.165, 0xc4bdb0)
    for (const x of [a, b]) box(x, 3.88, 0.058, 0.131, 1.97, 0.116, 0xb7b09c)
  }
  for (const [a, b] of [
    [19.65, 42.84],
    [45.16, 64.43],
  ])
    box((a + b) / 2, 14.5, 0.063, b - a, 0.166, 0.137, 0xbfb8aa)
  for (let i = 0; i < 28; i++) {
    const x = 22 + rand() * 39
    const y = 5.84 + rand() * 3.53
    shadow(x, y, 0.11 + rand() * 0.45, 0.09 + rand() * 0.24, rand() * 3, 0.047)
  }
  for (let i = 0; i < 18; i++) {
    const x = 22.08 + i * 1.02
    beam(x, 5.91, 0.042, x + 1.02, 6.4, 0.042, 0.034, 0xe0d5b3)
    beam(x + 1.02, 6.4, 0.042, x + 1.02, 5.91, 0.042, 0.034, 0xe0d5b3)
  }
  for (const [x, y] of [
    [27.7, 7.45],
    [51.8, 8.29],
  ]) {
    cyl(x, y, 0.037, 0.373, 0.025, steel)
    cyl(x, y, 0.05, 0.33, 0.012, 0x786f63)
    for (let i = -3; i <= 3; i++) box(x, y + i * 0.073, 0.06, 0.581 - i * i * 0.015, 0.022, 0.011, steel)
  }
}

export function drive(path) {
  setSeed(530023)
  paving(path)
  parking()
  bins(20.65, 4.99, 0.12)
  bins(43.11, 4.93, -0.05)
  for (const [x, y] of [
    [20.52, 5.73],
    [19.73, 6.08],
    [20.33, 5.94],
    [23.36, 6.12],
    [33.5, 7.45],
  ])
    pigeon(x, y, rand() * 6.28)
  concretePole(19.95, 14.92)
  // Тонкие рамы у пешеходной дорожки.
  for (const [x, y, c] of [
    [24.65, 18.42, blue],
    [27.87, 19.18, red],
  ]) {
    for (const s of [-1, 1]) cyl(x, y + s * 1.46, 1.047, 0.034, 2.08, c, true)
    box(x, y, 2.09, 0.062, 3.05, 0.062, c)
  }
  gardenFence(31, 16.87, 42.37, 16.87, 5)
  gardenFence(45.65, 16.87, 59, 16.87, 6)
  gardenFence(31, 16.87, 31, 20.44, 2)
  gardenFence(31, 24.38, 31, 26.22, 1)
  annex(bins)
  const sand = surface('#c1a47d', 0.117, 4.2)
  for (const [x, y, w, d] of [
    [37.33, 21.97, 10.94, 8.36],
    [52.16, 21.86, 13.05, 8.28],
  ]) {
    box(x, y, 0.003, w, d, 0.076, 0xfffcf4, 0, false, sand)
  }
  roundabout(40.54, 19.22)
  bars(53.35, 23.36, 0.18)
  shed()
}
