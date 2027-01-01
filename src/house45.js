import { PI, block, box, canvas, frame, footprints, plaque, setSeed, wall } from './world.js'
import { panelFacade, panelEntry } from './house49.js'
import { glazing, compressor } from './frontage.js'
import { parkedCar } from './parking.js'
import { leafyTree, shrubs, tree } from './trees.js'

const pitch = 2.89,
  height = 27.84,
  concrete = 0xbaad99,
  joint = 0x938776,
  steel = 0x534d46
const start = 287,
  section = 23,
  count = 6,
  length = count * section,
  middle = start + length / 2

// Рельефные розетки на парапетах со стороны бульвара и обоих торцов.
function ornament() {
  return canvas(1024, 176, (p, w, h) => {
    p.fillStyle = '#ddcbaa'
    p.fillRect(0, 0, w, h)
    for (let i = 0; i < 8; i++) {
      p.save()
      p.translate(64 + i * 128, 88)
      for (const [color, y] of [
        ['#f1e0bb', 4],
        ['#a28e71', 0],
      ]) {
        p.fillStyle = color
        for (let j = 0; j < 8; j++) {
          p.beginPath()
          p.ellipse(0, 35 + y, 9, 16, 0, 0, 2 * PI)
          p.fill()
          p.rotate(PI / 4)
        }
        p.fillRect(-10, y - 10, 20, 20)
        for (const x of [-55, 55]) for (const v of [-62, 62]) p.fillRect(x - 6, v - 6 + y, 12, 12)
      }
      p.restore()
    }
  })
}
function loggia(face, u, w, key, pattern) {
  const { b, at, angle } = face
  for (let row = 0; row < 9; row++) {
    const h = 0.94 + row * pitch,
      seed = key * 7 + row
    const wood = seed % 5 === 2 || seed % 7 === 1
    const rim = wood ? 0x624536 : seed % 4 ? 0xebe8de : 0x958d81
    b(u, 0.57, h + 0.54, w, 1.14, 1.08, concrete)
    if (seed % 17 !== 4) plaque(...at(u, 1.147), h + 0.54, angle, w - 0.12, 0.94, pattern)
    else b(u, 1.15, h + 0.54, w - 0.08, 0.03, 0.98, 0xd1d4d0)
    b(u, 0.57, h + 1.08, w, 1.18, 0.065, steel)
    b(u, 0.57, h + pitch, w, 1.18, 0.105, steel)
    glazing(face, u, h + 1.96, w - 0.16, Math.round(w / (wood ? 0.57 : 0.76)), rim, seed, 0.953, 1.71, wood)
    for (const s of [-1, 1]) b(u + s * (w / 2 - 0.055), 0.56, h + 1.95, 0.11, 1.12, 1.76, concrete)
  }
}

