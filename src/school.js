import { masonry } from './annex.js'
import { schoolSports } from './sports.js'
import { PI, box, frame, canvas, plaque, footprints, shadow, wall, asphalt } from './world.js'
import { glazing } from './frontage.js'
import { spruce, tree } from './trees.js'
const cream = 0xded7c7,
  steel = 0x42474a,
  white = 0xe6e5dd
export const schoolFence = [
  [81, 188.7, 81, 128],
  [81, 128, 111, 118],
  [111, 118, 111, 107],
  [111, 107, 181, 107],
  [181, 107, 181, 188.7],
  [181, 191.3, 181, 223],
  [181, 223, 81, 223],
  [81, 223, 81, 191.3],
]
function wing(x, y, w, d, h, faces, id = '') {
  const cx = x + w / 2,
    cy = y + d / 2
  footprints.push([x, y, w, d, id])
  box(cx, cy, h / 2, w, d, h, cream, 0, true, wall)
  box(cx, cy, 0.33, w + 0.06, d + 0.06, 0.66, 0x6a6661)
  box(cx, cy, h + 0.056, w + 0.23, d + 0.23, 0.112, steel)
  const sides = [
    [x, cy, PI / 2, d],
    [cx, y, PI, w],
    [x + w, cy, -PI / 2, d],
    [cx, y + d, 0, w],
  ]
  sides.forEach(([u, v, a, l], i) => {
    const f = frame(u, v, a)
    const count = Math.floor(l / 4.14)
    for (let row = 0; row < Math.round(h / 3.25); row++) {
      const z = 2.24 + row * 3.23
      f.b(0, 0.01, z + 1.49, l, 0.025, 0.037, 0xb7afa2)
      if (!faces.includes(i)) continue
      for (let j = 0; j < count; j++) {
        const offset = ((j + 0.5) / count - 0.5) * l
        f.b(offset, 0.035, z, l / count - 0.48, 0.08, 1.9, 0x8e8477)
        glazing(f, offset, z, l / count - 0.57, 6, white, (j * 3 + row) % 6, 0.103, 1.74)
        if (row && j % 3 === 0) f.b(offset, 0.04, z - 1.37, l / count - 0.57, 0.09, 0.92, 0x8c4c3b)
      }
    }
    for (let j = 1; j < count; j++) f.b((j / count - 0.5) * l, 0.014, h / 2, 0.032, 0.034, h, 0xb0a899)
    shadow(u, v, l * 1.35, 4, a)
  })
}
function crest() {
  return canvas(768, 768, (p, w, h) => {
    p.fillStyle = '#09638a'
    p.fillRect(0, 0, w, h)
    p.strokeStyle = '#f6fbf3'
    p.lineWidth = 12
    p.strokeRect(17, 17, 734, 734)
    p.fillStyle = '#faf9ec'
    p.textAlign = 'center'
    p.font = 'bold 92px Arial'
    p.fillText('ЛИЦЕЙ № 68', 384, 139, 661)
    p.beginPath()
    p.moveTo(48, 325)
    p.quadraticCurveTo(295, 125, 724, 188)
    p.stroke()
    for (const s of [-1, 1]) {
      p.save()
      p.translate(384, 0)
      p.scale(s, 1)
      p.beginPath()
      p.moveTo(10, 311)
      p.quadraticCurveTo(100, 228, 207, 268)
      p.lineTo(282, 508)
      p.quadraticCurveTo(93, 458, 10, 530)
      p.fill()
      p.beginPath()
      p.moveTo(0, 554)
      p.quadraticCurveTo(108, 489, 299, 534)
      p.stroke()
      p.restore()
    }
    p.font = 'bold 55px Arial'
    p.fillText('Калининский район', 384, 636, 670)
    p.font = 'bold 50px Arial'
    p.fillText('г. Уфа', 384, 707)
  })
}
const steps = 7,
  rise = 0.15
