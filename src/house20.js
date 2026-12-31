import { streetWall201, railwayCenterY } from './layout53.js'
import { endPanel } from './cladding.js'
import { peacePoster } from './peace.js'
import { plaque, PI, lampLight, frame, footprints, shadow } from './world.js'
import { panelWall } from './openings.js'
import { compressor, glazing } from './frontage.js'
import { tree } from './trees.js'
import { parkedCar } from './parking.js'

const pitch = 2.89,
  concrete = 0xa49780,
  trim = 0xe0ded4,
  iron = 0x383935
export const north20 = -3
// На плане жилая часть занимает чуть больше половины длины четырёхсекционного дома 22.
const length20 = 38
const half = length20 / 2
export const south20 = north20 + length20
export const center20 = (north20 + south20) / 2
export const entries20 = [center20 - 7.7, center20 + 7.7]
export function elevation20(x, y) {
  if (x > 263 || x < 259.45 || !entries20.some((v) => Math.abs(y - v) < 1.64)) return 0
  return Math.min(0.84, (x - 259.45) * 0.49)
}

function entrance(f, u) {
  const { b, sign, line } = f
  b(u, 0.38, 1.96, 7.14, 0.76, 3.92, 0x83bb93, true)
  b(u, 1.28, 0.45, 3.42, 1.04, 0.9, 0x908679)
  for (let i = 0; i < 6; i++)
    b(u, 1.8 + (i + 0.5) * 0.29, 0.45 - i * 0.07, 3.42, 0.29, 0.9 - i * 0.14, 0x968b7e)
  for (const s of [-1, 1]) {
    b(u + s * 1.76, 1.27, 0.74, 0.19, 1.15, 1.48, 0xbcb4a1, true)
    line(u + s * 1.76, 1.8, 1.41, u + s * 1.76, 3.54, 0.56, 0.14, 0x746e66)
    b(u + s * 3.47, 1.12, 1.98, 0.2, 1.16, 3.96, 0x99d1ae, true)
  }
  for (const offset of [0, 2.52]) {
    b(u + offset, 0.81, 2.03, 1.39, 0.12, 2.36, iron)
    b(u + offset, 0.89, 2.01, 1.25, 0.06, 2.26, 0x646976)
    b(u + offset - 0.46, 0.96, 1.95, 0.05, 0.08, 0.36, 0xc0b89f)
  }
  b(u - 2.46, 0.82, 0.94, 1.24, 0.15, 1.83, 0x525451)
  b(u + 1, 0.84, 2.19, 0.14, 0.12, 0.31, iron)
  lampLight(...f.at(u, 1), 3.45, f.angle, 0.47, 0.35, 0.11)
  sign(u - 1.11, 0.8, 2.38, 0.61, 0.43, '20', 'white', '#285880')
  shadow(...f.at(u, 1.9), 4, 8)
}

function tower(f, u) {
  const { b } = f
  entrance(f, u)
  for (const dx of [-3.48, 1.06, 3.48]) b(u + dx, 0.97, 19.86, 0.24, 1.9, 32.14, 0xa39a89)
  b(u + 2.28, 0.92, 19.86, 2.29, 1.82, 32.14, 0xa49d90)
  for (let i = 0; i < 11; i++) {
    const h = 3.92 + i * pitch
    b(u, 1, h, 7.21, 2.03, 0.16, 0x918b7f)
    b(u - 1.21, 0.35, h + 1.43, 4.32, 0.68, 2.74, 0xc1ac88)
    glazing(f, u - 2.42, h + 1.55, 1.43, 2, trim, i, 0.71, 1.35)
    b(u - 0.65, 0.73, h + 1.13, 1.34, 0.1, 2.19, 0x325c48)
    b(u + 0.89, 1.32, h + 1.14, 0.13, 0.92, 2.2, 0x416b55)
    b(u - 1.2, 1.92, h + 0.58, 4.29, 0.09, 0.91, i % 4 === 0 ? 0xaba896 : 0xb8b8ac)
    for (const z of [0.12, 1.07]) b(u - 1.2, 1.99, h + z, 4.46, 0.08, 0.074, iron)
    for (let j = 0; j <= 4; j++) b(u - 3.34 + j * 1.07, 1.99, h + 0.56, 0.049, 0.07, 1.06, iron)
    b(u + 2.28, 1.86, h + 1.39, 1.55, 0.09, 1.66, 0x544e44)
    b(u + 2.28, 1.92, h + 1.22, 1.44, 0.07, 1.27, 0xb3a38b)
    for (let j = -2; j <= 2; j++) b(u + 2.28 + j * 0.26, 1.97, h + 1.22, 0.017, 0.024, 1.24, 0x928674)
  }
  b(u, 0.12, 37.09, 7.22, 3.9, 2.84, 0x9e9584)
  b(u, 0.12, 38.56, 7.47, 4.14, 0.16, iron)
  b(u, 2.09, 37.22, 0.038, 0.06, 2.62, 0x625e56)
}