function longSide(yard, path, pattern) {
  const f = frame(yard ? 11 : -2, middle, yard ? -PI / 2 : PI / 2),
    { b, at } = f
  const panels = panelFacade(f, length, height, concrete)
  b(0, 0.026, 0.47, length, 0.08, 0.94, 0x73787a)
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5 - count / 2) * section
    if (yard) {
      panelEntry(f, u, count - i)
      path(...at(u, 1.55), ...at(u, 9.5), 2.6, true)
      b(u, -4, height + 1.18, 5.1, 5, 2.36, 0x958d80)
      b(u, -4, height + 2.42, 5.38, 5.27, 0.14, steel)
      b(u, -1.47, height + 1.07, 1.12, 0.07, 1.95, steel)
    }
    for (const s of [-1, 1]) {
      const bay = u + s * 9.39
      if (yard) {
        panels.window(bay, 2.1, 2.22, 1.48, 3, i + 3)
        for (let row = 1; row < 9; row++) {
          const z = 0.94 + row * pitch
          b(bay, 0.56, z + 0.55, 4.14, 1.12, 1.1, (row + i) % 4 ? 0xdddcd5 : 0xb6b8b2)
          b(bay, 0.6, z + pitch, 4.16, 1.2, 0.12, steel)
          glazing(f, bay, z + 1.96, 4.06, 5, (row + i) % 5 ? 0xeeeae1 : 0x704831, row + i, 0.93, 1.72)
          for (const edge of [-2, 2]) b(bay + edge, 0.55, z + 1.96, 0.1, 1.1, 1.77, concrete)
        }
      } else loggia(f, bay, 4.14, i * 2 + (s + 1) / 2, pattern)
      for (let row = 0; row < 9; row++) {
        const z = 0.94 + row * pitch + 1.48,
          key = i * 9 + row + 2 + s
        for (const dx of yard ? [2.9, 5.9] : [1.49, 4.05, 6.34])
          panels.window(u + s * dx, z, dx === 2.9 ? 1.84 : 1.32, 1.5, 2, key + Math.floor(dx))
        if (yard && s === 1 && row) panels.window(u, z - 0.58, 2.67, 0.88, 3, key)
        if (key % 8 === 1) compressor(f, u + s * 5.64, z - 1.11, 0)
      }
    }
    for (const dx of [-11.5, -7.2, -2.14, 2.14, 7.2])
      b(u + dx, 0.015, height / 2, 0.029, 0.035, height, joint)
    for (let j = -11; j <= 11; j++) b(u + j, 0.018, height - 0.45, 0.41, 0.05, 0.106, steel)
  }
  panels.finish()
  for (let j = 0; j < 10; j++) b(0, 0.01, 0.94 + j * pitch, length, 0.026, 0.034, joint)
  if (yard) b(0, 0.16, 3.26, length, 0.094, 0.094, 0xe6b53e)
  else {
    b(-length / 2 + 0.24, 0.58, height / 2, 0.7, 1.3, height, concrete)
    f.sign(-length / 2 + 0.24, 1.25, 3.58, 0.92, 0.35, 'Т. ЯНАБИ', 'white', '#215c89')
    f.sign(-length / 2 + 0.24, 1.25, 2.91, 0.73, 0.77, '45', 'white', '#215c89')
  }
}
function grounds(path, lamp, bench, yardSlide, cable) {
  path(-33, 242, -33, 452, 13)
  path(-22, 248, -22, 436, 2.6, true)
  path(-6, 279, -6, 433, 2.5, true)
  path(20.8, 287.6, 20.8, 436, 5.5)
  path(13, 287, 13, 425, 2, true)
  path(19, 401, 68, 401, 5)
  path(68, 403, 75, 391, 5)
  path(75, 392, 75, 335, 5)
  path(75, 336, 89, 328, 5)
  path(89, 330, 89, 288, 5)
  path(22, 322, 87, 322, 12)
  path(25, 328, 78, 328, 9)
  path(69.7, 332, 69.7, 392, 5.4)
  path(-33, 432, 26, 432, 6)
  path(-33, 263, -10, 263, 4.8)
  path(-20, 260, -13, 260, 5.4)
  path(-13, 272, -16, 272, 5.2)
  for (let y = 252; y < 444; y += 7) box(-33, y, 0.074, 0.14, 3, 0.016, 0xe2dfd3)
  for (const y of [255, 272]) lamp(-25.65, y, PI / 2)
  for (let y = 255; y < 425; y += 17) for (const h of [6.8, 7.53]) cable(-25.65, y, -25.65, y + 17, h)
  for (let y = 289; y <= 425; y += 17) {
    lamp(-25.65, y, PI / 2)
    leafyTree(-12, y + 4, 10 + (y % 4))
    tree(-17, y - 2, 8 + (y % 6), false)
    shrubs(-9, y, 1.35)
  }
  for (let i = 0; i < count; i++) {
    const y = start + section * (i + 0.5)
    lamp(17.68, y + 9, -PI / 2)
    for (const s of [-1, 1]) {
      leafyTree(15.6, y + s * 7, 6 + (i % 4))
      shrubs(15.2, y + s * 4, 1.12)
    }
  }
  for (const [x, y, h] of [
    [34, 302, 8],
    [42, 306, 10],
    [66, 306, 8],
    [38, 342, 9],
    [50, 345, 10],
    [34, 385, 10],
    [53, 388, 9],
    [31, 395, 6],
    [57, 395, 8],
  ])
    leafyTree(x, y, h)
  for (const x of [30, 39, 48, 57, 66, 75]) tree(x, 311 + (x % 4), 8 + (x % 5), false)
  for (let y = 341; y <= 390; y += 8) {
    tree(29, y, 9 + (y % 4), false)
    tree(61, y + 1, 8 + (y % 6), false)
  }
  path(22, 368, 47, 368, 1.6, true)
  path(46, 356, 46, 378, 9, true)
  yardSlide(46, 366, 0)
  bench(40, 363, PI / 2)
  bench(52, 373, -PI / 2)
  for (const x of [-10.8, -19.8]) leafyTree(x, 282, 5.2)
  const cars = [
    [-16, 259, 0],
    [-16, 262, 0],
    [-14.5, 272, PI / 2],
    [-7.6, 265, PI / 2],
    [-7.6, 273, -PI / 2],
    ...[31, 39, 50, 53, 60, 67, 73].map((x) => [x, 318, PI / 2 + 0.18]),
    ...[41, 57, 63, 66, 72].map((x) => [x, 329, -PI / 2]),
    ...[340, 346, 351, 365, 370, 381, 386].map((y) => [69.7, y, PI]),
  ]
  cars.forEach(([x, y, a], i) =>
    parkedCar(
      x,
      y,
      [0xeeeae2, 0x306699, 0x9b9b94, 0x524e4b, 0xf5f6f7, 0x822e32][i % 6],
      ['granta', 'vaz2110', 'lanos', 'niva', 'vaz2107'][i % 5],
      a,
    ),
  )
}
export function house45(path, lamp, bench, yardSlide, cable) {
  setSeed(450)
  footprints.push([-2, start, 13, length, '45'])
  block(4.5, middle, 13, length)
  for (const s of [-1, 1]) block(4.5, middle + s * (length / 2 + 0.57), 12.4, 1.14)
  for (let i = 0; i < count; i++)
    for (const side of [-1, 1]) block(-2.57, start + (i + 0.5) * section + side * 9.39, 1.14, 4.14)
  box(4.5, middle, height / 2, 12.4, length, height, concrete, 0, false, wall)
  box(4.5, middle, height + 0.09, 13.16, length + 0.12, 0.18, steel)
  const pattern = ornament()
  for (const s of [-1, 1]) {
    const f = frame(4.5, middle + (s * length) / 2, s === 1 ? 0 : PI)
    f.b(0, 0.04, 0.47, 13, 0.1, 0.94, 0x73787a)
    for (const side of [-1, 1]) loggia(f, side * 3.1, 6.16, side + 3, pattern)
  }
  longSide(false, path, pattern)
  longSide(true, path, pattern)
  grounds(path, lamp, bench, yardSlide, cable)
}
