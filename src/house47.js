import { PI, box, block, cyl, footprints, frame, lampLight, setSeed, wall } from './world.js'
import { railwayJoints } from './cladding.js'
import { glazing, compressor } from './frontage.js'
import { panelWall } from './openings.js'
import { parkedCar } from './parking.js'
import { leafyTree, shrubs, springTree49 } from './trees.js'

const tile = 0xe1ceaa,
  white = 0xeeeae0,
  iron = 0x57534d,
  first = 4.2,
  pitch = 3.13,
  floors = 8
const height = first + pitch * floors + 1.05
const entries = [23.5, 50.5, 77.5, 104.5]

// В каждой секции лестница выходит во двор между двумя широкими лоджиями.
const yardBays = [
  [-11.75, 2.95],
  [-8.37, 2.94],
  [-3.79, 5.62],
  [-0.1, 1.08],
  [2.46, 1.14],
  [6.68, 6.12],
  [11.68, 3.04],
]
const streetBays = [
  [-12, 2.38],
  [-9.37, 1.45],
  [-6.06, 1.37],
  [-2.92, 1.33],
  [0, 1.35],
  [2.65, 2.45],
  [6.84, 3.06],
  [10.37, 3.1],
]

function facade(yard) {
  const f = frame(64, yard ? 282 : 267, yard ? 0 : PI),
    { b } = f
  const gaps = []
  for (const [section, x] of entries.entries()) {
    for (const [index, [offset, w]] of (yard ? yardBays : streetBays).entries()) {
      const u = x - 64 + offset,
        balcony = w > 2.8
      for (let row = 0; row < floors; row++) {
        const key = section * 73 + index * 17 + row * 13 + (yard ? 7 : 0)
        const h = balcony ? 1.69 : w < 1.4 && !yard ? 0.98 : 1.47
        const z = first + 1.87 + row * pitch
        gaps.push([u, z, w, h])
        if (balcony && key % 31 === 3) {
          b(u, -0.98, z, w, 0.07, h, 0x645845)
          glazing(f, u, z, w * 0.64, 4, iron, key, -0.85, 1.4)
          b(u, -0.12, z - 0.48, w, 0.043, 0.043, iron)
          for (let j = 0.1; j < w; j += 0.17) b(u - w / 2 + j, -0.12, z - 0.67, 0.019, 0.025, 0.36, iron)
        } else {
          const wood = balcony && key % 6 === 1
          const rim = wood ? 0x774832 : balcony && key % 23 === 4 ? 0x4c8276 : white
          glazing(f, u, z, w, balcony ? Math.round(w / 0.78) : w > 2 ? 3 : 2, rim, key, -0.226, h, wood)
          if (balcony && key % 4 !== 0)
            b(u, -0.055, z - h / 2 + 0.116, w, 0.06, 0.23, wood ? 0x979389 : white)
        }
        if (key % 12 === 2) compressor(f, u + w / 2 - 0.42, z - 1.22, 0)
      }
    }
  }
  const shell = { b: (u, v, z, w, d, h, c) => box(...f.at(u, v), z, w, d, h, c, f.angle, false, wall) }
  panelWall(shell, -54, 54, first, height, 0, 1.04, tile, gaps)
  railwayJoints(f, -54, 54, first, height, 0, gaps, first + 1.87, pitch, floors)
  for (let i = 0; i < 4; i++) {
    const u = -40.5 + i * 27
    for (let j = -8; j <= 8; j++) {
      for (let k = 0; k < floors; k++)
        b(u + j * 1.5, 0.008, first + k * pitch + 0.52, 0.019, 0.018, 0.99, 0xb8a789)
    }
  }
}

