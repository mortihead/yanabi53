import { PI, box, cyl, frame, footprints, surface, pick, rand, canvas, plaque } from './world.js'

const brick = [0x9b573d, 0xc28361, 0x985e49, 0x824a36, 0xb36a47, 0xbb9880, 0x966d59]
const pale = [0xb39980, 0xc4b296, 0xaf9277, 0xb98164, 0x937560]

// Перевязка в полкирпича, обрезанные края остаются в пределах проёма.
export function masonry(
  { b },
  u,
  bottom,
  w,
  rows,
  faded = false,
  chipped = false,
  palette = faded ? pale : brick,
) {
  b(u, 0.018, bottom + rows * 0.05, w, 0.052, rows * 0.1, 0x543e34)
  for (let row = 0; row < rows; row++) {
    for (let i = row % 2 ? -0.135 : 0; i < w; i += 0.27) {
      const left = Math.max(i, 0),
        right = Math.min(i + 0.27, w)
      if (right - left < 0.02 || (chipped && row >= rows - 3 && i > 0.16 && i < 0.7)) continue
      b(
        u - w / 2 + (left + right) / 2,
        0.046,
        bottom + row * 0.1 + 0.05,
        right - left - 0.012,
        0.028,
        0.088,
        pick(palette),
      )
    }
  }
}

function parkingSign(x, y, a) {
  cyl(x, y, 1.42, 0.035, 2.84, 0x827a6a, true)
  const { b, sign, at } = frame(x, y, a)
  b(0, 0.039, 2.57, 0.61, 0.039, 0.65, 0xf5f2e7)
  sign(0, 0.066, 2.57, 0.56, 0.6, 'P', 'white', '#1045a2', 0.96)
  b(0, 0.039, 2.02, 0.58, 0.04, 0.32, 0xf5f2e7)
  const symbol = canvas(128, 128, (p) => {
    p.lineWidth = 10
    p.beginPath()
    p.arc(52, 78, 35, 0.12 * Math.PI, 1.35 * Math.PI)
    p.stroke()
    p.beginPath()
    p.arc(43, 15, 12, 0, 2 * PI)
    p.fill()
    p.beginPath()
    p.moveTo(44, 23)
    p.lineTo(51, 66)
    p.lineTo(83, 66)
    p.lineTo(99, 98)
    p.lineTo(115, 91)
    p.moveTo(49, 44)
    p.lineTo(77, 44)
    p.stroke()
  })
  plaque(...at(0, 0.067), 2.02, a, 0.29, 0.29, symbol)
}

function enclosure(bins) {
  const { b, line } = frame(71.93, 22.94, -PI / 2)
  bins(71.93, 22.94, -PI / 2)
  const yellow = 0xe6b625
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) b(s * 1.59, t * 0.86, 1.21, 0.06, 0.06, 2.42, yellow)
    b(0, s * 0.86, 2.4, 3.21, 0.065, 0.065, yellow)
    b(s * 1.59, 0, 2.4, 0.065, 1.76, 0.065, yellow)
    b(s * 1.59, 0, 0.92, 0.05, 1.72, 1.72, 0x136553, true)
    for (let k = -8; k <= 8; k++) b(s * 1.59, k * 0.1, 0.92, 0.078, 0.045, 1.71, 0x217965)
    line(s * 1.59, -0.84, 1.8, s * 1.59, 0.84, 2.4, 0.04, yellow)
  }
  b(0, -0.86, 0.92, 3.15, 0.064, 1.72, 0x185d50, true)
  for (let i = -3; i <= 3; i++) b(i * 0.41, -0.86, 2.1, 0.04, 0.04, 0.6, yellow)
}

export function annex(bins) {
  // Привязка по плану к четвёртому подъезду и проезду у 53/1.
  const x = 66,
    y = 19.6,
    w = 9.6,
    d = 10.4
  footprints.push([x - w / 2, y - d / 2, w, d, ''])
  box(x, y, 2.08, w, d, 4.16, 0xffffff, 0, true, surface('#b59b78', 0.26, 3.3))
  box(x, y, 4.19, w + 0.12, d + 0.12, 0.11, 0x47423b)
  const north = frame(x, y - d / 2, PI),
    east = frame(x + w / 2, y, -PI / 2),
    west = frame(x - w / 2, y, PI / 2)
  for (const [face, width, rows] of [
    [north, w, 2],
    [east, d, 8],
    [west, d, 8],
    [frame(x, y + d / 2), w, 2],
  ]) {
    const { b } = face
    b(0, 0.01, 0.58, width, 0.055, 1.16, 0x675c51)
    const count = Math.round(width / 0.49),
      step = width / count
    for (let i = 0; i < count; i++) {
      b(
        (i + 0.5) * step - width / 2,
        0.037,
        0.59,
        step - 0.015,
        0.041,
        1.12,
        pick([0x998971, 0xa59278, 0xb19e82, 0x93806c]),
      )
    }
    for (const s of [-1, 1]) {
      b((s * width) / 6, 0.004, 2.61, 0.022, 0.012, 2.92, 0x7f6a52)
      b(s * (width / 2 - 0.055), 0.007, 2.64, 0.11, 0.042, 2.96, 0x94735a)
    }
    b(0, -0.088, 4.09 + rows * 0.05, width, 0.21, 0.1 * rows, 0x664335)
    masonry(face, 0, 4.09, width, rows)
    b(0, -0.057, 4.12 + rows * 0.1, width + 0.14, 0.29, 0.06, 0x373435)
    if (face === north || face === east) {
      for (let i = 0; i < 10; i++) {
        const u = (face === east ? 1 : -1) * (0.35 + rand() * 3.84)
        b(u, 0.064, 0.91 + rand() * 0.16, 0.111, 0.017, 0.155, pick([0xe5d6b5, 0xf4cb53, 0xbac8d0, 0xd39883]))
      }
    }
  }
  masonry(north, -2.62, 1.82, 3.05, 9, true)
  masonry(east, 3.25, 2.03, 1.09, 16)
  masonry(east, 0.65, 2.03, 1.09, 16, true, true)
  for (const u of [-2.9, 0.45]) {
    west.b(u, 0.072, 1.48, 3.14, 0.043, 2.96, 0x413b35)
    for (const s of [-1, 1]) {
      west.b(u + s * 0.765, 0.109, 1.46, 1.5, 0.046, 2.78, 0x838584)
      west.b(u + s * 0.13, 0.154, 1.34, 0.04, 0.06, 0.23, 0x33302c)
      for (const z of [0.47, 2.42]) west.b(u + s * 0.76, 0.139, z, 1.48, 0.026, 0.046, 0x62615e)
    }
  }
  parkingSign(61.72, 14.18, PI)
  parkingSign(70.52, 14.18, PI + 0.26)
  enclosure(bins)
}
