import { PI, box, frame, wall, cyl, shadow, lampLight } from './world.js'
import { panelWall } from './openings.js'
import { glazing, compressor } from './frontage.js'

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

export function balcony49(f, panels, u, z, pitch, row, key, corner) {
  const { b, at, angle } = f
  const wood = corner ? row < 2 : key % 7 === 1
  const open = !corner && ((key > 0 && key % 17 === 0) || (key === 10 && row === 5))
  const metal = !wood && !open && key % 3 !== 2
  const color = wood ? 0xbdb7a5 : metal ? 0xe0e4e6 : key % 2 ? 0x9ca7a9 : 0xcacbc8
  const rim = wood ? 0x744323 : trim
  b(u, 0.615, z + 0.066, 3.31, 1.23, 0.132, 0x77736c)
  b(u, 1.118, z + 0.62, 3.29, 0.138, 0.96, color)
  b(u, 1.135, z + 1.116, 3.33, 0.18, 0.072, steel)
  if (metal) {
    for (let i = -12; i <= 12; i++) b(u + i * 0.129, 1.196, z + 0.62, 0.026, 0.024, 0.91, 0xbcc4c6)
  } else {
    for (const i of [-1, 0, 1]) b(u + i * 0.81, 1.193, z + 0.62, 0.022, 0.017, 0.94, 0xaea99c)
  }
  for (const s of [-1, 1]) {
    const p = u + s * 1.602
    b(p, 0.52, z + 0.62, 0.106, 1.04, 1.01, color)
    if (open) b(p, 0.52, z + 1.14, 0.11, 1.04, 0.066, steel)
    else glazing(frame(...at(p, 0.53), angle - (s * PI) / 2), 0, z + 2, 1.06, 1, rim, key, -0.112, 1.68)
  }
  if (open) panels.window(u, z + 1.62, 2.14, 1.48, 3, key)
  else glazing(f, u, z + 2, 3.26, wood ? 5 : 4, rim, key, 1.038, 1.68, wood)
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

export function panelEntry({ at, b, sign, angle }, u, number, portal = 0x287649) {
  b(u, 0.06, 1.41, 3.42, 0.12, 2.82, portal)
  b(u, 0.72, 0.069, 3.82, 1.5, 0.138, 0x88847b)
  b(u, 0.79, 2.88, 3.78, 1.69, 0.18, 0xb5b3ac)
  b(u, 1.64, 2.885, 3.83, 0.046, 0.215, 0x969da2)
  b(u - 0.4, 0.73, 1.46, 0.115, 1.43, 2.81, 0xc3bdb0, true)
  for (const s of [-1, 1]) {
    const x = u + 0.98 * s
    b(x, 0.139, 1.128, 1, 0.062, 2.1, 0x43433f)
    b(x, 0.174, 1.128, 0.94, 0.026, 2.04, 0x72787a)
    b(x - 0.34, 0.217, 1.09, 0.038, 0.071, 0.28, 0x333632)
    b(x, 0.17, 2.47, 0.226, 0.112, 0.191, 0xdedbc8)
    cyl(...at(u + s * 1.67, 1.43), 1.41, 0.048, 2.82, portal, true)
  }
  b(u + 0.023, 0.15, 1.76, 0.545, 0.064, 0.78, 0xbebca6)
  for (let i = 0; i < 6; i++)
    b(
      u + (i % 2) * 0.233 - 0.099,
      0.19,
      1.526 + Math.floor(i / 2) * 0.23,
      0.205,
      0.012,
      0.191,
      i % 3 ? 0xeee9d9 : 0xb8c1c7,
    )
  b(u + 0.391, 0.162, 1.295, 0.136, 0.093, 0.31, 0x232524)
  sign(u + 1.24, 0.134, 2.31, 0.33, 0.176, 'П. ' + number, 'white', '#224072')
  b(u + 1.91, 1.21, 0.38, 0.364, 0.412, 0.582, 0x33669d, true)
  b(u + 1.91, 1.21, 0.675, 0.336, 0.38, 0.018, 0x242727)
  lampLight(...at(u, 0.83), 2.75, angle)
  shadow(...at(u, 0.72), 5.31, 3.98, 0, 0.149)
}

export function yardFacade49(id, face, count, section, pitch, height, depth, path) {
  const brigades = id === '3' || id === '5'
  const address = (brigades ? 'ФРОНТОВЫХ БРИГАД  ' : 'Т. ЯНАБИ  ') + id
  const length = count * section
  const { b, at, angle } = face
  const panels = panelFacade(face, length, height)
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5 - count / 2) * section
    panelEntry(face, u, i + 1, brigades ? 0xc4c7c5 : undefined)
    path(...at(u, 1.8), ...at(u, 7.7), 2.52, true)
    b(u, -3, height + 1.29, 4.1, 3.7, 2.58, 0x928879)
    b(u, -3, height + 2.6, 4.35, 3.97, 0.14, 0x595753)
    b(u, -1.13, height + 1.1, 1.12, 0.06, 1.86, 0x49484a)
    if (id === '49/2') {
      for (const s of [-1, 1]) {
        for (const offset of [0, 0.68]) b(u + s * 1.67, 0.71 + offset, 1.41, 0.039, 0.043, 2.6, 0x287649)
        for (const h of [0.64, 1.48, 2.24]) b(u + s * 1.67, 1.06, h, 0.04, 0.74, 0.042, 0x287649)
      }
    }
    for (const dx of [-section / 2, -3.85, -1.75, 1.75, 3.85])
      b(u + dx, 0.01, height / 2, 0.031, 0.023, height, seam)
    for (let j = -8; j <= 8; j++) {
      b(u + j, 0.014, height - 0.53, 0.39, 0.043, 0.105, steel)
      if (id === '49')
        for (const s of [-1, 1])
          face.line(u + j + s * 0.47, 0.044, height - 0.12, u + j, 0.044, height - 0.43, 0.082, 0xd4c9b8)
    }
    // Светлый герметик на стыках и участках ремонта вокруг окон.
    if (i === 0 || i === count - 1 || i === 2) {
      const side = i === 0 ? -1 : 1
      const start = id === '49' ? (i === 2 ? 4 : 6) : 3
      for (let j = start; j < start + 2; j++) {
        const z = 3.9 + j * pitch
        const x = u + side * 3.86
        const stripe = (a, h, c, k) =>
          face.line(x + side * a, 0.032, z + h, x + side * c, 0.032, z + k, 0.063, 0xd5ccbc)
        stripe(-2.16, 0, 2.1, 0)
        stripe(-0.49, 0, 0.32, 1.63)
        stripe(0.32, 1.63, -0.41, pitch)
        stripe(-0.25, 0.55, -1.7, 0)
        stripe(0.25, 1.48, -0.46, 0.88)
        stripe(0, 2.17, 1.94, pitch)
        stripe(0.5, 2.36, 2.06, 2.42)
        stripe(-0.49, 2.41, -1.89, 2.63)
      }
    }
    for (const s of [-1, 1]) {
      const corner = id === '49' && i === count - 1 && s === 1
      const bay = u + s * (section / 2 - 1.68)
      const plain = (id === '49/1' && i === 0 && s < 0) || (id === '49/2' && i === count - 1 && s > 0)
      if (id === '5') {
        const extra = u + s * 9.18
        panels.window(extra, 2.1, 2.14, 1.49, 3, i + 4)
        for (let row = 0; row < 8; row++) {
          const bottom = 3.9 + row * pitch
          balcony49(face, panels, extra, bottom, pitch, row, 12 + i * 8 + row + s, false)
          panels.window(u + s * 6.92, bottom + 1.62, 1.14, 1.48, 2, row + i)
        }
      }
      panels.window(bay, 2.1, 2.14, 1.49, 3, i + 3 + s)
      for (const dx of [2.67, 5.08]) panels.window(u + s * dx, 2.1, dx > 4 ? 1.37 : 1.28, 1.5, 2, i + 2 + s)
      for (let row = 0; row < 8; row++) {
        const bottom = 3.9 + row * pitch,
          key = 3 * i + row + 1 + s
        panels.window(u + s * 2.67, bottom + 1.62, 1.28, 1.49, 2, key)
        panels.window(u + s * 5.08, bottom + 1.62, 1.37, 1.49, 2, key + 3)
        if (s === 1) panels.window(u, bottom + 1.08, 2.65, 0.83, 3, key + 1)
        if (plain) panels.window(bay, bottom + 1.62, 2.14, 1.49, 3, key)
        else balcony49(face, panels, bay, bottom, pitch, row, key, corner)
        if (key % 7 === 2 || (corner && row === 1)) compressor(face, u + s * 5.21, bottom + 0.54, 0.01)
      }
    }
  }
  panels.finish()
  b(0, 0.18, 3.25, length - 0.54, 0.108, 0.108, 0xe3aa38)
  b(0, 0.116, 3.54, length, 0.05, 0.045, 0x444343)
  for (let dx = 1; dx < length; dx += 3.4) b(dx - length / 2, 0.085, 3.18, 0.067, 0.23, 0.098, 0x9c7228)
  for (const s of [-1, 1]) {
    cyl(...at(s * (length / 2 - 0.32), 0.18), 1.63, 0.056, 3.26, 0xe3aa38)
    const end = frame(...at((s * length) / 2, -(depth + 0.3) / 2), angle - (s * PI) / 2)
    const side = panelFacade(end, depth - 0.3, height)
    const passage = id === '49/2' && s === -1
    for (const dx of brigades ? [] : passage ? [1.15, 4.35] : [-1.88, 1.88]) {
      side.window(dx, 2.1, 1.26, 1.48, 2, 1)
      for (let row = 0; row < 8; row++) side.window(dx, 5.52 + row * pitch, 1.26, 1.49, 2, row)
    }
    side.finish()
    for (let i = 0; i <= 8; i++) end.b(0, 0.009, 3.9 + pitch * i, depth - 0.3, 0.026, 0.034, seam)
    compressor(end, 3.21, 6.97, 0.02)
    if (passage) end.sign(5.9, 0.06, 2.45, 1.65, 0.4, id, 'white', '#245482')
    else end.sign(4.4, 0.046, 3.61, brigades ? 3.37 : 2.36, 0.56, address, 'white', '#224479')
  }
  b(0, 0.035, 0.44, length, 0.05, 0.88, brigades ? 0x2479a9 : 0x78838f)
  for (let j = 0.6; j < length; j += 0.71) b(j - length / 2, 0.061, 0.44, 0.015, 0.012, 0.88, 0x56606c)
  face.sign(
    length / 2 - (brigades ? 2 : 1.52),
    0.047,
    3.61,
    brigades ? 3.37 : 2.36,
    0.56,
    address,
    'white',
    '#224479',
  )
}
