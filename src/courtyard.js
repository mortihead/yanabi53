import { PI, box, frame, footprints, wall, stone, pane, shadow, cyl, blob } from './world.js'
import { compressor } from './frontage.js'

const ochre = 0xe2c381,
  base = 0x843d39,
  ivory = 0xeee7d9,
  cap = 0x633f3d
const roof = 7.53,
  entryX = 61.9

// Четыре крыла оставляют открытым квадратный световой двор.
function wing(x1, y1, x2, y2, id = '') {
  const x = (x1 + x2) / 2,
    y = (y1 + y2) / 2,
    w = x2 - x1,
    d = y2 - y1
  footprints.push([x1, y1, w, d, id])
  box(x, y, roof / 2, w, d, roof, ochre, 0, true, wall)
  box(x, y, 0.67, w + 0.06, d + 0.06, 1.34, base)
  box(x, y, roof + 0.036, w, d, 0.076, 0xa59888)
}

function officeWindow(face, u, z, variation) {
  const { b, at, angle } = face
  const w = 2.78,
    h = 1.62
  const colors = [0x4f616d, 0x776b5e, 0x4b5560, 0x7f888b, 0x485763, 0x5a6062]
  b(u, 0.044, z, w + 0.14, 0.108, h + 0.14, 0x879293)
  b(u, 0.105, z, w, 0.071, h, ivory)
  const widths = variation % 2 ? [0.54, 0.79, 0.53, 0.78] : [0.78, 0.53, 0.78, 0.55]
  let start = u - w / 2 + 0.07
  for (let i = 0; i < 4; i++) {
    const span = widths[i],
      p = start + span / 2
    pane(...at(p, 0.151), angle, span - 0.076, 1.49, z, colors[(i + variation) % colors.length])
    if ((i + variation) % 4 === 0) b(p, 0.183, z + 0.36, span, 0.043, 0.063, ivory)
    start += span
  }
  b(u, 0.171, z - 0.856, w + 0.17, 0.245, 0.066, 0xc0bcae)
}

function parapet(x1, y1, x2, y2) {
  const l = Math.hypot(x1 - x2, y1 - y2),
    a = Math.atan2(y2 - y1, x2 - x1)
  const { b } = frame((x1 + x2) / 2, (y1 + y2) / 2, a)
  b(0, 0, roof + 0.234, l + 0.085, 0.18, 0.46, ochre)
  b(0, 0, roof + 0.48, l + 0.15, 0.23, 0.054, cap)
}

function vent(x, y, w) {
  box(x, y, roof + 0.38, w, 0.61, 0.66, 0x945345)
  box(x, y, roof + 0.72, w + 0.13, 0.73, 0.081, cap)
  for (let i = 0; i < w - 0.18; i += 0.22)
    box(x - w / 2 + 0.12 + i, y - 0.306, roof + 0.528, 0.124, 0.046, 0.242, 0x49332d)
}

function entrance() {
  const { b, sign, line } = frame(entryX, 47.5, PI)
  b(0, 0.154, 1.801, 3.55, 0.314, 3.55, ivory, true)
  b(0, 0.361, 1.866, 1.55, 0.12, 2.496, 0x635550)
  b(0, 0.432, 1.82, 1.34, 0.075, 2.36, 0x934f37)
  b(0.48, 0.492, 1.77, 0.061, 0.082, 0.39, 0xcdbe94)
  b(0, 0.82, 3.231, 2.39, 1.65, 0.145, 0x443938, false, 0.091)
  for (const s of [-1, 1]) line(s * 1.03, 0.31, 2.76, s * 1.03, 1.25, 3.18, 0.047, cap)
  sign(1.253, 0.329, 2.751, 0.855, 0.49, 'ВОЕНКОМАТ', '#fae3af', '#8a3624')
  for (let i = 0; i < 5; i++) {
    const h = (5 - i) * 0.134
    b(0, 0.5 + i * 0.334, h / 2, 2.7, 0.334, h, 0x8e8782)
    b(0, 0.661 + i * 0.334, h, 2.71, 0.062, 0.032, 0xb5aba2)
  }
  for (const x of [entryX - 2.27, entryX + 2.27]) {
    cyl(x, 46.26, 0.223, 0.48, 0.41, base, true)
    cyl(x, 46.26, 0.425, 0.49, 0.068, 0xc7c8b7)
    cyl(x, 46.26, 0.467, 0.425, 0.021, 0x564738)
    blob(x, 46.26, 0.642, 0.81, 0.76, 0.53, 0x5e7939, true)
  }
}
export function courtyardElevation(x, y) {
  if (Math.abs(x - entryX) > 1.35 || y > 47.2 || y < 45.5) return 0
  return Math.min(0.67, (y - 45.5) * 0.406)
}

