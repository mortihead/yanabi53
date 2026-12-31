import { streetWall201 } from './layout53.js'
import { clinic201 } from './railwayAnnex.js'
import {
  yardPanel,
  yardJoint,
  windowColumns,
  yardJoints,
  railwayPanel,
  railwayJoint,
  railwayJoints,
} from './cladding.js'
import { PI, box, cyl, lampLight, frame, footprints, shadow, setSeed } from './world.js'
import { glazing, compressor } from './frontage.js'
import { panelWall } from './openings.js'
import { springYard } from './yard201.js'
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
  lampLight(...f.at(x, 2.62), 3.71, f.angle)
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

function exhaust({ at, b }, x, radius) {
  const bottom = 3.12,
    top = 28.14
  const axis = 0.42 + radius
  const [u, v] = at(x, axis)
  const zinc = radius > 0.12 ? 0x8c9798 : 0xbcc4c5
  cyl(u, v, (top + bottom) / 2, radius, top - bottom, zinc)
  for (let row = 0; row < 9; row++) {
    const z = 4.35 + row * 2.89
    b(x, 0.38, z, 0.106, 0.19, 0.085, steel)
    cyl(u, v, z, radius + 0.014, 0.065, steel)
  }
  cyl(u, v, top, 0.015 + radius, 0.07, zinc)
  cyl(u, v, top + 0.036, radius * 0.84, 0.006, 0x353c3e)
  // Внизу колено уходит в стену первого этажа.
  b(x, axis / 2, bottom, radius * 1.95, axis, radius * 1.95, zinc)
  cyl(u, v, bottom, radius, 0.16, zinc)
}

export function house201() {
  railway201()
  const f = frame(0, 1),
    { b } = f
  b(217, 0.04, 2, 80, 0.08, 4, 0xd7a05f)
  b(217, 0.1, 0.33, 80, 0.16, 0.66, 0x787468)
  b(217, 0.17, 4, 80, 0.34, 0.18, 0xb7ae96)
  const openings = []
  for (const [index, x] of doors201.entries()) {
    porch(f, x, index)
    for (const s of [-1, 1]) {
      for (const dx of [5, 8, 11.65]) {
        const u = x + s * dx
        glazing(f, u, 2.06, 1.39, 2, white, index, 0.16, 1.87, true)
        for (let j = -4; j <= 4; j++) b(u + j * 0.14, 0.31, 2.06, 0.023, 0.04, 1.92, steel)
      }
      exhaust(f, x + s * 3.42, index === 0 ? 0.146 : 0.095)
      if (s === 1 && index < 2) exhaust(f, x + 10.71, 0.164)
      for (let j = 0; j < 8; j++) {
        const z = 5.56 + j * 2.89
        const key = 11 * j + index * 7 + (s + 1) * 3
        const u = x + s * 7.02
        const wood = key % 7 < 2
        // Парапеты и простенки формирует одна панельная стена с проёмами под остекление.
        openings.push([u, z, 6.68, 1.65])
        glazing(f, u, z, 6.68, wood ? 9 : 7, wood ? 0x865535 : white, key, 0.11, 1.65, wood || key % 6 === 0)
        if (key % 5 === 0) {
          b(u, 0.343, z - 1.44, 6.68, 0.01, j === 0 ? 1.06 : 1.19, white)
          b(u + 2.6, 0.204, z, 0.89, 0.02, 1.59, white)
        }
        for (let k = -1; k <= 1; k++)
          b(u + k * 1.67, 0.351, z - 1.44, 0.014, 0.012, j === 0 ? 1.06 : 1.19, yardJoint)
        if (key % 7 === 1) compressor(f, u - 1.7, z - 1.18, 0.36)
        for (const d of [1.56, 11.87]) {
          const a = x + s * d
          openings.push([a, z, 1.54, 1.56])
          glazing(f, a, z, 1.54, 2, white, key + Math.floor(d), 0.11, 1.56)
          if ((key + Math.floor(d)) % 8 === 0) compressor(f, a + 0.31, z - 1.09, 0.36)
        }
      }
    }
  }
  panelWall(f, 177, 257, 4.08, 27.34, 0.34, 0.34, yardPanel, openings)
  yardJoints(f, 177, 257, 4.08, 27.34, 0.34, windowColumns(openings))
  for (let j = 0; j < 8; j++) b(217, 0.352, 4.54 + j * 2.89, 80, 0.012, 0.018, yardJoint)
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
  // Сетчатая секция для бутылок на торце со стороны площадки.
  const cage = frame(207.44, 14.18, -PI / 2)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) cage.b(s * 0.67, t * 0.39, 0.95, 0.046, 0.048, 1.83, 0xc79936)
    for (let i = 0; i < 12; i++) {
      cage.b(0, s * 0.39, 0.13 + i * 0.15, 1.37, 0.015, 0.017, 0x936f30)
      cage.b(s * 0.67, 0, 0.13 + i * 0.15, 0.018, 0.8, 0.017, 0x936f30)
    }
    for (let k = -5; k <= 5; k++) cage.b(k * 0.118, s * 0.39, 0.95, 0.017, 0.017, 1.72, 0xad843d)
  }
  cage.b(0, 0, 1.89, 1.46, 0.92, 0.07, 0xbdaa77)
  cage.b(0, 0, 0.12, 1.36, 0.8, 0.13, 0x667059, true)
  for (let j = 0; j < 54; j++)
    cage.b(
      ((j % 6) - 2.5) * 0.198,
      (((j % 18) / 6) | 0) * 0.207 - 0.21,
      0.28 + 0.174 * Math.floor(j / 18),
      0.162,
      0.172,
      0.158,
      [0x658692, 0xddd5bb, 0x87a793, 0x987247, 0xb7bbb8][j % 5],
      false,
      Math.cos(j),
    )
  shadow(205, 14, 5, 3)
}
export function yard201(helpers) {
  const { path } = helpers
  setSeed(201)
  path(177, 5.64, 250, 5.64, 1.96, true)
  for (const u of doors201) path(u, 2, u, 7, 3.15, true)
  path(191, 13.43, 207.36, 13.43, 4.26)
  transformer()
  binShelter()
  springYard(helpers)
  parkedCar(199.2, 13.36, 0xc6cbce, 'granta', -1.52)
  parkedCar(195.8, 13.36, 0x813738, 'lanos', -1.61)
}