export function schoolElevation(x, y) {
  if (x >= 159 && x <= 162.58 && Math.abs(y - 183.5) < 1.43)
    return Math.min(steps, Math.floor((162.58 - x) / 0.34) + 1) * rise
  if (x < 112.4 || x > 117 || Math.abs(y - 188) > 3.5) return 0
  return Math.min(steps, Math.floor((x - 112.4) / 0.34) + 1) * rise
}
function portal() {
  const f = frame(117, 188, PI / 2)
  const { b, line } = f
  b(0, 0, 6.11, 7.86, 0.39, 12.22, cream, true)
  b(0, 0.26, 8.29, 7.1, 0.23, 7.03, steel)
  plaque(116.605, 188, 8.29, PI / 2, 6.95, 6.92, crest())
  b(0, 0.24, 2.52, 7.2, 0.11, 3.04, 0x493935)
  glazing(f, 0, 2.57, 2.36, 4, 0xb7bbb4, 2, 0.34, 2.99, true)
  b(0, 0.45, 1.55, 2.32, 0.08, 0.91, 0x858782)
  b(0, 1.15, 4.27, 7.85, 2.8, 0.17, 0x85807a)
  for (let j = -5; j <= 5; j++) b(j * 0.731, 1.13, 4.12, 0.065, 2.68, 0.112, steel)
  b(0, 1.11, 0.525, 7.04, 2.22, 1.05, 0x99978f)
  for (let j = 0; j < steps; j++) {
    const h = (j + 1) * rise
    b(0, 4.43 - j * 0.34, h / 2, 7, 0.34, h, 0xbab9b1)
    b(0, 4.596 - j * 0.34, h - 0.019, 7, 0.021, 0.036, 0xe3e1d7)
  }
  for (const s of [-1, 1]) {
    b(3.62 * s, 1.12, 0.99, 0.3, 2.24, 1.98, cream, true)
    for (let j = 0; j < steps; j++) {
      const h = 1 + j * rise
      b(3.62 * s, 4.43 - j * 0.34, h / 2, 0.29, 0.34, h, cream, true)
    }
    line(3.62 * s, 2.21, 2.03, 3.62 * s, 4.6, 1.08, 0.089, steel)
    line(3.62 * s, 0.45, 2.03, 3.62 * s, 2.21, 2.03, 0.089, steel)
  }
}
function eastEnd() {
  const { b, line } = frame(159, 183.5, -PI / 2)
  const tile = [0xebe9de, 0xe5e2d7, 0xe8e5da, 0xe1dfd5]
  b(0, 0.063, 5.6, 13, 0.075, 9.94, 0x928e84)
  for (let row = 0; row < 8; row++) {
    for (let j = 0; j < 10; j++)
      b((j - 4.5) * 1.3, 0.16, 1.27 + row * 1.24, 1.283, 0.14, 1.219, tile[(j * 3 + row * 5) % 4])
  }
  const opening = frame(159.25, 183.5, -PI / 2)
  for (const z of [4.17, 7.89]) {
    b(0, 0.245, z + 1.2, 2.61, 0.026, 2.49, steel)
    masonry(opening, 0, z, 2.53, 8)
    masonry(opening, 0, z + 0.8, 2.53, 16, false, false, [0xcac2af, 0xbfb8a8, 0xb7b09c, 0xccc6b5])
    b(0, 0.31, z - 0.05, 2.72, 0.23, 0.095, white)
  }
  b(0, 0.27, 2.47, 2.62, 0.12, 2.91, 0x796451)
  b(0, 0.41, 3.98, 2.93, 0.48, 0.21, white)
  for (const s of [-1, 1]) {
    const u = s * 0.61
    b(u, 0.36, 2.46, 1.19, 0.1, 2.71, 0xc3a17f)
    for (const h of [1.19, 1.88, 3.46, 3.73]) b(u, 0.43, h, 1.17, 0.055, 0.068, 0xdec29e)
    for (const edge of [-0.54, 0.54]) b(u + edge, 0.43, 2.46, 0.06, 0.052, 2.66, 0xe0c29f)
    b(1.48 * s, 0.71, 0.64, 0.19, 1.42, 1.28, 0x89857e, true)
    for (const [v, h] of [
      [0.62, 1.99],
      [1.27, 1.99],
      [2.33, 1.53],
      [3.57, 0.96],
    ])
      b(s * 1.46, v, h / 2, 0.045, 0.045, h, steel, true)
    for (const h of [1.99, 1.49]) {
      line(s * 1.46, 0.62, h, s * 1.46, 1.27, h, 0.052, steel)
      line(s * 1.46, 1.27, h, s * 1.46, 3.57, h - 1.03, 0.052, steel)
    }
  }
  b(-0.61, 0.46, 2.54, 0.32, 0.017, 0.45, white)
  b(0, 0.6, 0.525, 2.86, 1.2, 1.05, 0x999386)
  for (let i = 0; i < steps; i++) {
    const h = (steps - i) * rise
    b(0, 1.37 + i * 0.34, h / 2, 2.86, 0.34, h, 0xa49a8d)
    b(0, 1.54 + i * 0.34, h - 0.029, 2.88, 0.038, 0.058, 0xd3cbbc)
  }
}
export function school(path, rail, bench) {
  wing(117, 184, 19, 12, 10.96, [2], 'Лицей № 68')
  wing(93, 196, 26, 13, 10.56, [1, 3])
  wing(132, 177, 27, 13, 10.57, [1, 3])
  eastEnd()
  wing(117, 170, 6, 14, 4.55, [0, 2])
  wing(107, 151, 23, 19, 8.1, [0, 1, 2])
  wing(119, 196, 19, 6, 4.55, [3])
  portal()
  const right = frame(117, 194, PI / 2)
  for (let row = 0; row < 3; row++) {
    glazing(right, 0, 2.24 + row * 3.23, 3.69, 6, white, row, 0.1, 1.73)
    if (row) right.b(0, 0.048, 1 + row * 3.23, 3.71, 0.12, 0.76, 0x874838)
  }
  const sideDoor = frame(93, 202.5, PI / 2)
  sideDoor.b(0, 0.08, 1.62, 2.3, 0.17, 3.24, 0x9a8b7b)
  sideDoor.b(0, 0.18, 1.68, 0.04, 0.05, 3, steel)
  path(88, 190, 88, 203, 2, true)
  path(88, 203, 93, 203, 2, true)
  box(99, 188, 0.011, 36, 16, 0.061, 0xffffff, 0, false, asphalt)
  path(159, 190, 181, 190, 3)
  path(174, 190, 174, 136, 2, true)
  path(174, 153, 172, 153, 1.8, true)
  path(148, 136, 148, 174, 1.9, true)
  path(148, 153, 151, 153, 1.8, true)
  path(148, 174, 115, 174, 1.8, true)
  path(119, 136, 119, 151, 2.7, true)
  path(88, 190, 88, 128, 2, true)
  path(88, 136, 174, 136, 2, true)
  path(88, 179, 117, 179, 2, true)
  for (const [x, y] of [
    [112, 181],
    [111, 176],
    [105, 174],
    [98, 173],
  ])
    spruce(x, y, 9 + (x % 3))
  for (let i = 0; i < 9; i++) tree(86 + 10.7 * i, 217, 7 + (i % 4), false)
  for (let i = 0; i < 6; i++) tree(84, 133 + i * 7, 8 + (i % 4), false)
  bench(96, 181)
  bench(101, 181)
  for (const run of schoolFence) rail(...run, 1.72, 0x343d3a)
  for (const x of [81, 181]) {
    const { b, line, sign } = frame(x, 190, PI / 2)
    for (const s of [-1, 1]) {
      b(1.3 * s, 0, 0.92, 0.13, 0.13, 1.84, steel)
      for (const t of [-1, 1])
        for (const v of [-1, 1]) line(3.3 * s, 0, 0.88 + t * 0.62, 3.3 * s + v * 1.92, 0, 0.88, 0.036, steel)
    }
    sign(2.16, 0.104, 1.32, 1.28, 0.39, 'ЛИЦЕЙ № 68', '#ffffff', '#234969')
  }
  schoolSports(rail)
}