function entrance(x, i) {
  const f = frame(x, 282),
    { b, sign } = f
  b(0, -0.7, 2.1, 27, 1.4, 4.2, 0xc3aa82)
  for (const u of [-12.9, -9.6, -6.4, -3, 3, 6.4, 9.6, 12.9]) {
    b(u, 0.64, 2.1, 0.4, 1.28, 4.2, tile, true)
    for (let j = 1; j < 4; j++) b(u, 1.29, j, 0.4, 0.02, 0.025, 0xb39e7a)
  }
  for (const u of [-11.25, -8, -4.7, 4.7, 8, 11.25]) {
    glazing(f, u, 1.97, 1.28, 2, white, i, 0.05, 1.64)
    for (let j = -3; j <= 3; j++) b(u + j * 0.18, 0.21, 1.97, 0.024, 0.026, 1.7, iron)
    for (const z of [1.32, 2.62]) b(u, 0.21, z, 1.36, 0.03, 0.03, iron)
  }
  b(0, 0.61, 3.94, 27, 1.26, 0.52, tile)
  b(0, 0.41, 1.68, 5.6, 0.82, 3.36, 0xe1ded2, true)
  b(0, 1.32, 3.4, 5.78, 2.76, 0.18, 0xaca693)
  b(0, 1.6, 0.13, 5.6, 1.78, 0.26, 0x9c9587)
  for (const s of [-1, 1]) {
    const u = s * 1.48
    b(u, 0.86, 1.39, 1.21, 0.1, 2.26, 0x43332a)
    b(u, 0.923, 1.39, 1.09, 0.04, 2.16, 0x684d41)
    b(u + 0.39, 0.996, 1.28, 0.052, 0.096, 0.32, iron)
    b(u + 0.61, 0.947, 1.45, 0.14, 0.08, 0.28, iron)
    lampLight(x + u, 283.1, 2.84, 0)
    for (let j = 0; j < 5; j++)
      b(s * (0.29 + j * 0.11), 0.84, 0.49 + j * 0.36, 0.16, 0.03, 0.19, j % 2 ? 0x77ae96 : 0x69957a)
  }
  sign(0, 0.86, 2.79, 1.14, 0.42, 'ЯНАБИ 47', 'white', '#224e84')
  sign(0, 0.86, 2.23, 0.54, 0.42, String(i + 1), 'white', '#224e84')
  cyl(x + 2.53, 284.3, 0.52, 0.245, 0.79, iron, true)
  cyl(x + 2.53, 284.3, 0.92, 0.26, 0.04, 0x262625)
}

function shops() {
  const f = frame(118, 260, PI),
    { b, sign, line } = f
  b(60.5, -3.5, 2, 121, 7, 4, white, true)
  b(114.5, -11.75, 2, 13, 9.5, 4, 0xe79650, true)
  for (const [u, w, d, c] of [
    [41, 82, 7, 0x4b4949],
    [101.5, 39, 7, 0x854637],
    [114.5, 13, 9.5, 0x854637],
  ]) {
    b(u, d === 7 ? -3.5 : -11.75, 4.1, w, d, 0.2, c)
  }
  const orange = 0xf47b1a
  for (const [a, end, c, title] of [
    [0, 23, 0xb3325b, ''],
    [23, 37, 0x287db0, ''],
    [37, 53, 0xb33931, 'ДЗЮДО'],
    [53, 63, 0xcfac48, 'СПОРТИВНЫЙ КЛУБ'],
    [63, 68, 0x38445c, 'OZON'],
    [68, 74, 0xede4ce, 'КНИГИ'],
    [74, 82, 0xdbd6c6, 'Я Маркет'],
    [82, 91, 0x483027, 'WB'],
    [91, 121, orange, 'Монетка'],
  ]) {
    const w = end - a,
      u = a + w / 2,
      door = c === orange ? 94 : u
    b(u, 0.11, 3.6, w, 0.34, 1.54, c)
    b(u, 0.07, 0.29, w, 0.16, 0.58, 0x81796a)
    for (let t = a + 1.5; t < end; t += 1.5) b(t, 0.284, 3.6, 0.018, 0.014, 1.53, iron)
    b(u, 0.282, 4.14, w, 0.015, 0.025, iron)
    b(u, 0.22, 2.83, w, 0.52, 0.085, 0x676056)
    if (a === 74) for (let k = 0; k < 15; k++) b(u, 0.011, 0.64 + k * 0.145, w, 0.02, 0.018, 0xa9a59a)
    if (title)
      sign(
        c === orange ? 104 : u,
        0.31,
        3.66,
        Math.min(w - 0.3, title.length * 0.68),
        title === 'WB' ? 1.1 : 0.88,
        title,
        a === 68 ? '#ae2424' : a === 74 ? '#342521' : 'white',
      )
    const trim = c === orange ? orange : white
    for (const [l, r] of [
      [a + 0.26, door - 1.22],
      [door + 1.22, end - 0.26],
    ]) {
      const span = r - l
      if (span < 0.7 || a === 74) continue
      glazing(f, (l + r) / 2, 1.69, span, Math.ceil(span / 1.26), white, a, 0.106, 2.24)
      if (a === 82) sign((l + r) / 2, 0.23, 1.71, span * 0.7, 1.42, 'WB', 'white', '#ad3288')
      if (c === orange) {
        b((l + r) / 2, 0.205, 0.87, span, 0.04, 0.16, orange)
        for (let p = l + 2; p < r; p += 5) sign(p, 0.24, 1.11, 1, 0.91, 'М', 'white', '#79a82c')
      }
    }
    for (const s of [-1, 1]) {
      b(door + s * 0.52, 0.15, 1.53, 1.04, 0.21, 2.65, trim)
      b(door + s * 0.52, 0.27, 1.79, 0.88, 0.04, 1.79, 0x3f5154)
      b(door + s * 0.12, 0.34, 1.34, 0.04, 0.09, 0.43, iron)
    }
    b(door, 0.67, 0.145, 2.74, 1.33, 0.29, 0xa39d92)
    lampLight(118 - door, 259.6, 2.93, PI)
  }
  box(19, 259, 0.148, 7, 1.33, 0.1, 0xa8a59c, 0, false, undefined, 0, 0.027)
  for (const v of [0.39, 1.61]) {
    line(95.5, v, 1.2, 102.5, v, 1.01, 0.036, iron)
    for (let j = 0; j <= 5; j++) b(95.5 + j * 1.4, v, 0.61 - j * 0.038, 0.06, 0.06, 1.18, iron, true)
  }
}