// Со стороны переулка лестничные окна чередуются с шагом в пол-этажа.
function railway201() {
  const f = frame(217, streetWall201, PI)
  const { b, line } = f
  const gaps = []
  function sash(x, z, w, h, n, key, wood = false) {
    gaps.push([x, z, w, h])
    glazing(f, x, z, w, n, wood ? 0x75513c : white, key, 0.11, h, wood || key % 11 === 5)
  }
  for (let row = 0; row < 8; row++) {
    const z = 5.52 + row * 2.89
    for (const [section, x] of [-30, -10, 10, 30].entries()) {
      const key = row * 5 + section
      for (const s of [-1, 1]) {
        sash(x + s * 1.52, z + (s === -1 ? -1.38 : 0), 1.44, 0.81, 2, key + 3)
        sash(x + s * 3.47, z, 0.84, 1.52, 1, key + 4)
        sash(x + s * 5.45, z, 2.2, 1.52, 3, key + 2)
        if ((key + s + 2) % 13 === 2) {
          compressor(f, x + s * 4.86, z - 1.11, 0.36)
          line(x + s * 4.86, 0.41, z - 1.12, x + s * 4.14, 0.41, z - 0.91, 0.04, steel)
        }
      }
    }
    sash(-38.11, z, 1.6, 1.52, 2, row)
    // У арки лоджии заканчиваются узким простенком перед глухим торцом.
    const edge = 38.24
    sash(edge, z, 3.03, 1.64, 4, row + 1, row < 2)
    if (row > 0) {
      b(edge, 0.367, z - 1.42, 3.04, 0.071, 1.14, [2, 6].includes(row) ? 0xd8dcd9 : railwayPanel)
      b(edge, 0.403, z - 0.88, 3.07, 0.08, 0.08, 0x92867a)
      if (row === 4) compressor(f, edge - 1.11, z - 1.17, 0.423)
    }
    for (const [i, x] of [-20, 0, 20].entries()) {
      for (const s of [-1, 1]) {
        const u = x + s * 1.58,
          key = row * 7 + i * 3 + s + 1
        const wood = key % 5 < 2
        sash(u, z, 2.65, 1.62, wood ? 5 : 3, key, wood)
        b(u, 0.35, z - 1.43, 2.67, 0.07, 1.17, railwayPanel)
        b(u, 0.397, z - 1.43, 0.026, 0.027, 1.16, railwayJoint)
        if (key % 6 === 0) b(u, 0.401, z - 0.97, 2.66, 0.036, 0.19, 0xa77b59)
        if (wood)
          for (let k = 0; k < 4; k++) {
            const h = 0.14 + ((key + k * 7) % 11) * 0.054
            b(u - 1.2 + k * 0.066, 0.402, z - 0.89 - h / 2, 0.041, 0.016, h, 0xb49b77)
          }
      }
    }
  }
  panelWall(f, -40, 40, 3.69, 27.32, 0.34, 0.34, railwayPanel, gaps)
  railwayJoints(f, -40, 40, 3.69, 27.32, 0.34, gaps, 5.52, 2.89, 8)
  for (const x of [-30, -10, 10, 30]) {
    b(x, 0.366, 26.86, 0.14, 0.035, 0.15, 0x716963)
  }
  for (const x of [-20, 0, 20]) {
    b(x, 0.42, 15.47, 0.16, 0.13, 23.49, 0xaaa296)
    b(x, 0.49, 15.47, 0.1, 0.07, 23.49, 0xdedacc)
  }
  // Потёки под швами верхних панелей и трубчатое ограждение кровли.
  for (const u of [25.1, 28.5, 30.23, 39.53]) {
    for (let i = 0; i < 8; i++) {
      const h = 0.07 + ((i * 3 + Math.floor(u)) % 7) * 0.09
      b(u + i * 0.052 - 0.18, 0.369, 26.99 - h / 2, 0.036, 0.023, h, i % 3 ? 0xbc956d : 0x9d6943)
    }
  }
  for (const z of [27.78, 28.05]) b(0, 0.086, z, 80, 0.031, 0.034, 0x545353)
  for (let i = -40; i <= 40; i += 2.5) b(i, 0.086, 27.75, 0.033, 0.033, 0.65, 0x545353)
  clinic201()
}
