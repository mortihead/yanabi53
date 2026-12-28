import { north51, south51, center51, length51 as length } from './layout53.js'
import { boulevard51, stores51 } from './boulevard51.js'
import * as T from 'three'
import { PI, cyl, lampLight, instance, block, box, frame, footprints, shadow, wall } from './world.js'
import { panelWall } from './openings.js'
import { glazing, compressor } from './frontage.js'

const section = length / 4
const base = 3.9,
  pitch = 2.89,
  roof = base + 8 * pitch + 0.82
const concrete = 0xb3a38f,
  seam = 0x958877,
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

export function entrance({ b, sign, at, angle }, u, index) {
  const green = 0x368142
  // Дверь на уровне тротуара, под козырьком только открытая площадка.
  b(u, 0.044, 1.31, 1.94, 0.09, 2.52, green)
  b(u, 0.088, 1.24, 1.47, 0.062, 2.36, 0x353934)
  b(u, 0.124, 1.24, 1.36, 0.042, 2.25, 0x858782)
  b(u + 0.32, 0.154, 1.24, 0.024, 0.021, 2.24, steel)
  b(u + 0.19, 0.184, 1.19, 0.041, 0.081, 0.31, 0x332f2b)
  b(u - 0.829, 0.119, 1.32, 0.128, 0.077, 0.29, 0x313533)
  for (let i = 0; i < 4; i++) b(u - 0.829, 0.164, 1.31 - i * 0.036, 0.083, 0.012, 0.013, 0xb6b8ae)
  sign(u + 0.56, 0.158, 2.14, 0.25, 0.195, String(index + 1), 'white', '#315780')
  b(u, 0.92, 0.065, 2.91, 1.84, 0.13, 0x89847a)
  b(u - 1.11, 0.694, 1.255, 0.165, 1.39, 2.41, 0xc8b599, true)
  b(u - 1.11, 0.694, 0.172, 0.177, 1.41, 0.295, 0x847865)
  const screen = frame(...at(u - 1.018, 0.85), angle - PI / 2)
  screen.b(0, 0.01, 1.49, 0.57, 0.036, 0.83, 0x544d42)
  for (let i = 0; i < 3; i++) {
    screen.b(0, 0.038, 1.76 - i * 0.267, 0.51, 0.025, 0.248, [0xeee7d6, 0xc2cacc, 0xe2d5a5][i])
    for (let j = 0; j < 4; j++)
      screen.b(
        -0.036,
        0.055,
        1.83 - i * 0.267 - j * 0.044,
        j === 0 ? 0.37 : 0.25,
        0.008,
        0.015,
        j === 0 ? 0xb33e36 : steel,
      )
  }
  for (const s of [-1, 1]) {
    cyl(...at(u + s * 1.175, 1.52), 1.34, 0.056, 2.68, green, true)
    cyl(...at(u + s * 1.175, 1.52), 0.19, 0.066, 0.24, steel)
    b(u + s * 1.175, 0.85, 2.614, 0.082, 1.68, 0.083, steel)
  }
  lampLight(...at(u, 0.89), 2.61, angle)
  b(u, 0.891, 2.697, 2.98, 1.8, 0.091, 0x868984, false, 0.041)
  b(u, 1.785, 2.586, 3.01, 0.094, 0.291, 0xae3026)
  for (const s of [-1, 1]) {
    b(u + s * 1.468, 1.16, 2.594, 0.06, 1.22, 0.25, 0xaa3025)
    for (let i = 0; i < 13; i++) b(u + s * 1.5, 0.61 + i * 0.092, 2.592, 0.032, 0.036, 0.25, 0xd54732)
  }
  for (let j = -15; j <= 15; j++) b(u + j * 0.094, 1.84, 2.59, 0.035, 0.038, 0.286, 0xca392b)
  shadow(...at(u, 0.78), 4.4, 3.2, 0, 0.138)
}

const roundPipe = new T.CylinderGeometry(0.5, 0.5, 1, 12)
const elbow = new T.TorusGeometry(0.175, 0.061, 8, 12, PI / 2)
const pipeMaterial = new T.MeshLambertMaterial()