function grounds(path, lamp) {
  path(-10, 257, 123, 257, 6)
  path(-11, 248, -11, 280, 5.6)
  path(122, 248, 122, 291, 5)
  path(-12, 278, 2, 278, 5)
  path(1, 278, 19, 287.8, 5)
  path(18, 288, 123, 288, 5)
  path(-4, 259, 119, 259, 2, true)
  path(10, 283.1, 118, 283.1, 2.2, true)
  for (const x of entries) path(x, 283, x, 286, 5.6, true)
  for (const [a, b] of [
    [12, 38],
    [46, 51],
    [60, 118],
  ])
    path(a, 251.5, b, 251.5, 6.1)
  path(18, 292.8, 84, 292.8, 5.1)
  for (const x of [-11, 104]) {
    for (let i = -9; i <= 9; i++) box(x, 242 + i * 0.67, 0.073, 3.9, 0.34, 0.02, white)
  }
  const colors = [0xebeae6, 0xcacdd0, 0x343e49, 0x697b87, 0x853331, 0x244864]
  const models = ['granta', 'vaz2110', 'defender', 'lanos', 'niva', 'vaz2107', 'volga']
  for (const [side, xs] of [
    [0, [14, 17, 32, 48, 62, 70, 74, 78, 83, 89, 99, 106, 110, 114]],
    [1, [20, 23, 26, 29, 39, 42.4, 45.8, 49.2, 52.6, 56, 69, 76]],
  ]) {
    xs.forEach((x, i) =>
      parkedCar(
        x,
        side ? 292.7 : 251.45,
        colors[i % colors.length],
        models[(i + side) % models.length],
        PI / 2 + (side && i >= 4 ? 0.42 : i < 2 ? -0.23 : 0) + (i % 3 ? PI : 0),
      ),
    )
  }
  for (const x of [3, 9, 54, 58, 95]) leafyTree(x, 252.4, 6 + (x % 4))
  for (const x of [14, 33, 38, 45, 57, 65, 71, 84, 90, 96, 112, 115]) {
    springTree49(x, 284.9, 5 + (x % 5))
    shrubs(x + 1.18, 284.8, 0.87)
  }
  for (const x of [6, 41, 87, 102]) lamp(x, 254, 0)
  for (const x of [30, 60, 92, 114]) lamp(x, 285.3, PI)
  for (let i = 0; i < 4; i++) {
    const x = 37 + i * 3.1,
      z = 1.1 + 0.23 * i,
      c = [0xba3425, 0x357baa, 0x248758, 0xe4ab22][i]
    for (const u of [x, x + 3]) cyl(u, 298, z / 2, 0.045, z, c, true)
    box(x + 1.5, 298, z, 3.09, 0.083, 0.083, c)
  }
}

export function house47(path, lamp) {
  setSeed(470)
  footprints.push(
    [10, 267, 108, 15, '47'],
    [-3, 260, 121, 7, '', '#shops47'],
    [-3, 267, 13, 9.5, '', '#shops47'],
  )
  block(64, 274.5, 108, 15)
  box(64, 273.8, 2.1, 108, 13.6, 4.2, tile)
  box(64, 274.5, (height + first) / 2, 108, 12.92, height - first, tile, 0, false, wall)
  for (const x of [10, 118]) {
    const end = frame(x, 274.5, x === 10 ? PI / 2 : -PI / 2)
    railwayJoints(end, -7.5, 7.5, first, height, 0, [], first + 1.87, pitch, floors)
  }
  facade(true)
  facade(false)
  box(64, 274.5, height + 0.08, 108.18, 15.2, 0.16, 0x918c84)
  for (const [i, x] of entries.entries()) {
    entrance(x, i)
    box(x, 272, height + 1.26, 7, 4.4, 2.2, tile)
    box(x, 272, height + 2.4, 7.26, 4.62, 0.12, iron)
    for (const dx of [-4, 0, 4]) cyl(x + dx, 278, height + 0.56, 0.22, 0.85, iron)
  }
  shops()
  grounds(path, lamp)
}
