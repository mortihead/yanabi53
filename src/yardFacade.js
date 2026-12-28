import { PI, frame, block, shadow } from './world.js'
import { glazing, compressor } from './frontage.js'
import { panelWall } from './openings.js'

import { yardPanel as panel, yardJoint as seam, yardJoints } from './cladding.js'

const white = 0xf3f2ea,
  timber = 0x765540
const roof = 0x424953
const base = 3.92
export const yardDepth = 1.25
const recess = 0.91
const nicheWidth = 2.45
const sideDepth = 0.32

// Высота площадок и длина марша заданы в координатах от стены дома.
export const yardEntries = [11.5, 19, 41.4, 57.8]
const serviceX = 29.78
export function porchElevation(x, y) {
  if (y <= 0.99 || y > 4.36) return 0
  if (Math.abs(x - serviceX) < 1.02) return Math.max(0, Math.min(0.4, (3.18 - y) * 0.386))
  for (let i = 1; i < yardEntries.length; i++) {
    if (Math.abs(x - yardEntries[i]) < 1.32) return Math.min(0.54, (4.36 - y) * 0.365)
  }
  return 0
}

function serviceDoor({ b, line }, u) {
  b(u, 0.064, 1.58, 1.6, 0.138, 2.47, 0xae854a)
  b(u, 0.145, 1.59, 1.29, 0.047, 2.295, 0xd9a349)
  b(u - 0.438, 0.189, 1.45, 0.04, 0.055, 0.329, 0x544731)
  b(u, 0.52, 0.241, 2.04, 1.05, 0.482, 0xcb9b4e)
  for (let j = 0; j < 3; j++) {
    const h = 0.352 - 0.11 * j
    b(u, 1.218 + j * 0.35, h / 2, 2.04, 0.35, h, 0xd6ac60)
  }
  b(u, 0.66, 3.067, 2.04, 1.33, 0.097, 0xc99655, false, 0.157)
  for (const s of [-1, 1]) line(u + s * 0.91, 0.15, 2.496, u + s * 0.91, 1.14, 2.934, 0.054, 0x8e723e)
}

// Слева от первого подъезда одна вертикаль окон стоит глубже остальной стены.
// На соседней секции тот же рисунок продолжается до её правого торца.
const bays = [
  [4.35, 3.05, 4],
  [9.18, 5.86, 7],
  [14.13, 1.29],
  [17.12, 1.29],
  [22.1, 5.94, 7],
  [27.12, 3.18, 4],
  [30.61, 3.12, 4],
  [34.04, 1.29],
  [37.03, 1.29],
  [42.07, 6, 7],
  [47.12, 3.28, 4],
  [50.41, 1.29],
  [53.4, 1.29],
  [56.91, 3.08, 4],
]

function residentialWall(face, left, right, front, depth, height, pitch, floors, columns) {
  const { b } = face
  const gaps = []
  for (let row = 0; row < floors; row++) {
    const z = 5.38 + row * pitch
    columns.forEach(([u, w, panes], index) => {
      const loggia = panes >= 4
      const h = loggia ? 1.78 : 1.54
      const old = loggia && ((index === 1 && [3, 6].includes(row)) || (row + index * 3) % 11 === 8)
      const trim = old ? timber : (row + index * 2) % 7 === 0 ? 0xb9b9ae : white
      const v = front - (loggia ? 0.21 : 0.255)
      gaps.push([u, z, w, h])
      glazing(face, u, z, w, panes || 2, trim, (row + index * 3) % 8, v, h, old)
      // Узкая тень перемычки, металлический отлив и стыки плит под лоджией.
      b(u, front - 0.113, z + h / 2 - 0.022, w, 0.222, 0.044, 0x897f71)
      b(u, front - 0.078, z - h / 2 + 0.006, w, 0.151, 0.044, 0x928c81)
      if (loggia) {
        const n = Math.round(w / 1.5)
        for (let i = 1; i < n; i++)
          b(u + w * (i / n - 0.5), front + 0.001, z - 1.583, 0.014, 0.012, 1.29, seam)
        if (row === 7 && index === 1) {
          for (let i = 0; i < panes; i++)
            b(
              u + ((i - (panes - 1) / 2) * (w - 0.065)) / panes,
              v + 0.077,
              z + 0.23,
              (w - 0.065) / panes - 0.07,
              0.021,
              1.11,
              0xd3d6cd,
            )
        }
      }
    })
    b((left + right) / 2, front + 0.002, z - 1.02, right - left, 0.012, 0.018, seam)
  }
  panelWall(face, left, right, base, height, front, depth, front < 0 ? 0xdbceb6 : panel, gaps)
  yardJoints(face, left, right, base, height, front, columns)
  for (let u = left + 1.4; u < right; u += 3.1) b(u, front + 0.01, height - 0.69, 0.14, 0.025, 0.22, 0x584e42)
}