function loggiaStyle(i, key) {
  const style = (key * 13 + i * 7 + i * i) % 17
  const color = [0xbab9ae, 0x979b98, 0xbac0bb, 0x95968f][(i + key) % 4]
  return { style, color }
}

// На Ферина фронты центральных лоджий сходятся под углом. Плиты заходят в стену задней кромкой.
function loggia(f, u, width, depth, slope, i, key) {
  const z = 3.92 + i * pitch
  const front = frame(...f.at(u, depth), f.angle + Math.atan(slope))
  const w = width * Math.hypot(1, slope)
  const { style, color } = loggiaStyle(i, key)
  front.b(0, -depth * 0.55, z, w, depth * 1.1, 0.15, 0x6a665e)
  front.b(0, 0, z + 0.56, w, 0.13, 1, color)
  front.b(0, 0.01, z + 1.07, w, 0.16, 0.07, iron)
  front.b(-w / 2, 0, z + 1.45, 0.066, 0.15, 2.85, iron)
  if (style < 3) {
    glazing(f, u, z + 1.49, width * 0.62, 3, trim, i, 0.37, 1.53)
    f.b(u + width * 0.37, 0.38, z + 1.14, 0.73, 0.11, 2.27, 0x715342)
  } else
    glazing(
      front,
      0,
      z + 1.95,
      w - 0.055,
      style % 2 ? 4 : 5,
      style < 8 ? 0x604c40 : trim,
      i + key,
      0,
      1.69,
      style < 6,
    )
  if (i === 10) front.b(0, -depth * 0.55, z + pitch, w, depth * 1.1, 0.15, 0x69665e)
}
// Парапеты между подъездами стоят в плоскости стены, рамы находятся внутри проёмов.
function insetLoggias(f, openings) {
  for (let i = 0; i < 11; i++) {
    const base = 3.92 + i * pitch
    for (const side of [-1, 1]) {
      const u = side * 1.15
      const key = 6 + side
      const { style, color } = loggiaStyle(i, key)
      openings.push([u, base + 1.425, 2.28, 2.74])
      f.b(u, 0.235, base + 0.56, 2.28, 0.13, 1.01, color)
      f.b(u, 0.24, base + 1.07, 2.28, 0.14, 0.07, iron)
      if (style < 3) {
        glazing(f, u - 0.36, base + 1.92, 1.42, 3, trim, i, 0.04, 1.5)
        f.b(u + 0.72, 0.06, base + 1.94, 0.7, 0.08, 1.66, 0x715342)
      } else {
        glazing(
          f,
          u,
          base + 1.95,
          2.22,
          style % 2 ? 4 : 5,
          style < 8 ? 0x604c40 : trim,
          i + key,
          0.12,
          1.69,
          style < 6,
        )
      }
    }
  }
}

