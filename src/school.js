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
function wing(x, y, w, d, h, faces, { id = '', custom = {}, view } = {}) {
  const cx = x + w / 2,
    cy = y + d / 2
  footprints.push([x, y, w, d, id, view])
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
    if (custom[i]) {
      custom[i](f, l)
      shadow(u, v, l * 1.35, 4, a)
      return
    }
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
// Со стороны поля окна классов объединены в ленты по шесть створок.
// На крыле спортзала верхние проёмы выше нижних, часть фрамуг закрыта.
function windowBands(f, length, bays, floors, gym = false) {
  const { b } = f
  const w = length / bays
  if (gym) masonry(frame(...f.at(0, 0.11), f.angle), length / 2 - w, 4.32, 0.37, 25, true)
  for (let row = 0; row < floors; row++) {
    const z = gym && row ? 5.57 : 2.13 + row * 3.08
    const tall = gym && row === 1
    const h = tall ? 2.38 : 1.77
    for (let i = 0; i < bays; i++) {
      const u = (i + 0.5) * w - length / 2
      const width = w - (gym ? 0.38 : 0.54)
      b(u, 0.053, z, width + 0.13, 0.116, h + 0.14, 0x676863)
      const infill = tall && i > 0 && i < 4
      glazing(
        f,
        u,
        z - (infill ? 0.383 : 0),
        width,
        tall ? 8 : 6,
        white,
        (row * 3 + i * 2) % 7,
        0.138,
        infill ? h - 0.766 : h,
        tall && !infill,
      )
      if (infill) b(u, 0.143, z + h / 2 - 0.38, width, 0.16, 0.76, 0xf4f3e7)
      if (!gym && !row && i === bays - 1) {
        b(u, 0.268, 1.43, 2.13, 0.14, 2.85, 0x26689b)
        b(u, 0.356, 1.41, 0.039, 0.043, 2.82, steel)
        b(u, 0.46, 2.93, 2.42, 1.12, 0.109, steel)
      }
    }
    for (const s of [-1, 1]) b(0, 0.045, z + s * (h / 2 + 0.11), length, 0.037, 0.026, 0xb5b3a9)
  }
  for (let i = 1; i < bays * 4; i++) {
    const u = (i * w) / 4 - length / 2
    b(u, 0.046, gym ? 4.05 : 5.28, 0.018, 0.036, gym ? 8.1 : 10.56, 0xc0bdb4)
  }
}

function sportsWing(front) {
  const { b } = front
  b(0, 0.038, 4.05, 23, 0.081, 8.1, 0xe9e9df)
  for (let i = 1; i < 16; i++) b((i * 23) / 16 - 11.5, 0.087, 4.05, 0.021, 0.022, 8.1, 0xc2bfb7)
  for (let i = 1; i < 6; i++) b(0, 0.087, i * 1.35, 23, 0.022, 0.028, 0xc2bfb7)
  // Кирпичный тамбур с козырьком и бетонными ступенями.
  const door = frame(117.6, 149.56, PI)
  b(0.9, 0.71, 1.83, 4.2, 1.46, 3.66, 0x9a5842, true)
  masonry(door, 0, 0, 4.17, 36)
  b(0.9, 1.08, 3.73, 4.54, 2.37, 0.14, steel, false, 0.056)
  for (let j = 0; j < 20; j++) b(-1.25 + j * 0.225, 1.08, 3.82, 0.044, 2.37, 0.042, 0x939b9e, false, 0.056)
  door.b(0, 0.11, 1.87, 1.85, 0.13, 2.43, 0x573a30)
  door.b(0, 0.19, 1.86, 1.69, 0.06, 2.28, 0x854632)
  door.b(0, 0.24, 1.86, 0.035, 0.038, 2.27, steel)
  door.b(0.21, 0.279, 1.76, 0.05, 0.058, 0.29, steel)
  door.b(1.47, 0.15, 2.15, 0.62, 0.09, 0.43, 0x26508d)
  door.b(0, 0.45, 0.36, 2.8, 0.9, 0.72, 0x99978f)
  for (let j = 0; j < 5; j++) {
    const h = (5 - j) * 0.144
    door.b(0, 1.06 + j * 0.32, h / 2, 2.8, 0.32, h, 0xbab9b1)
  }
  for (const s of [-1, 1]) {
    for (const v of [0.18, 0.9, 2.5]) {
      const h = v < 1 ? 1.67 : 0.96
      door.b(s * 1.36, v, h / 2, 0.055, 0.055, h, steel, true)
    }
    for (const h of [1.19, 1.67]) {
      door.line(s * 1.36, 0.18, h, s * 1.36, 0.9, h, 0.045, steel)
      door.line(s * 1.36, 0.9, h, s * 1.36, 2.5, h - 0.71, 0.045, steel)
    }
  }
  for (const u of [5.82, 9.37])
    for (const z of [2.28, 5.47]) glazing(front, u, z, 2.96, 5, white, 3, 0.137, 1.78)
  shadow(117.6, 149.5, 6, 3)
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
  if (Math.abs(x - 117.6) < 1.36 && y >= 147.06 && y <= 149.56)
    return Math.min(5, 1 + Math.floor((y - 147.06) / 0.32)) * 0.144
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
export function school(path, rail, bench, lamp) {
  wing(117, 184, 19, 12, 10.96, [2], { id: 'Лицей № 68' })
  wing(93, 196, 26, 13, 10.56, [1, 3])
  wing(132, 177, 27, 13, 10.57, [3], { custom: { 1: (f, l) => windowBands(f, l, 5, 3) } })
  eastEnd()
  wing(117, 170, 6, 14, 4.55, [0, 2])
  wing(107, 151, 23, 19, 8.1, [0], {
    custom: { 1: sportsWing, 2: (f, l) => windowBands(f, l, 5, 2, true) },
    view: '#north68',
  })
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
  path(117.6, 136, 117.6, 147.2, 2.7, true)
  path(117.6, 145.5, 148, 145.5, 1.5, true)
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
  schoolSports()
  for (const [x, y, h] of [
    [156.4, 172, 13.4],
    [152.9, 173, 10.7],
    [142.4, 166, 14.4],
    [139.8, 161, 11.9],
    [128, 148, 10.5],
    [124, 147, 12.2],
    [112, 146, 11.1],
    [107, 149, 10.2],
  ])
    tree(x, y, h, true, true)
  lamp(149.4, 170, PI / 2)
  lamp(149.55, 139, PI / 2)
  bench(134, 164)
  for (const x of [133.5, 136.2, 145.6]) tree(x, 157, 2.1, false)
}