export function yardFacade(left, right, y, entries, floors, pitch, height) {
  const face = frame(left, y)
  const { b } = face
  const w = right - left
  const start = left === 7 ? sideDepth : 0
  residentialWall(face, start, nicheWidth, -recess, yardDepth - recess, height, pitch, floors, [[1.39, 1.14]])
  residentialWall(face, nicheWidth, w, 0, yardDepth, height, pitch, floors, bays)
  // Боковая стенка ниши со стыками плит у первого подъезда.
  b(nicheWidth - 0.011, -recess / 2, (height + base) / 2, 0.022, recess, height - base, 0xb0a18b)
  for (let i = 0; i < floors; i++)
    b(nicheWidth - 0.024, -recess / 2, 4.36 + i * pitch, 0.01, recess, 0.02, 0xa69b85)
  b((w + nicheWidth) / 2, -0.05, height + 0.085, w - nicheWidth, 0.4, 0.168, roof)
  b(nicheWidth / 2, -recess / 2, height - 0.085, nicheWidth, recess, 0.17, panel)
  for (const [u, row] of [
    [8.11, 7],
    [20.76, 7],
    [13.74, 0],
    [22.75, 4],
    [33.83, 6],
    [51.12, 3],
    [54.1, 0],
  ])
    compressor(face, u, 5.38 + row * pitch - 1.1, 0)
  const ground = []
  const plaster = left === 7 ? 0xedbf6b : 0xe7be7e
  if (left === 7) {
    serviceDoor(face, serviceX - left)
    b((w + nicheWidth) / 2, 0.057, 0.25, w - nicheWidth, 0.119, 0.5, 0xba965d)
    b((w + nicheWidth) / 2, 0.177, 3.776, w - nicheWidth, 0.36, 0.282, 0xffdb94)
  }
  for (let i = 0; i < 19; i++) {
    const u = 1.5 + i * 3.04
    if (left === 7 && i > 0 && !entries.some((x) => Math.abs(x - left - u + 1.52) < 2.06)) {
      b(u - 1.52, 0.148, 1.87, 0.307, 0.32, 3.73, 0xffda92)
    }
    if (left === 7 && Math.abs(u + left - serviceX) < 1.24) continue
    if (entries.some((x) => Math.abs(x - left - u) <= 2.48)) continue
    const width = i === 0 ? 1.24 : 2.28
    const front = i === 0 ? -recess : 0
    const opening = [u, 1.94, width, 1.64]
    if (i === 0) panelWall(face, 0, nicheWidth, 0, base, front, yardDepth - recess, plaster, [opening])
    else ground.push(opening)
    glazing(face, u, 1.94, width, 3, white, i % 8, front - 0.25, 1.64, true)
    if (left === 7 && i > 0) {
      for (let j = -10; j <= 10; j++) {
        const a = (j * PI) / 20
        const l = Math.min(width / 2 / Math.abs(Math.sin(a)), 1.63 / Math.cos(a))
        face.line(u, -0.055, 1.124, u + l * Math.sin(a), -0.055, 1.124 + l * Math.cos(a), 0.024, 0x575041)
      }
      for (const z of [1.22, 2.05, 2.703]) b(u, -0.056, z, width, 0.035, 0.029, 0x524c42)
    } else
      for (let j = -5; j <= 5; j++) b(u + (j * width) / 11, front - 0.057, 1.94, 0.023, 0.03, 1.64, 0x565149)
  }
  panelWall(face, nicheWidth, w, 0, base, 0, yardDepth, plaster, ground)
  block(left + (w + nicheWidth) / 2, y - yardDepth / 2, w - nicheWidth, yardDepth)
  block(left + nicheWidth / 2, y - (yardDepth + recess) / 2, nicheWidth, yardDepth - recess)
  b((nicheWidth + w) / 2, 0.091, 3.72, w - nicheWidth, 0.084, 0.084, 0xe4a01b)
  b(nicheWidth, 0.091, 1.89, 0.084, 0.084, 3.66, 0xe4a01b)
  shadow(left + nicheWidth, y, 4.2, 3.32)
}

const cornerTileCount = 18

// Вертикальные швы продолжаются над и под окнами, но не пересекают рамы.
function cornerJoints({ b }, tile, width, height, pitch, flats, landings) {
  const openings = [...flats, ...landings]
  for (let n = 1; n < cornerTileCount; n++) {
    // Только у лоджии две плиты двойной ширины. Край окна кухни не смещает сетку швов.
    if (n === 2 || n === 4) continue
    const x = n * tile
    let low = base
    for (const [u, z, w, h] of openings) {
      if (Math.abs(u - x) >= w / 2 - 0.001) continue
      const high = z - h / 2
      if (high > low) b(x, sideDepth + 0.004, (low + high) / 2, 0.014, 0.012, high - low, seam)
      low = z + h / 2
    }
    b(x, sideDepth + 0.004, (low + height) / 2, 0.014, 0.012, height - low, seam)
  }
  // Ряды облицовки совпадают с верхом и низом окон квартир.
  for (const [, z] of landings) {
    const center = z + pitch / 2
    for (const s of [-1, 1]) {
      b(0.5 * tile, sideDepth + 0.003, center + s * 0.77, tile, 0.012, 0.018, seam)
      b(3 * tile, sideDepth + 0.003, center + s * 0.89, 4 * tile, 0.012, 0.018, seam)
      b((width + 5 * tile) / 2, sideDepth + 0.003, center + s * 0.77, width - 5 * tile, 0.012, 0.018, seam)
    }
  }
  b(width / 2, sideDepth + 0.003, height - 0.9, width, 0.012, 0.018, seam)
}

