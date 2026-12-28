import { PI, frame, block, lampLight, shadow } from './world.js'
import { panelWall } from './openings.js'
import { railwayPanel, railwayJoints } from './cladding.js'
import { glazing } from './frontage.js'

const center = 164.5,
  stairWidth = 3.12,
  depth = 1.65,
  rise = 0.148,
  tread = 0.32,
  steps = 6
const white = 0xf1eee5,
  metal = 0x9f9e96,
  stone = 0x99978f

export function infillElevation(x, y) {
  const v = -5 - y,
    u = Math.abs(x - center)
  if (v < 0 || u > 6.45) return 0
  if (v <= depth) return steps * rise
  if (u > stairWidth / 2) return 0
  return Math.max(0, steps - Math.floor((v - depth) / tread)) * rise
}

function entrance(f) {
  const { b, sign, line } = f
  b(0, 0.067, 2.06, 13.01, 0.16, 4.12, 0x939597)
  b(0, depth / 2, (steps * rise) / 2, 12.9, depth, steps * rise, stone)
  b(0, 0.21, 1.97, 1.31, 0.15, 2.22, 0x797b7c)
  b(0, 0.295, 1.97, 1.19, 0.06, 2.1, 0xadaeac)
  b(0.43, 0.354, 1.94, 0.04, 0.06, 0.29, 0x535350)
  sign(0, 0.33, 2.44, 0.58, 0.24, 'УМЕЛЕЦ', '#294557', '#f6f5ee')
  sign(-5.96, 0.163, 2.99, 1.19, 0.28, 'ул. Ферина', 'white', '#285995')
  sign(-5.96, 0.166, 2.52, 0.62, 0.48, '20/2', 'white', '#285995')
  sign(2.05, 0.17, 2.52, 1.22, 1.13, 'УМЕЛЕЦ', '#184472', '#a1cee1', 0.23)
  for (const s of [-1, 1]) {
    b(s * 11.5, 0.04, 2.035, 2, 0.095, 4.07, 0x877b68)
    b(s * 8.5, 0.04, 3.8, 4, 0.34, 0.6, 0xc0ad8e)
    b(s * 8.5, -4.98, 3.68, 4, 9.96, 0.12, 0xa49982)
    lampLight(...f.at(s * 8.5, -1.7), 3.54, PI, 0.8, 0.21, 0.08)
    glazing(f, s * 4.29, 2.48, 1.78, 3, white, 3, 0.18, 1.36)
    const inner = (s * stairWidth) / 2,
      outer = s * 6.38
    for (const z of [1.32, 1.88]) {
      line(inner, depth, z, outer, depth, z, 0.036, metal)
      line(inner, depth, z, inner, depth + tread * steps, z - rise * steps, 0.036, metal)
    }
    for (let i = 0; i <= 4; i++) b(inner + ((outer - inner) * i) / 4, depth, 1.38, 0.043, 0.043, 1.03, metal)
    for (let i = 2; i <= steps; i += 2)
      b(inner, depth + i * tread, 1.38 - i * rise, 0.043, 0.043, 1.03, metal)
    block(center - (outer + inner) / 2, -5 - depth, Math.abs(outer - inner), 0.06)
    block(center - inner, -5 - depth - (steps * tread) / 2, 0.05, steps * tread)
    block(center - outer, -5 - depth / 2, 0.05, depth)
  }
  for (let i = 0; i < steps; i++) {
    const h = (steps - i) * rise
    b(0, depth + tread * (i + 0.5), h / 2, stairWidth, tread, h, stone)
    b(0, depth + tread * (i + 1), h - 0.022, stairWidth, 0.042, 0.044, 0xc5c5bb)
  }
  shadow(center, -5 - depth, 15, 3)
}

// На фасаде со стороны переулка между выступающими лоджиями идут две ленты лестничного остекления.
export function infillStreet() {
  const f = frame(center, -5, PI)
  const { b } = f
  entrance(f)
  const gaps = []
  for (const s of [-1, 1]) {
    const stair = s * 1.98
    gaps.push([stair, 15.38, 1.49, 22.56])
    b(stair, 0.065, 15.38, 1.49, 0.14, 22.56, 0x453e37)
    for (let i = 0; i < 32; i++) {
      const z = 4.1 + (i + 0.5) * 0.705
      b(stair, 0.147, z, 1.38, 0.046, 0.638, i % 3 ? 0x515958 : 0x43515a)
      if (i % 4 === 0) b(stair, 0.183, z - 0.33, 1.49, 0.069, 0.086, 0x95836f)
      for (let j = -2; j <= 2; j++) b(stair + j * 0.23, 0.176, z, 0.011, 0.014, 0.63, 0x677170)
      for (const dz of [-0.11, 0.11]) b(stair, 0.176, z + dz, 1.38, 0.014, 0.013, 0x677170)
    }
    for (let i = 0; i < 8; i++) {
      const z = 5.7 + i * 2.9
      for (const u of [s * 8.49, s * 11]) {
        gaps.push([u, z, 1.29, 1.5])
        glazing(f, u, z, 1.29, 2, white, i, 0.041, 1.5)
      }
      const u = s * 5.2
      const wood = (s < 0 ? [3, 4] : [0, 2, 6]).includes(i)
      const pale = (s < 0 ? [1, 5, 7] : [1, 3, 4, 7]).includes(i)
      const trim = wood ? 0x6a4832 : white
      const panel = pale ? 0xe5e6e4 : 0x918c7f
      b(u, 0.69, z - 1.54, 3.88, 1.04, 0.12, 0x635b51)
      b(u, 1.12, z - 1, 3.83, 0.11, 1, panel)
      for (let j = 1; j < 4; j++)
        b(u + (j - 2) * 0.955, 1.19, z - 1, 0.024, 0.036, 0.99, pale ? 0xc6c5ba : 0x655e54)
      glazing(f, u, z + 0.44, 3.82, wood ? 5 : 4, trim, i, 1.076, 1.82, wood)
      for (const edge of [-1, 1]) {
        b(u + edge * 1.88, 0.68, z - 1, 0.09, 0.93, 1, panel)
        const side = frame(...f.at(u + edge * 1.88, 0.682), (edge * PI) / 2)
        glazing(side, 0, z + 0.44, 0.9, 1, trim, i, -0.038, 1.82, wood)
      }
      if (i === 7) b(u, 0.68, z + 1.4, 3.89, 1.09, 0.12, 0x6d655b)
    }
  }
  panelWall(f, -12.5, 12.5, 4.1, 28.1, 0.26, 0.26, railwayPanel, gaps)
  railwayJoints(f, -12.5, 12.5, 4.1, 28.1, 0.26, gaps, 5.7, 2.9, 8)
  b(0, 0.278, 26.8, 25, 0.05, 0.19, 0x915a40)
  b(0, 0.21, 28.13, 25.15, 0.42, 0.12, 0x5d5a56)
}
