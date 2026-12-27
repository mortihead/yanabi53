import { panelWall } from './openings.js'
import { PI, block, box, frame, footprints, wall, shadow } from './world.js'
import { glazing, compressor } from './frontage.js'

const iron = 0x392f2a,
  enamel = 0x174e87,
  panel = 0xd4c19e,
  white = 0xe6e5df
export const linkX = 79
export const passageOffset = 9.85
const passageWidth = 3.38
const landingWidth = 15.4
const stairsWidth = 3.22
const landingDepth = 2.24
const step = 0.146
const treads = 8
const treadDepth = 0.32
const landingHeight = treads * step

export function linkElevation(x, y) {
  const u = Math.abs(x - linkX),
    v = -5 - y
  if (v < 0) return 0
  if (u < landingWidth / 2 && v <= landingDepth) return landingHeight
  if (u < stairsWidth / 2 && v > landingDepth)
    return Math.max(0, landingHeight - ((v - landingDepth) * step) / treadDepth)
  return 0
}

function stairGlazing({ b }, u, top) {
  const bottom = 2.52
  b(u, -0.205, (bottom + top) / 2, 1.08, 0.145, top - bottom, iron)
  const paneHeight = (top - bottom) / 36
  for (let i = 0; i < 36; i++) {
    const z = bottom + (i + 0.5) * paneHeight
    for (const s of [-1, 1]) {
      const x = u + s * 0.248
      if (i % 4 === 0) {
        for (let j = 0; j < 5; j++) b(x, -0.122, z + (j - 2) * 0.126, 0.429, 0.027, 0.109, 0xa48d73)
      } else b(x, -0.117, z, 0.431, 0.033, paneHeight - 0.064, (i + s) % 3 ? 0x4c5051 : 0x373a3d)
    }
  }
}

function balcony(face, s, row, z) {
  const { b, line } = face
  const x = s * 5.26
  const open = s > 0 && row === 4
  const painted = (s < 0 ? [2, 4, 5] : [1, 7]).includes(row)
  const trim = painted ? white : row === 3 || row === 1 ? 0x735444 : 0x5f5a51
  const cladding = painted ? white : 0x969184
  b(x, 0.66, z - 1.95, 3.54, 1.38, 0.165, 0x645e52)
  b(x, 1.25, z - 1.391, 3.46, 0.155, 1.025, cladding)
  b(x, 1.31, z - 0.878, 3.51, 0.19, 0.075, iron)
  for (const a of [-1, 1]) {
    b(x + 1.708 * a, 0.62, z - 1.397, 0.088, 1.26, 1.04, cladding)
    if (!open) b(x + 1.696 * a, 0.62, z + 0.083, 0.087, 1.26, 1.84, trim)
  }
  if (open) {
    glazing(face, x, z, 1.85, 3, white, row, 0.1, 1.55)
  } else {
    glazing(face, x, z + 0.04, 3.35, 6, trim, row, 1.255, 1.87, !painted)
    b(x, 0.663, z + 1.068, 3.56, 1.386, 0.153, 0x62584c)
  }
  if (!painted) {
    for (let i = -1; i <= 1; i++) b(x + i * 0.79, 1.343, z - 1.4, 0.022, 0.024, 0.98, 0x56514c)
    const edge = x + s * 1.41
    b(edge, 1.37, z - 0.422, 0.655, 0.038, 3.0, 0x4c4640)
    for (let i = 0; i < 8; i++) {
      const centre = z - 1.695 + i * 0.36
      for (const a of [-1, 1]) {
        line(edge - 0.32, 1.401, centre, edge, 1.401, centre + a * 0.175, 0.025, 0xb09973)
        line(edge, 1.401, centre + a * 0.175, edge + 0.32, 1.401, centre, 0.025, 0xb09973)
      }
    }
  }
}