function utilities({ b, at, angle }) {
  const yellow = 0xe6a429
  const run = (v, z, w, color) =>
    instance(roundPipe, pipeMaterial, color, ...at(0, v), z, w, w, 69.1, angle, 0, -PI / 2)
  run(0.22, 3.294, 0.122, yellow)
  for (const z of [3.53, 3.59, 3.65]) run(0.066, z, 0.031, 0x463c32)
  for (let i = -11; i <= 11; i++) {
    const u = i * 3.07
    b(u, 0.046, 3.207, 0.186, 0.08, 0.219, 0xac8c58)
    b(u, 0.156, 3.21, 0.062, 0.27, 0.059, 0xb98429)
    instance(roundPipe, pipeMaterial, 0xb97f23, ...at(u, 0.22), 3.294, 0.141, 0.141, 0.046, angle, 0, -PI / 2)
  }
  for (const s of [-1, 1]) {
    instance(
      elbow,
      pipeMaterial,
      yellow,
      ...at(s * 34.55, 0.22),
      3.119,
      1,
      1,
      1,
      s === 1 ? angle : angle + PI,
    )
    const p = at(s * 34.725, 0.22)
    cyl(...p, 1.56, 0.061, 3.12, yellow)
    cyl(...p, 0.163, 0.068, 0.326, 0x393734)
    cyl(...p, 1.018, 0.103, 0.31, steel)
    for (const z of [0.77, 0.879, 1.164]) cyl(...p, z, 0.14, 0.042, z > 0.8 ? 0x888a83 : yellow)
    b(s * 34.725, 0.342, 1.02, 0.049, 0.254, 0.052, 0x666762)
    b(s * 34.725, 0.481, 1.02, 0.301, 0.032, 0.048, 0x979591)
  }
  for (const u of centers) {
    cyl(...at(u + 1.57, 0.22), 2.78, 0.036, 1.03, yellow)
    b(u + 1.57, 0.11, 2.28, 0.071, 0.22, 0.07, yellow)
  }
}

function grille({ b, line }, u) {
  const c = 0x413c35
  for (const s of [-1, 1]) {
    b(u + s * 0.62, 0.049, 2.11, 0.031, 0.087, 1.52, c)
    b(u, 0.083, 2.11 + s * 0.741, 1.28, 0.022, 0.027, c)
  }
  for (let j = -3; j <= 3; j++) {
    const p = u + j * 0.154
    line(p, 0.08, 2.85, p, 0.08, 2.14, 0.014, c)
    line(p, 0.08, 2.14, p, 0.174, 1.58, 0.014, c)
    line(p, 0.174, 1.58, p, 0.08, 1.37, 0.014, c)
    if (j < 3) {
      line(p, 0.08, 2.14, p + 0.154, 0.174, 1.58, 0.011, c)
      line(p + 0.154, 0.08, 2.14, p, 0.174, 1.58, 0.011, c)
    }
  }
  b(u, 0.174, 1.58, 1.255, 0.021, 0.023, c)
}

function longSide(face, yard) {
  const { b, line } = face,
    openings = []
  if (!yard) boulevard51(face, openings, centers, section, base, pitch)
  else
    centers.forEach((center, i) => {
      entrance(face, center, i)
      for (const side of [-1, 1]) {
        const near = center + side * 2.68,
          far = center + side * 5.04
        const u = center + side * (section / 2 - 1.54)
        // Между четвёртым подъездом и северным торцом внизу одно окно.
        const corner = i === centers.length - 1 && side === 1
        for (const x of corner ? [near] : [near, far]) {
          insert(face, openings, x, 2.11, 1.25, 1.47, 2, i + 1)
          if (x === far || i % 2) grille(face, x)
        }
        for (let row = 0; row < 8; row++) {
          const z = base + row * pitch + 1.58
          insert(face, openings, near, z, 1.25, 1.47, 2, row + i + 1 + side)
          insert(face, openings, far, z, 1.25, 1.47, 2, 2 * row + i + 3)
          balcony(face, openings, u, side, row, i)
          if (side === 1) insert(face, openings, center, z - 0.95, 2.48, 0.81, 3, i + row + 2)
        }
        for (const dx of [1.71, 3.88, 5.75]) b(center + side * dx, 0.012, roof / 2, 0.031, 0.023, roof, seam)
      }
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
    utilities(face)
    for (let j = -58; j <= 58; j++) {
      const u = j * 0.602
      if (centers.every((x) => Math.abs(u - x) > 1.21)) b(u, 0.041, 0.48, 0.584, 0.075, 0.96, 0x9a9c9b)
    }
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
  block(-1, center51, 16, length)
  footprints.push([-9, north51, 16, length, '51'])
  box(-1, center51, roof / 2, 15.4, length - 0.6, roof, concrete)
  box(-1, center51, 0.39, 16.09, length + 0.09, 0.78, 0x827f7b)
  box(-1, center51, roof + 0.064, 16.14, length + 0.14, 0.128, steel)
  const yard = frame(7, center51, -PI / 2)
  longSide(yard, true)
  longSide(frame(-9, center51, PI / 2), false)
  stores51()
  endWall(frame(-1, north51, PI))
  endWall(frame(-1, south51))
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
  return x >= 7 && x <= 8.84 && centers.some((u) => Math.abs(center51 - u - y) < 1.455) ? 0.06 : 0
}
