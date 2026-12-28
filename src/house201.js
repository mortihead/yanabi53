import { PI, box, frame, footprints, shadow, setSeed } from './world.js'
import { glazing, compressor } from './frontage.js'
import { panelWall } from './openings.js'
import { tree } from './trees.js'
import { masonry } from './annex.js'
import { bins } from './yard.js'
import { parkedCar } from './parking.js'

export const doors201 = [190.5, 217, 243.5]
const cream = 0xded1b6,
  white = 0xf5f3ed,
  steel = 0x747979
export function elevation201(x, y) {
  if (y < 1 || y > 4.5 || !doors201.some((u) => Math.abs(u - x) < 1.33)) return 0
  return Math.min(0.51, (4.5 - y) * 0.51)
}

function porch(f, x, index) {
  const { b, line, sign } = f
  b(x, 1, 1.98, 6.64, 1.94, 3.96, 0x83c8ba, true)
  b(x, 2, 2, 1.47, 0.15, 2.85, 0x453531)
  b(x + 0.51, 2.11, 1.77, 0.06, 0.09, 0.38, steel)
  b(x + 2, 2, 1.13, 1.25, 0.12, 2.06, 0x737774)
  sign(x, 2.02, 3.6, 0.57, 0.29, String(index + 1), 'white', '#274c76')
  b(x - 1.42, 2, 2.1, 0.86, 0.12, 1.23, 0x326b83)
  for (let j = 0; j < 6; j++)
    b(
      x - 1.61 + (j % 2) * 0.38,
      2.08,
      1.76 + Math.floor(j / 2) * 0.33,
      0.33,
      0.02,
      0.28,
      [white, cream, 0xe2ad8a][j % 3],
    )
  b(x, 2.37, 3.84, 6.96, 1.92, 0.17, white)
  b(x, 2.72, 0.29, 2.79, 1.56, 0.58, 0x9f9788)
  for (let j = 0; j < 3; j++) b(x, 3.66 + j * 0.33, 0.225 - 0.065 * j, 2.79, 0.33, 0.45 - 0.13 * j, 0xada494)
  for (const s of [-1, 1]) {
    for (const [v, h] of [
      [2.24, 1.52],
      [3.46, 1.52],
      [4.5, 1.02],
    ])
      b(x + s * 1.36, v, h / 2, 0.055, 0.055, h, steel, true)
    for (const h of [1.51, 1.16]) {
      line(x + s * 1.36, 2.24, h, x + s * 1.36, 3.46, h, 0.046, steel)
      line(x + s * 1.36, 3.46, h, x + s * 1.36, 4.5, h - 0.5, 0.046, steel)
    }
  }
  shadow(...f.at(x, 2), 8, 4)
}

export function house201() {
  const f = frame(0, 1),
    { b, line } = f
  b(217, 0.04, 2, 80, 0.08, 4, 0xd7a05f)
  b(217, 0.1, 0.33, 80, 0.16, 0.66, 0x787468)
  b(217, 0.85, 4, 80, 1.72, 0.18, 0xb7ae96)
  const openings = []
  for (const [index, x] of doors201.entries()) {
    porch(f, x, index)
    for (const s of [-1, 1]) {
      for (const dx of [5, 8, 11.65]) {
        const u = x + s * dx
        glazing(f, u, 2.06, 1.39, 2, white, index, 0.16, 1.87, true)
        for (let j = -4; j <= 4; j++) b(u + j * 0.14, 0.31, 2.06, 0.023, 0.04, 1.92, steel)
      }
      const edge = x + s * 4.06
      line(edge, 1.87, 3.04, edge, 1.87, 28, 0.15, steel)
      line(edge, 1.87, 3.04, edge, 2.28, 2.74, 0.16, steel)
      for (const dx of [3.58, 10.48]) b(x + s * dx, 0.9, 15.9, 0.18, 1.72, 24.02, cream)
      for (let j = 0; j < 8; j++) {
        const z = 5.56 + j * 2.89
        const key = 11 * j + index * 7 + (s + 1) * 3
        const u = x + s * 7.02
        const wood = key % 7 < 2
        glazing(f, u, z, 6.68, wood ? 9 : 7, wood ? 0x865535 : white, key, 1.38, 1.65, wood || key % 6 === 0)
        b(u, 1.57, z - 1.45, 6.84, 0.22, 1.23, key % 5 === 0 ? white : cream)
        b(u, 1.58, z + 0.9, 6.84, 0.24, 0.14, 0xa49982)
        for (let k = -2; k <= 2; k++) b(u + k * 1.22, 1.69, z - 1.45, 0.021, 0.022, 1.19, 0xb3a994)
        if (key % 5 === 0) b(u + 2.6, 1.48, z, 0.89, 0.06, 1.59, white)
        if (key % 7 === 1) compressor(f, u - 1.7, z - 1.18, 1.7)
        for (const d of [1.56, 11.87]) {
          const a = x + s * d
          openings.push([a, z, 1.54, 1.56])
          glazing(f, a, z, 1.54, 2, white, key + Math.floor(d), 0.11, 1.56)
          if ((key + Math.floor(d)) % 8 === 0) compressor(f, a + 0.31, z - 1.09, 0.36)
        }
      }
    }
  }
  panelWall(f, 177, 257, 4.08, 27.34, 0.34, 0.34, cream, openings)
  for (let j = 0; j < 8; j++) b(217, 0.35, 4.12 + j * 2.89, 80, 0.035, 0.038, 0xb1a38c)
  for (let u = 177.5; u < 257; u += 1.46) b(u, 0.36, 26.88, 0.15, 0.035, 0.09, steel)
}