function entrances(face) {
  const { b, sign, line } = face
  b(0, landingDepth / 2, landingHeight / 2, landingWidth, landingDepth, landingHeight, 0xaaa18d)
  for (let i = 0; i < treads; i++) {
    const h = (treads - i) * step
    b(0, landingDepth + (i + 0.5) * treadDepth, h / 2, stairsWidth, treadDepth, h, 0x998e7c)
    b(0, landingDepth + (i + 1) * treadDepth, h - 0.017, stairsWidth, 0.056, 0.038, 0xc0ad8e)
  }
  for (const s of [-1, 1]) {
    const x = s * 4.56
    b(x, 0.103, 2.24, 1.17, 0.23, 2.24, iron)
    b(x, 0.25, 2.24, 1.065, 0.11, 2.11, enamel)
    b(x - 0.34, 0.32, 2.21, 0.06, 0.073, 0.29, iron)
    b(x, 0.334, 2.65, 0.476, 0.037, 0.27, 0xd3cfc6)
    sign(x, 0.356, 2.65, 0.43, 0.21, '53/1', '#173759')
    b(x - 0.656, 0.086, 2.55, 0.16, 0.13, 0.31, iron)
    b(x - s * 1.12, 0.071, 2.62, 0.55, 0.09, 0.8, 0xe0dace)
    b(x - s * 1.12, 0.133, 2.92, 0.55, 0.03, 0.19, 0x31609a)
    for (let i = 0; i < 5; i++) b(x - s * 1.12, 0.133, 2.35 + i * 0.09, 0.36, 0.019, 0.016, 0x655856)
    b(x, 0.53, 3.61, 1.9, 1.16, 0.11, 0x746e64, false, 0.13)
    for (const side of [-0.74, 0.74]) line(x + side, 0.066, 3.15, x + side, 0.78, 3.56, 0.04, iron)
    glazing(face, x, 3.8, 0.71, 1, white, 2, -0.216, 0.54)
    glazing(face, x + s * 1.29, 3.4, 1.41, 3, white, 0, -0.216, 1.15)
    for (let i = 0; i < 7; i++) b(x + s * 1.29 + (i - 3) * 0.199, -0.045, 3.4, 0.024, 0.024, 1.19, iron)
    const inner = (s * stairsWidth) / 2,
      outer = (s * landingWidth) / 2
    for (const z of [1.32, 2.16]) line(inner, landingDepth, z, outer, landingDepth, z, 0.054, iron)
    block(linkX - (inner + outer) / 2, -5 - landingDepth, Math.abs(outer - inner), 0.049)
    for (let j = 0; j <= 34; j++)
      b(inner + ((outer - inner) * j) / 34, landingDepth, 1.68, 0.026, 0.046, 1, iron)
    line(inner, landingDepth, 2.16, inner, landingDepth + treads * treadDepth, 1.02, 0.067, iron)
    for (let j = 0; j <= treads; j++)
      b(inner, landingDepth + j * treadDepth, landingHeight + 0.49 - j * step, 0.045, 0.045, 1.02, iron)
    block(linkX - inner, -5 - landingDepth - 1.27, 0.04, 2.57)
    b(outer, landingDepth / 2, 0.83, 0.09, landingDepth, 1.61, 0x958975, true)
  }
  sign(-7.37, 0.08, 3.22, 1.32, 0.884, '53/1', '#173759', '#e0d0ab', 0.89)
  sign(-7.37, 0.08, 3.94, 1.35, 0.39, 'Т. ЯНАБИ  53/1', 'white', '#2663a2')
}

