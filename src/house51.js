import { PI, block, box, frame, footprints, shadow, wall } from './world.js'
import { panelWall } from './openings.js'
import { glazing, compressor } from './frontage.js'

const length = 70.5,
  section = length / 4
const base = 3.9,
  pitch = 2.89,
  roof = base + 8 * pitch + 0.82
const concrete = 0xaaa9a8,
  seam = 0x918d86,
  trim = 0xe9ebea,
  steel = 0x555653
const centers = [-1.5, -0.5, 0.5, 1.5].map((i) => i * section)

function panels(face, span, openings) {
  const shell = { b: (u, v, z, w, d, h, c) => box(...face.at(u, v), z, w, d, h, c, face.angle, false, wall) }
  panelWall(shell, -span / 2, span / 2, 0, roof, 0, 0.3, concrete, openings)
  shadow(...face.at(0, 0), span * 1.25, 4, face.angle)
  for (let i = 0; i <= 8; i++) face.b(0, 0.009, base + i * pitch, span, 0.021, 0.036, seam)
}

function insert(face, openings, u, z, w, h, n, key) {
  openings.push([u, z, w, h])
  glazing(face, u, z, w, n, trim, key, -0.229, h)
}

// На границах секций балконы двух квартир стоят рядом. У торцов они одиночные.
function balcony(face, openings, u, side, row, index) {
  const { b, at } = face
  const bottom = base + pitch * row
  const outer = side > 0 ? index === 3 : index === 0
  const corner = outer && side > 0
  const key = row + index * 3 + side + 1
  const open = corner ? row === 7 || row === 4 : key % 11 === 0
  const wooden = corner ? row < 2 : key % 5 === 0
  const color = open ? 0xb0a99b : key % 7 === 0 ? 0x95bcd1 : key % 3 === 0 ? 0xbfc4c3 : 0xe0e4e6
  const width = 2.96,
    edge = width / 2
  b(u, 0.59, bottom + 0.066, width, 1.18, 0.132, 0x787777)
  b(u, 1.08, bottom + 0.623, width, 0.132, 0.98, color)
  b(u, 1.09, bottom + 1.12, width, 0.16, 0.063, steel)
  if (!open && !wooden)
    for (let j = -10; j <= 10; j++) b(u + j * 0.135, 1.149, bottom + 0.622, 0.025, 0.022, 0.94, 0xadb4b5)
  for (const s of [-1, 1]) {
    const x = u + s * (edge - 0.056)
    if (s === side && !outer) {
      b(x, 0.512, bottom + pitch / 2, 0.112, 1.024, pitch, 0xaba99f)
      continue
    }
    b(x, 0.512, bottom + 0.62, 0.112, 1.024, 1.01, color)
    if (!open) {
      const end = frame(...at(x, 0.51), face.angle - (s * PI) / 2)
      glazing(end, 0, bottom + 1.98, 0.99, 1, wooden ? 0x76513b : trim, key, -0.04, 1.66)
    } else b(x, 0.51, bottom + 1.12, 0.1, 1.02, 0.06, steel)
  }
  if (corner && row >= 4) {
    const strip = u - edge + 0.17
    b(strip, 1.17, bottom + 0.62, 0.33, 0.06, 1, 0xc0c6c1)
    for (let i = 0; i < 4; i++) {
      const z = bottom + 0.14 + i * 0.232
      for (const s of [-1, 1]) {
        face.line(strip, 1.21, z, strip + s * 0.12, 1.21, z + 0.116, 0.022, steel)
        face.line(strip, 1.21, z + 0.232, strip + s * 0.12, 1.21, z + 0.116, 0.022, steel)
      }
    }
  }
  if (open) {
    insert(face, openings, u, bottom + 1.63, 1.25, 1.47, 2, key)
    if (corner && row === 7) {
      b(u - 0.95, 1.19, bottom + 0.78, 0.8, 0.046, 0.83, 0x477560)
      for (let j = 0; j < 5; j++) b(u - 1.28 + j * 0.15, 1.22, bottom + 0.78, 0.034, 0.02, 0.83, 0xa0bca7)
    }
  } else {
    glazing(face, u, bottom + 1.982, width - 0.045, 4, wooden ? 0x75513c : trim, key, 1.047, 1.674, wooden)
    if (row === 7) b(u, 0.6, bottom + pitch, width, 1.25, 0.126, steel)
  }
}

function entrance({ b, sign, line }, u, index) {
  b(u, 0.57, 1.54, 3.55, 1.14, 3.08, 0x518555, true)
  b(u, 1.17, 1.54, 1.57, 0.1, 2.37, 0x474b44)
  b(u, 1.24, 1.54, 1.43, 0.07, 2.29, 0xcccac4)
  b(u + 0.32, 1.29, 1.55, 0.032, 0.04, 2.23, steel)
  b(u + 0.16, 1.32, 1.54, 0.054, 0.084, 0.4, steel)
  b(u - 0.93, 1.195, 1.58, 0.16, 0.13, 0.31, 0x353a38)
  sign(u + 1.24, 1.17, 2.05, 0.53, 0.36, String(index + 1), 'white', '#315780')
  b(u, 1.03, 3.06, 4.14, 2.09, 0.21, 0x9a302a)
  b(u, 2.07, 3.02, 4.15, 0.095, 0.25, 0xc73729)
  for (let j = 0; j < 3; j++)
    b(
      u,
      1.49 + 0.3 * j + (j === 0 ? 0 : 0.215),
      0.075 * (3 - j),
      2.56,
      j === 0 ? 0.73 : 0.3,
      0.15 * (3 - j),
      0x8c877f,
    )
  line(u - 1.86, 0.13, 3.68, u - 1.86, 0.13, 0.36, 0.059, 0xd3a44c)
}

