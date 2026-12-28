import { Shape } from 'three'
import { PI, block, extrude, footprints, frame, lampLight, shadow } from './world.js'
import { glazing } from './frontage.js'
import { storefront, streetWall, streetWall201 } from './layout53.js'

const trim = 0xf1eee4
const clinicDoor = 237
const recess = 1.94
const clinicWidth = 5.16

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

function annex(left, right, back, doors, view) {
  const depth = back - storefront
  const face = frame(0, storefront, PI)
  footprints.push([left, storefront, right - left, depth, '', view])
  extrude(outline(left, right, back, doors), 0, 3.08, 0xcac0ad)
  extrude(outline(left, right, back, doors, 0.036), 0, 0.48, 0x827c73)
  extrude(outline(left, right, back, []), 3.08, 1.03, 0xe7e2d7)
  extrude(outline(left, right, back, [], 0.115), 4.11, 0.13, 0x494544)
  // Светлый отлив по краю тёмной рулонной кровли.
  extrude(outline(left, right, back, [], 0.115), 4.24, 0.035, 0xd8d7ce)
  extrude(outline(left, right, back, [], -0.22), 4.275, 0.012, 0x59575a)
  const { b } = face
  for (let x = left + 2; x < right - 1; x += 1.46)
    b(-x, -depth / 2, 4.29, 0.026, depth - 0.64, 0.008, 0x514f52)
  b(-(left + right) / 2, 0.024, 3.09, right - left - 2, 0.06, 0.053, 0x928e84)
  for (let x = left + 1.23; x < right - 1; x += 1.46) b(-x, 0.013, 3.6, 0.022, 0.026, 0.98, 0xbab4a8)

  function windows(start, end) {
    const span = end - start
    block((start + end) / 2, storefront + depth / 2, span, depth)
    const n = Math.round(span / 5.5)
    for (let j = 0; j < n; j++) {
      const u = -start - ((j + 0.5) * span) / n
      const w = span / n - 0.8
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
  const face = annex(177, 260, streetWall201, [[clinicDoor, clinicWidth, recess]], '#railway201')
  face.sign(-clinicDoor, 0.066, 3.59, 8.35, 0.7, 'ДЕТСКОЕ ОТДЕЛЕНИЕ № 7', 'white', '#236a80')
  face.sign(-clinicDoor - 2.8, 0.073, 1.9, 0.4, 0.42, '7', 'white', '#236a80')
}

export function railwayElevation(x, y) {
  const fromFront = y - storefront
  if (fromFront < -0.41 || fromFront > recess) return 0
  const inside = (center, width, inset) => Math.abs(x - center) < width / 2 && fromFront <= inset
  if (!inside(clinicDoor, clinicWidth, recess) && !shopDoors.some((door) => inside(...door))) return 0
  return fromFront < 0 ? 0.15 : 0.27
}
