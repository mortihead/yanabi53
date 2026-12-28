import { Shape } from 'three'
import { PI, block, extrude, footprints, frame, lampLight, shadow } from './world.js'
import { compressor, glazing } from './frontage.js'
import { storefront, streetWall, streetWall201 } from './layout53.js'

const trim = 0xf1eee4
const platformDepth = 1.17
const mint = 0x96d797
const orange = 0xe87544
const clinicDoors = [
  [198.1, 5.2, 1.94],
  [237, 5.16, 1.94],
]

// Контур идёт вдоль переулка с запада на восток. Ниши заканчиваются под общей кровлей.
function outline(left, right, back, doors, lip = 0) {
  const shape = new Shape()
  const front = -storefront + lip
  const r = 1.06 + lip
  shape.moveTo(left - lip, -back)
  shape.lineTo(left - lip, front - r)
  shape.quadraticCurveTo(left - lip, front, left - lip + r, front)
  for (const [x, width, inset] of doors) {
    shape.lineTo(x - width / 2, front)
    shape.lineTo(x - width / 2, front - inset)
    shape.lineTo(x + width / 2, front - inset)
    shape.lineTo(x + width / 2, front)
  }
  shape.lineTo(right + lip - r, front)
  shape.quadraticCurveTo(right + lip, front, right + lip, front - r)
  shape.lineTo(right + lip, -back)
  return shape
}

function annex(left, right, back, doors, view, clinic = false) {
  const depth = back - storefront
  const face = frame(0, storefront, PI)
  footprints.push([left, storefront, right - left, depth, '', view])
  extrude(outline(left, right, back, doors), 0, 3.08, clinic ? mint : 0xcac0ad)
  extrude(outline(left, right, back, doors, 0.036), 0, 0.48, clinic ? 0x84c78c : 0x827c73)
  extrude(outline(left, right, back, []), 3.08, 1.03, clinic ? mint : 0xe7e2d7)
  extrude(outline(left, right, back, [], 0.115), 4.11, 0.13, 0x494544)
  // Светлый отлив по краю тёмной рулонной кровли.
  extrude(outline(left, right, back, [], 0.115), 4.24, 0.035, 0xd8d7ce)
  extrude(outline(left, right, back, [], -0.22), 4.275, 0.012, 0x59575a)
  const { b } = face
  for (let x = left + 2; x < right - 1; x += 1.46)
    b(-x, -depth / 2, 4.29, 0.026, depth - 0.64, 0.008, 0x514f52)
  if (!clinic) {
    b(-(left + right) / 2, 0.024, 3.09, right - left - 2, 0.06, 0.053, 0x928e84)
    for (let x = left + 1.23; x < right - 1; x += 1.46) b(-x, 0.013, 3.6, 0.022, 0.026, 0.98, 0xbab4a8)
  }
  function windows(start, end) {
    const span = end - start
    block((start + end) / 2, storefront + depth / 2, span, depth)
    if (clinic) {
      if (start === left) {
        for (const x of [180.8, 182.25, 183.7, 185.15])
          glazing(face, -x, 1.96, 0.48, 1, trim, 2, 0.05, 1.99, true)
        glazing(face, -188.35, 1.95, 2.38, 2, trim, 3, 0.05, 2.08, true)
        glazing(face, -192.82, 1.95, 4.14, 4, trim, 0, 0.05, 2.08, true)
        return
      }
      const last = end === right
      const w = last ? span - 1.08 : span
      b(-start - w / 2, 0.023, 2.05, w, 0.06, 4.1, last ? trim : orange)
    }
    const n = Math.round(span / (clinic ? 3.95 : 5.5))
    for (let j = 0; j < n; j++) {
      const u = -start - ((j + 0.5) * span) / n
      const w = span / n - 0.8
      if (clinic) {
        glazing(face, u, 1.95, w, 3, trim, j, 0.105, 2.1, true)
        continue
      }
      glazing(face, u, 1.81, w, 6, trim, j, 0.051, 2.1, true)
      b(u, 0.169, 1.02, w, 0.036, 0.46, 0xb8c6c3)
      b(u, 0.169, 1.81, 0.13, 0.04, 2.1, trim)
    }
  }

  let start = left
  for (const [x, width, inset] of doors) {
    windows(start, x - width / 2)
    start = x + width / 2
    block(x, storefront + (depth + inset) / 2, width, depth - inset)
    if (clinic) {
      b(-x, 0.028, 3.586, width, 0.07, 1.03, trim)
      for (const s of [-1, 1]) b(-x + s * (width / 2 - 0.022), -inset / 2, 1.54, 0.052, inset, 3.08, orange)
      compressor(face, -x - width / 2 + 0.47, 2.69, -inset + 0.05)
    }
    const door = frame(x, storefront + inset, PI)
    for (const s of [-1, 1]) {
      const u = s * width * 0.235,
        w = width * 0.44
      glazing(door, u, 1.65, w, 2, trim, 3, 0.073, 2.56, true)
      door.b(u, 0.181, 0.77, w, 0.05, 0.8, trim)
      door.b(u - s * w * 0.37, 0.25, 1.47, 0.045, 0.07, 0.43, 0x515459)
    }
    b(-x, -inset / 2, 0.135, width - 0.02, inset + 0.02, 0.27, 0x948a7c)
    b(-x, 0.2, 0.078, width, 0.42, 0.156, 0xaaa093)
    b(-x, -inset / 2, 3.036, 1.04, 0.24, 0.063, trim)
    lampLight(x, storefront + inset / 2, 2.99, PI, 1, 0.23, 0.07)
    shadow(x, storefront + inset / 2, width * 1.6, inset * 3)
  }
  windows(start, right)

  for (const s of [-1, 1]) {
    const side = frame(s < 0 ? left : right, storefront + depth / 2, (-s * PI) / 2)
    if (clinic && s < 0) {
      glazing(side, 1.93, 1.98, 1.36, 2, trim, 0, 0.05, 2.06, true)
      for (const u of [-0.24, -2.14]) glazing(side, u, 1.98, 0.49, 1, trim, 2, 0.05, 2.06, true)
      continue
    }
    for (const u of [-1.34, 1.34]) glazing(side, u, 1.85, 2.34, 3, trim, 2, 0.06, 2.05, true)
    for (let i = -2; i <= 2; i++) side.b(i * 1.29, 0.013, 3.6, 0.022, 0.026, 0.98, 0xbab4a8)
  }
  shadow((left + right) / 2, storefront, right - left, 3)
  return face
}