function transformer() {
  const x = 196.5,
    y = 18
  box(x, y, 2, 9, 4.8, 4, 0x935038, 0, true)
  footprints.push([192, 15.6, 9, 4.8])
  for (const f of [frame(x, 15.6, PI), frame(x, 20.4), frame(201, y, -PI / 2), frame(192, y, PI / 2)]) {
    const end = Math.abs(f.angle) === PI / 2
    masonry(f, 0, 0, end ? 4.8 : 9, 40)
    const { b, sign } = f
    for (const u of end ? [-1.04, 1.04] : [-2.65, 1.76]) {
      b(u, 0.13, 1.37, 1.65, 0.16, 2.52, 0xa9adae, true)
      b(u, 0.14, 2.69, 1.94, 0.18, 0.15, 0xcac1b2)
      b(u, 0.23, 1.36, 0.033, 0.05, 2.44, steel)
      b(u + 0.16, 0.26, 1.07, 0.21, 0.08, 0.062, steel)
      sign(u - 0.39, 0.23, 1.69, 0.32, 0.31, '⚡', '#201e17', '#f2d13f')
      if (end) for (let j = 0; j < 10; j++) b(u, 0.16, 2.86 + j * 0.081, 1.55, 0.14, 0.069, 0xa5a5a3)
    }
  }
  box(x, y, 4.07, 9.43, 5.1, 0.15, 0x605e58)
  box(x, y, 4.18, 9.53, 5.2, 0.08, 0xbab9ad)
}
function binShelter() {
  const { b } = frame(205, 14, PI)
  bins(205, 14, PI)
  b(0, 0, 2.2, 4.25, 2.34, 0.09, 0x657d71)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) b(s * 1.94, t * 0.96, 1.12, 0.063, 0.063, 2.24, 0x303d38)
    b(s * 1.94, 0, 0.84, 0.075, 2, 1.64, 0x165740, true)
    for (let j = -10; j <= 10; j++) b(s * 1.94, j * 0.093, 0.84, 0.11, 0.041, 1.62, 0x28684c)
  }
  b(0, -0.96, 0.84, 3.91, 0.08, 1.64, 0x14563f, true)
  for (let j = -20; j <= 20; j++) {
    b(j * 0.094, -0.96, 0.84, 0.04, 0.12, 1.63, 0x29664f)
    b(j * 0.098, 0, 2.25, 0.037, 2.32, 0.031, 0x748b7a)
  }
  shadow(205, 14, 5, 3)
}
export function yard201(path, lamp) {
  setSeed(201)
  path(177, 5.64, 250, 5.64, 1.96, true)
  for (const u of doors201) path(u, 2, u, 7, 3.15, true)
  path(191, 13.43, 210, 13.43, 4.26)
  path(223, 13.5, 226, 13.5, 4.8)
  transformer()
  binShelter()
  for (const x of [181, 184, 197, 201, 207, 211, 224, 228, 235, 250, 253])
    tree(x, 3.88, 3.2 + (x % 5) * 0.51, false)
  lamp(211, 12.42, PI)
  parkedCar(199.2, 13.36, 0xc6cbce, 'rio', -1.52)
  parkedCar(195.8, 13.36, 0x813738, 'focus', -1.61)
  parkedCar(224.5, 13.56, 0xf0f0ef, 'kalina', -1.53)
}