export function linkHouse(floors, pitch, height) {
  // Коллизии есть только у опор, оба проезда остаются открытыми.
  const clearance = 4.07
  const inside = passageOffset - passageWidth / 2,
    outside = passageOffset + passageWidth / 2
  for (const [a, b] of [
    [-13, -outside],
    [-inside, inside],
    [outside, 13],
  ]) {
    const middle = a < 0 && b > 0
    box(linkX + (a + b) / 2, 0, clearance / 2, b - a, middle ? 9.4 : 10, clearance, 0xb29b7a, 0, true, wall)
    if (middle) {
      for (const s of [-1, 1]) {
        const f = frame(linkX, s * 5, s > 0 ? 0 : PI)
        const groundGaps = [-1.61, 1.61].map((u) => [u, (clearance + 2.52) / 2, 1.08, clearance - 2.52])
        if (s < 0)
          for (const side of [-1, 1]) {
            groundGaps.push([side * 4.56, 3.8, 0.71, 0.54], [side * 5.85, 3.4, 1.41, 1.15])
          }
        panelWall(f, a, b, 0, clearance, 0, 0.3, 0xb29b7a, groundGaps)
        block(linkX, s * 4.85, b - a, 0.3)
      }
    }
  }
  box(linkX, 0, (height + clearance) / 2, 26, 9.4, height - clearance, panel, 0, false, wall)
  box(linkX, 0, height + 0.075, 26.24, 10.36, 0.15, iron)
  for (let i = -1; i <= 1; i++) {
    box(linkX + i * 1.38, -4, height + 0.62, 0.036, 0.036, 1.12, iron)
    box(linkX + i * 1.38, -4, height + 1.07, 1.09, 0.03, 0.03, iron)
  }
  footprints.push([66, -5, 26, 10, '53/1'])
  for (const s of [-1, 1]) {
    const center = linkX + s * passageOffset
    for (const dir of [-1, 1]) {
      box(center + dir * (passageWidth / 2 - 0.022), 0, clearance / 2, 0.055, 9.91, clearance, 0x897a67)
      box(center + dir * (passageWidth / 2 - 0.058), 0, 0.38, 0.034, 9.93, 0.74, 0x59544e)
    }
    box(center, 0, clearance - 0.042, passageWidth, 10, 0.092, 0x776a57)
    for (const y of [-3, 0, 3]) shadow(center, y, passageWidth * 1.6, 6)
  }
  const front = frame(linkX, -5, PI)
  entrances(front)
  for (const face of [front, frame(linkX, 5, 0)]) {
    const { b } = face
    b(0, 0.039, height - 1.06, 26, 0.091, 0.239, 0x814632)
    const gaps = []
    const stairTop = height - 1.63
    for (let j = 0; j < floors; j++) {
      for (const s of [-1, 1]) b(7.6 * s, 0.012, 4.2 + j * pitch, 10.8, 0.04, 0.027, 0x97866c)
      b(0, 0.012, 4.2 + j * pitch, 2.1, 0.04, 0.027, 0x97866c)
    }
    for (const s of [-1, 1]) {
      stairGlazing(face, s * 1.61, stairTop)
      gaps.push([s * 1.61, (stairTop + clearance) / 2, 1.08, stairTop - clearance])
      for (let row = 0; row < floors; row++) {
        const z = 5.56 + row * pitch
        for (const x of [8.44, 11.31]) {
          gaps.push([x * s, z, 1.18, 1.55])
          glazing(face, x * s, z, 1.18, 2, white, row, -0.22, 1.55)
        }
        if (row === 0) {
          gaps.push([5.26 * s, z, 1.97, 1.55])
          glazing(face, 5.26 * s, z, 1.97, 3, white, row, -0.22, 1.55)
        } else balcony(face, s, row, z)
      }
    }
    panelWall(face, -13, 13, clearance, height, 0, 0.3, panel, gaps)
    for (let i = -8; i <= 8; i++) {
      const u = i * 1.51
      if (gaps.some(([x, , w]) => Math.abs(x - u) < w / 2 + 0.02)) continue
      b(u, 0.016, (height + clearance) / 2, 0.022, 0.039, height - clearance, 0x958776)
    }
  }
  compressor(front, -4.99, 5.56 + 6 * pitch - 1.12, 1.372)
  for (const row of [4, 6]) compressor(front, 7.56, 5.56 + row * pitch + 0.56, 0.115)
  shadow(linkX, -6, 20, 6)
}