const shopDoors = [
  [96, 3.4, 1.15],
  [112, 4.2, 1.15],
  [131.4, 4.2, 1.15],
  [147.8, 3.4, 1.15],
]
export function shops532() {
  const face = annex(92, 152, streetWall, shopDoors, '#53-2')
  for (const [x, w, text, color] of [
    [96, 4.4, 'OZON', '#1763ce'],
    [112, 7.3, 'СОЗВЕЗДИЕ', '#217a64'],
    [147.8, 5.4, 'НАТАТАМИ', '#393e74'],
  ]) {
    face.b(-x, 0.085, 3.58, w, 0.186, 0.78, 0xe9e6db)
    face.sign(-x, 0.19, 3.58, w - 0.08, 0.73, text, 'white', color)
  }
}

export function clinic201() {
  const face = annex(177, 260, streetWall201, clinicDoors, '#railway201', true)
  const { b, sign, line } = face
  sign(-237, 0.083, 3.59, 4.95, 0.49, 'ДЕТСКОЕ ОТДЕЛЕНИЕ № 7', 'white', '#236a80')
  sign(-178.3, 0.058, 1.64, 0.42, 0.23, '20/1', 'white', '#28558b')
  // Низкая площадка с поручнями вдоль оранжевой части поликлиники.
  b(-202, platformDepth / 2, 0.135, 7.8, platformDepth, 0.27, 0xa29989)
  for (const z of [0.77, 1.21]) {
    line(-205.9, platformDepth, z, -199.25, platformDepth, z, 0.04, 0x776659)
    line(-205.9, platformDepth, z, -205.9, 0.05, z, 0.04, 0x776659)
  }
  for (let j = 0; j <= 7; j++) b(-199.25 - 0.95 * j, platformDepth, 0.68, 0.045, 0.045, 1.09, 0x776659)
  block(202.575, storefront - platformDepth, 6.65, 0.05)
  block(205.9, storefront - platformDepth / 2, 0.05, platformDepth)
  for (const x of [178, 194.65, 201.45]) {
    b(-x, 0.12, 3.64, 0.22, 0.21, 0.23, 0x656663)
    b(-x, 0.23, 3.64, 0.16, 0.03, 0.18, trim)
  }
}

export function railwayElevation(x, y) {
  const fromFront = y - storefront
  if (x > 198.1 && x < 205.9 && fromFront < 0 && fromFront >= -platformDepth) return 0.27
  if (fromFront < -0.41 || fromFront > 1.94) return 0
  const inside = ([center, width, inset]) => Math.abs(x - center) < width / 2 && fromFront <= inset
  if (!clinicDoors.some(inside) && !shopDoors.some(inside)) return 0
  return fromFront < 0 ? 0.15 : 0.27
}