function facade(f, street) {
  const { b } = f,
    openings = []
  const axes = street ? [6.85, 9.5, 12.15] : [3.16, 12.58, 14.99, 17.48]
  for (let i = 0; i < 12; i++) {
    const z = i ? 5.46 + (i - 1) * pitch : 2.16
    for (const s of [-1, 1])
      for (const x of axes) {
        const w = x === 17.48 ? 2.05 : x === 3.16 ? 1.28 : 1.48
        openings.push([s * x, z, w, 1.52])
        glazing(f, s * x, z, w, w > 2 ? 3 : 2, trim, i + Math.round(x) + s, 0.09, 1.52)
        if (i && (i * 7 + Math.round(x * 5) + s) % 19 === 0) compressor(f, s * x + 0.44, z - 1.09, 0.32)
      }
    b(0, 0.31, 3.81 + i * pitch, length20, 0.037, 0.046, 0x756d5f)
  }
  if (!street) {
    for (const u of [-1.15, 1.15]) {
      openings.push([u, 2.13, 2.28, 1.68])
      glazing(f, u, 2.13, 2.28, 3, trim, 2, 0.12, 1.68, true)
    }
    insetLoggias(f, openings)
  }
  panelWall(f, -half, half, 0.74, 36.69, 0.3, 0.3, concrete, openings)
  for (const s of [-1, 1]) {
    for (const x of street ? [5.5, 8.18, 10.82, 13.5] : [3.97, 11.4, 13.79, 16.15])
      b(s * x, 0.31, 18.75, 0.044, 0.024, 35.86, 0x766e60)
    if (!street) continue
    for (let i = 0; i < 11; i++) {
      for (let j = 0; j < 2; j++) {
        const x = (j + 0.5) * 2.75
        loggia(f, s * x, 2.75, 1.48 + 0.172 * x, s * 0.172, i, j + 2 + s)
        loggia(f, s * (13.5 + x), 2.75, 1.77, 0, i, j + 7 + s)
      }
    }
    for (const [x, d] of [
      [5.5, 2.43],
      [13.5, 1.77],
      [half - 0.06, 1.77],
    ])
      b(s * x, d / 2, 19.84, 0.12, d, 31.9, 0x918a7f)
  }
  for (let x = -half + 0.5; x <= half - 0.4; x += 1.36) b(x, 0.33, 36.22, 0.42, 0.04, 0.12, 0x504c45)
}

export function house20() {
  ends()
  const yard = frame(263, center20, PI / 2)
  facade(yard, false)
  for (const y of entries20) tower(yard, y - center20)
  const street = frame(282, center20, -PI / 2)
  facade(street, true)
  street.b(0, 3.13, 2.06, length20, 6.26, 4.12, 0xbdb6a8, true)
  footprints.push([282, north20, 6.26, length20, null, '#ferina'])
  street.b(0, 3.16, 4.2, length20 + 0.35, 6.47, 0.16, iron)
  street.b(0, 6.28, 0.36, length20, 0.16, 0.72, 0x686457)
  for (let j = -6; j <= 6; j++) {
    const x = j * 2.9
    street.b(x - 1.45, 6.28, 2.43, 0.04, 0.06, 3.38, 0x847f75)
    if (j === 4 || j === -2) {
      glazing(street, x, 1.49, 2.14, 2, trim, 3, 6.36, 2.85, true)
      street.b(x, 7.14, 3, 3.72, 1.89, 0.16, 0x486063)
    } else glazing(street, x, 1.94, 2.53, 3, trim, j + 10, 6.34, 1.86, true)
  }
}

export function yard20(path, lamp) {
  path(254, 9, 254, south20 - 2, 6.2)
  path(249, 9, 254, 9, 5)
  for (const y of entries20) path(254, y, 259, y, 3.8)
  path(260, 6, 260, south20 - 2, 5.8, true)
  path(290, -22, 290, south20, 3.36, true)
  path(258, -23, 290, -23, 3.2, true)
  path(262.5, railwayCenterY + 4, 262.5, -10, 3.2, true)
  path(262.5, -10, 260.5, 1, 3.2, true)
  path(260.5, 1, 258, 6, 3.2, true)
  path(258, 6, 254, 9, 3.2, true)
  tree(246, 23.5, 10)
  tree(261, 44, 6.6)
  lamp(246.1, 14, PI / 2)
  for (const [x, y, c, model] of [
    [249, 12, 0xe3e0d9, 'volga'],
    [249, 14.7, 0x2458ad, 'vaz2107'],
    [249, 17.3, 0xe4e4e0, 'vaz2110'],
    [249, 20, 0x393e40, 'lanos'],
  ])
    parkedCar(x, y, c, model, 0.04)
}