export function courtyardOffice() {
  wing(41, 47.5, 69, 57.4, '51/1')
  wing(41, 57.4, 49, 66)
  wing(57.4, 57.4, 64.7, 66)
  wing(36.7, 66, 64.7, 76)
  const front = frame(55, 47.5, PI)
  for (let i = 0; i < 6; i++) {
    const u = (i - 2.5) * 4.6
    officeWindow(front, u, 5.86, i)
    if (i !== 1) officeWindow(front, u, 2.46, i + 1)
  }
  compressor(front, 10.01, 5.14, 0.161)
  entrance()
  const west = frame(41, 47.5, PI / 2)
  for (let i = 0; i < 3; i++) {
    const u = 6.49 + 4.46 * i
    officeWindow(west, u, 5.86, i + 1)
    if (i < 2) officeWindow(west, u, 2.46, i + 2)
  }
  west.b(15.63, 0.092, 1.71, 2.78, 0.18, 3.48, 0x393e42)
  for (let i = 0; i < 11; i++) west.b(15.63, 0.184, 0.221 + i * 0.291, 2.66, 0.044, 0.032, 0x616163)
  west.b(15.63, 0.214, 1.74, 0.043, 0.05, 3.4, 0x161b1f)
  for (const [x, y, a, count, span] of [
    [50.7, 76, 0, 6, 4.6],
    [64.7, 66.7, -PI / 2, 4, 4.34],
    [69, 52.45, -PI / 2, 2, 4.41],
    [53.2, 57.4, 0, 2, 3.94],
    [53.2, 66, PI, 2, 3.94],
    [49, 61.7, -PI / 2, 2, 3.96],
    [57.4, 61.7, PI / 2, 2, 3.96],
  ]) {
    const face = frame(x, y, a)
    for (let i = 0; i < count; i++)
      for (let row = 0; row < 2; row++)
        officeWindow(face, (i - (count - 1) / 2) * span, 2.46 + row * 3.4, i + row)
  }
  for (const outline of [
    [
      [41, 47.5],
      [69, 47.5],
      [69, 57.4],
      [64.7, 57.4],
      [64.7, 76],
      [36.7, 76],
      [36.7, 66],
      [41, 66],
    ],
    [
      [49, 57.4],
      [57.4, 57.4],
      [57.4, 66],
      [49, 66],
    ],
  ]) {
    outline.forEach(([x, y], i) => parapet(x, y, ...outline[(i + 1) % outline.length]))
  }
  for (const y of [49.7, 74.2])
    for (const x of [43.5, 47.1, 50.4, 53.8, 56.5, 58.4, 61.25, 63.4]) vent(x, y, x === 56.5 ? 1.39 : 0.77)
  for (const x of [43.3, 62.2]) for (const y of [56.4, 60.9, 65.48, 68.51]) vent(x, y, 1.14)
  box(54, 41.96, -0.007, 34.4, 11.46, 0.133, 0xd4cdc1, 0, false, stone)
  box(39, 56.8, -0.01, 4.3, 18.6, 0.137, 0xbfb8ab, 0, false, stone)
  shadow(55, 47.45, 39, 4.5)
  shadow(41, 56.8, 4, 24)
}