// Перпендикулярное крыло у бульвара замыкает нишу слева.
export const yardLine53 = 0.99
// Оба замера от внутреннего угла, с учётом ниши лестничной площадки.
const cornerStart = yardLine53 - recess
export const cornerEnd = cornerStart + 11.5
export const annexEnd = cornerStart + 22.6

export function cornerFacade(floors, pitch, height) {
  const face = frame(7, cornerEnd, -PI / 2)
  const width = cornerEnd - cornerStart
  const { b, line } = face
  const tile = (width - 0.035) / cornerTileCount
  // Положение левого края и ширина проёма в плитах, затем число створок.
  const bays = [
    [1, 4, 4],
    [8, 3, 3],
    [12.5, 1.5, 2],
    [16, 2, 2],
  ]
  const columns = bays.map(([start, span, panes]) => [(start + span / 2) * tile, span * tile, panes])
  const [, [wide, hallWidth], [narrow, kitchenWidth]] = columns
  const stairEdge = 16 * tile
  b(width / 2, sideDepth / 2, height + 0.085, width, sideDepth + 0.28, 0.168, roof)
  const flats = [],
    landings = []
  for (let row = 0; row < floors; row++) {
    for (const [index, [u, w, panes]] of columns.entries()) {
      const stair = index === 3
      const z = 5.38 + (row - (stair ? 0.5 : 0)) * pitch
      const h = stair ? 0.76 : index === 0 ? 1.78 : 1.54
      const wood = index === 0 && row === 1
      const openings = stair ? landings : flats
      openings.push([u, z, w, h])
      glazing(
        face,
        u,
        z,
        w,
        panes,
        wood ? timber : white,
        row + index,
        sideDepth - (index === 0 ? 0.21 : 0.25),
        h,
        wood,
      )
      b(u, sideDepth - 0.112, z + h / 2 - 0.022, w, 0.222, 0.044, 0x897f71)
      b(u, sideDepth - 0.078, z - h / 2 + 0.006, w, 0.151, 0.044, 0x928c81)
    }
  }
  // Низ первого лестничного окна заходит на первый этаж.
  panelWall(face, 0, stairEdge, base, height, sideDepth, sideDepth, panel, flats)
  panelWall(face, stairEdge, width, 0, height, sideDepth, sideDepth, panel, landings)
  cornerJoints(face, tile, width, height, pitch, flats, landings)
  b(wide, sideDepth + 0.01, height - 1.24, 0.11, 0.025, 0.16, 0x584e42)
  block(...face.at(width / 2, sideDepth / 2), width, sideDepth, face.angle)
  const ground = [
    [wide, 2.14, hallWidth, 1.58],
    [narrow, 2.14, kitchenWidth, 1.58],
  ]
  panelWall(face, 2.98, stairEdge, 0, base, sideDepth, sideDepth, 0xe7be7e, ground)
  for (const [u, z, w, h] of ground) {
    glazing(face, u, z, w, u === wide ? 3 : 2, white, 2, sideDepth - 0.23, h)
    for (let i = 1; i < Math.round(w * 6); i++)
      b(u - w / 2 + (w * i) / Math.round(w * 6), sideDepth - 0.05, z, 0.024, 0.024, h, 0x4d483e)
  }
  b(1.49, sideDepth / 2, base / 2, 2.98, sideDepth, base, 0x99978f)
  b(1.53, 0.357, 1.48, 1.4, 0.085, 2.33, 0x575955)
  b(1.53, 0.418, 1.48, 1.29, 0.06, 2.24, 0x777b79)
  b(1.07, 0.473, 1.41, 0.054, 0.06, 0.24, 0x393e3d)
  b(1.5, 0.87, 3.01, 2.81, 1.32, 0.128, 0xd1c8b3, false, 0.13)
  for (let i = 0; i < 3; i++)
    b(
      1.51,
      i === 0 ? 0.64 : 0.8 + 0.32 * i,
      0.065 * (3 - i),
      2.52,
      i === 0 ? 0.65 : 0.32,
      0.13 * (3 - i),
      0x868179,
    )
  for (const [u, row] of [
    [wide + tile, 0],
    [wide - tile, 2],
    [wide - tile, 4],
    [wide - tile, 7],
  ]) {
    const z = 4.26 + pitch * row
    compressor(face, u, z, sideDepth)
    const outer = row === 0 ? 11.7 * tile : 7.3 * tile
    line(u, 0.36, z, outer, 0.36, z + 0.27, 0.031, 0x635e53)
    line(outer, 0.36, z + 0.27, outer - 0.09, 0.36, z + 1.67, 0.031, 0x635e53)
  }
}