function endBays(f, u, width, count, base, light) {
  const { b } = f
  const top = base + count * pitch
  for (const s of [-1, 1]) b(u + (s * width) / 2, 0.67, top / 2, 0.27, 1.38, top, light)
  b(u, 0.69, top + 0.48, width + 0.3, 1.45, 0.96, light)
  for (let i = 0; i < count; i++) {
    const h = base + i * pitch
    b(u, 0.71, h, width, 1.46, 0.16, iron)
    for (let j = 0; j < 4; j++)
      b(u + ((j - 1.5) * width) / 4, 1.3, h + 0.58, width / 4 - 0.028, 0.18, 0.98, light)
    b(u, 1.29, h + 1.1, width, 0.22, 0.07, iron)
    const open = i === 3 || (i === count - 2 && u < 0)
    glazing(
      f,
      u,
      h + 1.96,
      width - 0.24,
      9,
      i % 4 === 0 ? trim : 0x544d46,
      i + 1,
      open ? 0.17 : 1.28,
      1.69,
      i % 3 === 0,
    )
  }
}
function ends() {
  const north = frame(272.5, north20, PI)
  endBays(north, 5.25, 8.19, 11, 3.92, 0xa7a699)
  north.b(-4.3, 0.28, 18.3, 9.94, 0.56, 36.6, 0x897d6d)
  for (let i = -3; i <= 3; i++)
    north.b(-4.3 + i * 1.415, 0.66, 20.44, 0.082, 0.14, 29.8, i % 2 ? 0x51483b : iron)
  for (const y of [-204, 0, 204, 408, 612, 816, 1020, 1224, 1428, 1632, 1836, 1944, 2048]) {
    north.b(-4.3, 0.73, 32.35 - (y * 26.72) / 2048, 8.56, 0.09, 0.093, iron)
  }
  plaque(...north.at(-4.3, 0.82), 18.99, PI, 8.49, 26.72, peacePoster())
  // Узкая часть соединяет магазин с домом только со стороны Ферина.
  for (const [x, y, w, d] of [
    [265, -19, 23.26, 11],
    [274, -8, 14.26, north20 + 8],
  ]) {
    const wing = frame(x + w / 2, y + d / 2)
    wing.b(0, 0, 2.06, w, d, 4.12, 0xb8a789, true)
    wing.b(0, 0, 4.19, w + 0.18, d + 0.18, 0.14, iron)
    footprints.push([x, y, w, d, null, '#peace'])
  }
  const shop = frame(276.63, -19, PI)
  for (let j = -3; j <= 3; j++) glazing(shop, j * 3.16, 1.92, 2.48, 3, trim, j + 3, 0.08, 1.96, true)
  const corner = frame(288.26, -11, -PI / 2)
  for (const x of [-5.2, 5.2]) glazing(corner, x, 1.92, 4.65, 5, trim, 2, 0.07, 1.96, true)
  glazing(corner, 0, 1.46, 2.65, 2, trim, 3, 0.08, 2.8, true)
  corner.sign(0, 0.13, 3.43, 6, 0.89, 'МОНЕТКА', 'white', '#378649')
  const side = frame(265, -13.5, PI / 2)
  for (const x of [-3.4, 0, 3.4]) glazing(side, x, 1.92, 2.53, 3, trim, 2, 0.08, 1.96, true)
  // Два ряда лоджий занимают торец от переулка до двора.
  const span = 1 - streetWall201
  const other = frame(257, (1 + streetWall201) / 2, -PI / 2)
  const halfBay = (span - 0.4) / 4
  for (const x of [-halfBay, halfBay]) {
    const width = 2 * halfBay - 0.27
    endBays(other, x, width, 8, 3.8, endPanel)
    other.b(x, 0.65, 1.89, width + 0.1, 1.35, 3.78, 0xcac1b2, true)
    glazing(other, x, 1.98, width - 1.5, 6, trim, 2, 1.42, 1.74, true)
  }
  other.b(0, 0.69, 13.66, 0.56, 1.56, 27.32, endPanel)
  other.b(0, 0.75, 27.31, span, 1.53, 1.31, endPanel)
  other.b(0, 0.75, 28.04, span + 0.13, 1.6, 0.12, iron)
}
