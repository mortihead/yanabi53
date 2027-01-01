import { PI, box, frame, wall, cyl } from './world.js'
import { panelWall } from './openings.js'
import { glazing, compressor } from './frontage.js'
import { entrance } from './house51.js'

const trim = 0xe6e6de,
  steel = 0x5b5751,
  seam = 0xa09380,
  concrete = 0xbaab95

export function panelFacade(face, width, height, color = concrete) {
  const openings = []
  return {
    opening(u, z, w, h) {
      openings.push([u, z, w, h])
    },
    window(u, z, w, h, n, key) {
      openings.push([u, z, w, h])
      glazing(face, u, z, w, n, trim, key, -0.224, h)
      face.b(u, -0.067, z - h / 2, w, 0.21, 0.046, 0x948e83)
    },
    finish() {
      const shell = {
        b: (u, v, z, w, d, h, c) => box(...face.at(u, v), z, w, d, h, c, face.angle, false, wall),
      }
      panelWall(shell, -width / 2, width / 2, 0, height, 0, 0.3, color, openings)
    },
  }
}

function balcony49(f, panels, u, z, pitch, row, key, corner) {
  const { b, at, angle } = f
  const wood = corner ? row < 2 : key % 5 === 1
  const open = !corner && key % 13 === 0
  const metal = corner ? row === 3 : key % 4 === 0
  const color = wood ? 0xd4c4a4 : metal ? 0x9ea5a4 : key % 3 ? 0xe2e1d8 : 0xcacbc8
  const rim = wood ? 0x79543b : trim
  b(u, 0.615, z + 0.066, 3.31, 1.23, 0.132, 0x77736c)
  b(u, 1.118, z + 0.62, 3.29, 0.138, 0.96, color)
  b(u, 1.135, z + 1.116, 3.33, 0.18, 0.072, steel)
  if (metal) {
    for (let i = -12; i <= 12; i++) b(u + i * 0.129, 1.196, z + 0.62, 0.026, 0.024, 0.91, 0x808686)
  } else {
    for (const i of [-1, 0, 1]) b(u + i * 0.81, 1.193, z + 0.62, 0.022, 0.017, 0.94, 0xaea99c)
  }
  for (const s of [-1, 1]) {
    const p = u + s * 1.602
    b(p, 0.52, z + 0.62, 0.106, 1.04, 1.01, color)
    if (open) b(p, 0.52, z + 1.14, 0.11, 1.04, 0.066, steel)
    else glazing(frame(...at(p, 0.53), angle - (s * PI) / 2), 0, z + 2, 1.06, 1, rim, key, -0.025, 1.68)
  }
  if (open) panels.window(u, z + 1.62, 1.49, 1.48, 2, key)
  else glazing(f, u, z + 2, 3.26, wood ? 5 : 4, rim, key, 1.092, 1.68, wood)
  if (row === 7) b(u, 0.61, z + pitch, 3.4, 1.32, 0.128, steel)
  // Узкие застеклённые секции на боковине крайнего балкона.
  if (corner && [3, 5, 6].includes(row)) {
    b(u - 2, 0.55, z + 0.12, 0.75, 1.08, 0.12, steel)
    for (let i = 0; i < 3; i++) {
      const p = u - 2.27 + i * 0.253
      b(p, 1.033, z + 1.31, 0.24, 0.05, 2.32, 0x93a7aa)
      b(p - 0.12, 1.067, z + 1.31, 0.025, 0.048, 2.36, steel)
      for (let j = 0; j < 7; j++) b(p, 1.068, z + 0.17 + j * 0.36 + (i % 2) * 0.14, 0.24, 0.045, 0.02, steel)
    }
    b(u - 2, 0.56, z + 2.52, 0.79, 1.14, 0.085, steel)
  }
}

export function yardFacade49(face, count, section, pitch, height, depth, path) {
  const length = count * section
  const { b, at, angle } = face
  const panels = panelFacade(face, length, height)
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5 - count / 2) * section
    entrance(face, u, i)
    path(...at(u, 1.8), ...at(u, 7.7), 2.52, true)
    b(u, -3, height + 1.29, 4.1, 3.7, 2.58, 0x928879)
    b(u, -3, height + 2.6, 4.35, 3.97, 0.14, 0x595753)
    b(u, -1.13, height + 1.1, 1.12, 0.06, 1.86, 0x49484a)
    for (const dx of [-section / 2, -3.85, -1.75, 1.75, 3.85])
      b(u + dx, 0.01, height / 2, 0.031, 0.023, height, seam)
    for (let j = -8; j <= 8; j++) b(u + j, 0.014, height - 0.41, 0.31, 0.043, 0.095, steel)
    for (const s of [-1, 1]) {
      const corner = i === count - 1 && s === 1
      for (const dx of [2.67, 5.08]) panels.window(u + s * dx, 2.1, dx > 4 ? 1.37 : 1.28, 1.5, 2, i + 2 + s)
      for (let row = 0; row < 8; row++) {
        const bottom = 3.9 + row * pitch,
          key = 3 * i + row + 1 + s
        panels.window(u + s * 2.67, bottom + 1.62, 1.28, 1.49, 2, key)
        panels.window(u + s * 5.08, bottom + 1.62, 1.37, 1.49, 2, key + 3)
        if (s === 1) panels.window(u, bottom + 1.08, 2.65, 0.83, 3, key + 1)
        balcony49(face, panels, u + s * (section / 2 - 1.68), bottom, pitch, row, key, corner)
        if (key % 7 === 2 || (corner && row === 1)) compressor(face, u + s * 5.21, bottom + 0.54, 0.01)
      }
    }
  }
  panels.finish()
  b(0, 0.18, 3.25, length - 0.54, 0.108, 0.108, 0xe3aa38)
  for (const s of [-1, 1]) {
    cyl(...at(s * (length / 2 - 0.32), 0.18), 1.63, 0.056, 3.26, 0xe3aa38)
    const end = frame(...at((s * length) / 2, -(depth + 0.3) / 2), angle - (s * PI) / 2)
    const side = panelFacade(end, depth - 0.3, height)
    for (const dx of [-1.88, 1.88]) {
      side.window(dx, 2.1, 1.26, 1.48, 2, 1)
      for (let row = 0; row < 8; row++) side.window(dx, 5.52 + row * pitch, 1.26, 1.49, 2, row)
    }
    side.finish()
    for (let i = 0; i <= 8; i++) end.b(0, 0.009, 3.9 + pitch * i, depth - 0.3, 0.026, 0.034, seam)
    compressor(end, 3.21, 6.97, 0.02)
    end.sign(4.4, 0.046, 3.61, 2.36, 0.56, 'Т. ЯНАБИ  49', 'white', '#224479')
  }
  b(0, 0.013, 0.44, length, 0.052, 0.88, 0x908d84)
  face.sign(length / 2 - 1.52, 0.047, 3.61, 2.36, 0.56, 'Т. ЯНАБИ  49', 'white', '#224479')
}
