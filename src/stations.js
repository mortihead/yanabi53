import { drive49Far } from './layout53.js'
import { stops } from './ring.js'
import { frame, lampLight, shadow } from './world.js'
const green = 0x246145,
  metal = 0x4c5153,
  trim = 0xb6b8ae

// Торцевые фермы и арочный навес из отдельных листов по фотографии ДОК.
function canopy(f, n, span, radius) {
  const { line, b, at } = f
  const length = n * span
  for (let i = 0; i <= n; i++) {
    const x = i * span - length / 2
    for (const side of [-1, 1]) {
      const v = side * (radius - 0.37)
      b(x, v, 1.33, 0.085, 0.085, 2.55, green, true)
      for (const a of [-1, 1]) {
        line(x, v, 0.12, x + a * 0.29, v, 1.29, 0.027, green)
        line(x + a * 0.29, v, 1.29, x, v, 2.54, 0.027, green)
      }
      b(x, v, 0.135, 0.22, 0.21, 0.16, metal)
      line(x, v, 2.5, x, 0, 3.54, 0.042, green)
    }
    b(x, 0, 2.52, 0.092, radius * 1.98, 0.09, green)
    if (i === 0 || i === n) {
      for (const side of [-1, 1]) {
        for (const v of [0.43, 0.86, 1.27]) {
          const h = 2.21 + Math.sqrt(radius ** 2 - v ** 2)
          b(x, side * v, (h + 2.52) / 2, 0.064, 0.053, h - 2.52, green)
        }
      }
    }
    if (i < n && i % 2 === 0) lampLight(...at(x + span / 2, 0), 2.6, f.angle, 1.54, 0.15, 0.065)
  }
  for (let j = -10; j <= 10; j++) {
    const a = j * 0.132,
      v = radius * Math.sin(a),
      z = 2.21 + radius * Math.cos(a)
    b(0, v, z, length + 0.32, radius * 0.14, 0.06, metal, false, a)
    for (let i = 0; i <= n; i++)
      b(i * span - length / 2, v, z, 0.045, radius * 0.14, 0.096, 0x64696a, false, a)
  }
}
function stall(f, x, title, closed) {
  const { b, sign } = f
  b(x, -0.62, 1.26, 4.24, 1.66, 2.38, 0xc3ac84, true)
  b(x, 0.24, 1.28, 3.96, 0.07, 1.77, closed ? 0xb7b9b4 : 0x34494d)
  b(x, 0.34, 2.29, 4.37, 0.38, 0.38, green)
  sign(x, 0.54, 2.28, 3.6, 0.31, title, '#fff5cd')
  if (closed) {
    for (let i = 0; i < 25; i++) b(x, 0.29, 0.48 + i * 0.066, 3.93, 0.03, 0.019, 0x858780)
  } else {
    for (let i = -2; i <= 2; i++) b(x + i * 0.93, 0.31, 1.28, 0.055, 0.09, 1.74, trim)
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 12; i++)
        b(
          x - 1.72 + i * 0.31,
          0.31,
          0.64 + j * 0.36,
          0.24,
          0.062,
          0.28,
          [0xba6538, 0x638497, 0xe3c892, 0x82853d][(i + j) % 4],
        )
      b(x, 0.34, 0.47 + j * 0.36, 3.92, 0.1, 0.047, trim)
    }
  }
  b(x, 0.36, 0.41, 4.25, 0.4, 0.09, metal)
}
export function stations(path, bench) {
  for (const stop of stops.slice(1)) {
    const dok = stop.hash === '#dok'
    const a = Math.PI / 2 - stop.angle
    const f = frame(...stop.at(dok ? 5.7 : 4.84, 0), a)
    const size = dok ? 14 : 8.6
    path(...stop.at(4.44, -size), ...stop.at(4.44, size), 5.72, true)
    shadow(...f.at(0, 0), size * 2, 5, a)
    canopy(f, dok ? 8 : 3, dok ? 3 : 2.55, dok ? 1.86 : 1.43)
    if (dok) {
      stall(f, -8.7, 'ПЕЧАТЬ', true)
      stall(f, 8.7, 'ПРОДУКТЫ', false)
      for (const x of [-4.5, 0, 4.5]) bench(...f.at(x, -0.65), a)
      for (const x of [-11.4, 11.4]) f.b(x, 1.25, 0.49, 0.48, 0.48, 0.83, green, true)
      f.b(0, -1.12, 1.55, 2.14, 0.12, 0.48, green)
      for (const side of [-1, 1]) f.b(side * 0.87, -1.12, 2.04, 0.047, 0.045, 1.03, green)
      path(-19.98, drive49Far, -19.98, 215, 1.65, true)
      for (const y of [149.8, 176.2]) path(-22, y, -19.98, y, 1.65, true)
    } else {
      f.b(0, -1.04, 1.48, 7.56, 0.075, 1.94, 0x80999c, true)
      for (const x of [-1.4, 1.4]) bench(...f.at(x, -0.66), a)
    }
    const v = dok ? 1.85 : 1.45
    f.b(0, v, 2.75, 4.76, 0.12, 0.58, trim)
    f.sign(0, v + 0.07, 2.75, 4.68, 0.51, '110   ' + stop.name.toUpperCase(), 'white', '#164832')
    f.sign(0, dok ? -1.045 : -0.975, 1.55, 1.95, 0.36, '№ 110    ДОК - АЭРОПОРТ', 'white', '#164832')
  }
}