function longSide(face, yard) {
  const { b, line } = face,
    openings = []
  centers.forEach((center, i) => {
    if (yard) entrance(face, center, i)
    for (const side of [-1, 1]) {
      const near = center + side * 2.68,
        far = center + side * 5.04
      const u = center + side * (section / 2 - 1.54)
      if (yard) for (const x of [near, far, u]) insert(face, openings, x, 2.11, 1.25, 1.47, 2, i + 1)
      for (let row = 0; row < 8; row++) {
        const z = base + row * pitch + 1.58
        insert(face, openings, near, z, 1.25, 1.47, 2, row + i + 1 + side)
        insert(face, openings, far, z, 1.25, 1.47, 2, 2 * row + i + 3)
        if (yard) {
          balcony(face, openings, u, side, row, i)
          if (side === 1) insert(face, openings, center, z - 0.95, 2.48, 0.81, 3, i + row + 2)
        } else {
          insert(face, openings, u, z + 0.16, 2.92, 1.76, 4, row + i)
          b(u, 0.015, z - 1.16, 2.93, 0.045, 0.85, 0xd0d0cc)
        }
      }
      for (const dx of [1.71, 3.88, 5.75]) b(center + side * dx, 0.012, roof / 2, 0.031, 0.023, roof, seam)
    }
    if (!yard)
      for (let row = 0; row < 8; row++)
        insert(face, openings, center, base + row * pitch + 1.58, 1.26, 1.47, 2, i + row)
    if (i > 0) b(center - section / 2, 0.014, roof / 2, 0.05, 0.024, roof, seam)
  })
  panels(face, length, openings)
  // Рельефный пояс под карнизом.
  for (let i = 0; i < 76; i++) {
    const u = ((i - 37.5) * length) / 76
    b(u, 0.024, roof - 0.55, 0.36, 0.06, 0.098, 0x484742)
    for (const s of [-1, 1]) line(u, 0.054, roof - 0.092, u + s * 0.42, 0.054, roof - 0.69, 0.074, 0xa19c93)
  }
  if (yard) {
    line(-35, 0.135, 3.68, 35, 0.135, 3.68, 0.083, 0xdbaf55)
    for (const [u, row] of [
      [31, 7],
      [20.6, 4],
      [12.3, 6],
      [-4, 3],
      [-15.3, 5],
      [-29.8, 1],
    ])
      compressor(face, u, base + row * pitch + 0.61, 0)
  }
}

function endWall(face) {
  const openings = []
  for (const side of [-1, 1]) {
    const u = side * 1.88
    for (let i = 0; i < 9; i++)
      insert(face, openings, u, i === 0 ? 2.1 : base + (i - 1) * pitch + 1.58, 1.26, 1.47, 2, i + 1 + side)
    face.b(side * 4, 0.014, roof / 2, 0.038, 0.023, roof, seam)
  }
  panels(face, 15.4, openings)
  compressor(face, -3.07, base + pitch * 2 + 0.73, 0)
  compressor(face, 3.07, 2.38, 0)
  face.sign(5.5, 0.04, 3.58, 2.43, 0.58, 'Т. ЯНАБИ  51', 'white', '#224479')
}

export function house51() {
  block(-1, 61.75, 16, length)
  footprints.push([-9, 26.5, 16, length, '51'])
  box(-1, 61.75, roof / 2, 15.4, length - 0.6, roof, concrete)
  box(-1, 61.75, 0.39, 16.09, length + 0.09, 0.78, 0x827f7b)
  box(-1, 61.75, roof + 0.064, 16.14, length + 0.14, 0.128, steel)
  const yard = frame(7, 61.75, -PI / 2)
  longSide(yard, true)
  longSide(frame(-9, 61.75, PI / 2), false)
  endWall(frame(-1, 26.5, PI))
  endWall(frame(-1, 97))
  const { b, line } = yard
  for (const u of centers) {
    b(u, -2.82, roof + 1.54, 4.29, 3.88, 3.08, 0x968e83)
    b(u, -2.82, roof + 3.09, 4.41, 4.01, 0.158, steel)
    b(u + 0.92, -0.85, roof + 1.31, 0.84, 0.12, 1.82, 0x464e56)
    b(u, -0.83, roof + 2.42, 4.32, 0.11, 0.08, steel)
    line(u + 1.62, -1.72, roof + 3.1, u + 1.62, -1.72, roof + 4.74, 0.048, steel)
    for (const s of [-1, 1])
      line(u + 1.62, -1.72, roof + 4.5, u + 1.62 + s * 0.82, -1.72, roof + 3.12, 0.022, steel)
    b(u - 4.3, -1.89, roof + 0.37, 0.84, 0.94, 0.52, steel)
    b(u - 4.3, -1.89, roof + 0.69, 1.19, 1.31, 0.11, steel)
  }
}

export function entry51Elevation(x, y) {
  if (x < 8.14 || x > 9.46 || !centers.some((u) => Math.abs(61.75 - u - y) < 1.28)) return 0
  return Math.min(0.38, (9.46 - x) * 0.5)
}
