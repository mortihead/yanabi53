import { north51, south51, length51 } from './layout53.js'
import * as T from 'three'
import { canvas, frame, instance, PI, shadow } from './world.js'
import { compressor, glazing } from './frontage.js'

// Повторяющийся рисунок литых плит. Светлый и тёмный скосы сохраняют узор издалека.
const slab = new T.PlaneGeometry()
const relief = new T.MeshLambertMaterial({
  map: canvas(512, 192, (p, w, h) => {
    p.fillStyle = '#eeeae2'
    p.fillRect(0, 0, w, h)
    for (let i = 0; i < 5; i++) {
      const x = 51 + i * 102
      for (const [dy, c] of [
        [4, '#aaa59e'],
        [-3, '#ffffff'],
        [0, '#d7d4ce'],
      ]) {
        p.strokeStyle = c
        p.lineWidth = 5
        p.beginPath()
        for (let j = 0; j <= 8; j++) {
          const a = (j * PI) / 4,
            r = j % 2 ? 34 : 49
          p.lineTo(x + r * Math.cos(a), 96 + dy + 1.53 * r * Math.sin(a))
        }
        p.closePath()
        p.stroke()
        p.fillStyle = c
        for (const y of [26, 96, 166]) {
          p.beginPath()
          const r = y === 96 ? 15 : 8
          p.moveTo(x, y + dy - r)
          p.lineTo(x + r, y + dy)
          p.lineTo(x, y + dy + r)
          p.lineTo(x - r, y + dy)
          p.fill()
        }
      }
    }
  }),
})
// Потёки под швами и подоконниками, с разной длиной и шириной следа.
const streaks = new T.MeshLambertMaterial({
  transparent: true,
  depthWrite: false,
  map: canvas(256, 128, (p, w, h) => {
    for (let i = 1; i < 73; i++) {
      const x = (i * 93) % w,
        length = 12 + ((i * i * 31) % 110)
      const g = p.createLinearGradient(0, 0, 0, length)
      g.addColorStop(0, 'rgba(76,53,31,.19)')
      g.addColorStop(1, 'rgba(106,79,51,0)')
      p.fillStyle = g
      p.fillRect(x, 0, (i % 9) + 1, h)
    }
  }),
})
// Строки идут со второго этажа вверх, столбцы от аптеки.
// p - пластик, g - металл, w - дерево, o - открытая лоджия.
const styles = [
  'ppwppgpppoppwppp',
  'gppwpoppgpppppwp',
  'ppppwppgppowpgpp',
  'pgpppgwppppgopwp',
  'ppgppwpopgppppwg',
  'gpwppppwpgppwppp',
  'ppppwpgppoppgppp',
  'pgppppwgpppowppg',
]
function loggia(face, u, z, row, col, width) {
  const { b, at } = face
  const style = styles[row][col],
    key = col * 7 + row * 13 + ((row * col * 37) % 17)
  const wood = style === 'w',
    open = style === 'o'
  const trim = wood ? 0x73513a : style === 'g' ? 0x99978c : 0xe1e1dc
  const tint = [0xd4cfc5, 0xe5e4e0, 0xcac9c4, 0xe0ded6, 0xc7c0b5][key % 5]
  b(u, 0.29, z + 0.055, width, 0.58, 0.11, 0x848078)
  b(u, 0.48, z + 0.58, width - 0.027, 0.13, 0.94, tint)
  instance(slab, relief, tint, ...at(u, 0.55), z + 0.58, width - 0.103, 1, 0.84, face.angle, 0, 0, false)
  b(u, 0.49, z + 1.061, width, 0.19, 0.055, 0x77746b)
  for (const s of [-1, 1]) b(u + s * (width / 2 - 0.021), 0.24, z + 1.44, 0.042, 0.48, 2.88, 0xb6b1a6)
  if (open) {
    b(u, 0.03, z + 1.65, width - 0.09, 0.06, 2.4, 0x46413a)
    glazing(face, u - 0.23, z + 1.86, 1.39, 2, 0xa59c8b, key, 0.084, 1.58)
    for (let i = 0; i < 8; i++) b(u + (i - 3.5) * 0.255, 0.5, z + 1.19, 0.023, 0.024, 0.23, 0x48433a)
    b(u, 0.5, z + 1.31, width, 0.05, 0.043, 0x514b40)
  } else {
    const n = wood ? 5 : style === 'g' ? 4 : 3
    glazing(face, u, z + 1.948, width - 0.08, n, trim, key, 0.39, 1.715, wood || key % 9 === 1)
    if (!wood && key % 4 === 0)
      b(
        u + ((key % n) - (n - 1) / 2) * ((width - 0.145) / n),
        0.444,
        z + 1.948,
        (width - 0.145) / n - 0.056,
        0.012,
        1.58,
        [0xcfcfc9, 0x9d8b7e, 0x939e83, 0xa67672][(key % 5) % 4],
      )
  }
  if (row === 7) b(u, 0.29, z + 2.89, width, 0.58, 0.09, 0x807d75)
  if ([5, 22, 47, 63, 82, 117, 118].includes(row * 16 + col)) compressor(face, u + 0.37, z + 0.61, 0.56)
  if (key % 3 !== 1)
    instance(
      slab,
      streaks,
      0xffffff,
      ...at(u, 0.56),
      z + 0.59,
      width - 0.05,
      1,
      0.91,
      face.angle,
      0,
      0,
      false,
    )
}
export function boulevard51(face, openings, centers, section, base, pitch) {
  const unit = section / 8
  centers.forEach((center, i) => {
    for (let row = 0; row < 8; row++) {
      const z = base + pitch * row
      for (let j = 0; j < 4; j++) {
        const x = center + (j - 1.5) * unit,
          key = i * 17 + row * 7 + j * 3
        const drip = 0.28 + (key % 7) * 0.078
        instance(
          slab,
          streaks,
          0xffffff,
          ...face.at(x, 0.006),
          z + 0.84 - drip / 2,
          1.26,
          1,
          drip,
          face.angle,
          0,
          0,
          false,
        )
        openings.push([x, z + 1.58, 1.23, 1.46])
        glazing(face, x, z + 1.58, 1.23, 2, key % 9 ? 0xdedbd2 : 0x867460, key, -0.229, 1.46, key % 11 === 2)
        loggia(face, center + [-3.5, -2.5, 2.5, 3.5][j] * unit, z, row, i * 4 + j, unit)
        if ((j === 0 || j === 3) && (key * 7 + row * j) % 11 < 5) {
          const u = x + (j === 0 ? -0.41 : 0.41)
          compressor(face, u, z + 0.48, 0)
          face.line(u, 0.05, z + 0.48, x, 0.05, z + 0.83, 0.032, 0x625e55)
        }
      }
    }
    for (const dx of [-2, 0, 2])
      face.b(center + unit * dx, 0.012, 15.46, 0.043, 0.027, 23.12, dx === 0 ? 0x908679 : 0xb1a491)
  })
}

const shops = [
  [8, '✚ АПТЕКА ПЛЮС', '#ffffff', 0x328565],
  [5, 'ЛЮКС', '#482e1f', 0xd6c9b1],
  [8, 'ЧЕСТНЫЙ КУПЕЦ', '#fff5dc', 0x963831],
  [7, 'ПРАВИЛЬНАЯ ОПТИКА', '#ffffff', 0x21679b],
  [9, 'WILDBERRIES', '#a32675', 0xe0ddda],
  [5, 'ПУЛЬС', '#ffffff', 0x476594],
  [7, 'ОПТИК-ЭКСПРЕСС', '#ffffff', 0x356696],
  [6, 'КОЛБАСЫ', '#a63227', 0xd7d3c6],
  [8, 'СТОМАТОЛОГИЯ', '#ffffff', 0x40464a],
  [7.5, 'СТРИЖКА SHOP', '#292720', 0xe1b63c],
]
export function stores51() {
  const face = frame(-10.5, north51, PI / 2)
  const { b, sign, line, at } = face
  b(length51 / 2, -0.75, 1.94, length51, 1.5, 3.88, 0x928f86, true)
  b(length51 / 2, 0.17, 3.86, length51, 0.51, 0.08, 0x77736a)
  let start = 0
  shops.forEach(([w, title, ink, color], i) => {
    const u = start + w / 2,
      side = i % 2 ? 1 : -1,
      door = u + side * (w / 2 - 1.12)
    const metal = i % 3 ? 0xc9cbc8 : 0x454947
    b(u, 0.104, 3.48, w - 0.035, 0.27, 0.68, color)
    sign(u, 0.25, 3.48, w - 0.38, 0.54, title, ink)
    b(u, 0.045, 1.56, w - 0.024, 0.09, 3.11, i % 2 ? 0xb7b4a9 : 0x8e9190)
    glazing(face, door, 1.957, 1.59, 2, metal, i, 0.14, 2.29)
    b(door - 0.12, 0.263, 1.82, 0.044, 0.08, 0.51, 0xd7d3c3)
    sign(door + 0.37, 0.234, 2.13, 0.53, 0.2, 'ВХОД', '#ffffff', '#364249')
    const glass = u - side * 0.97,
      n = Math.round(w - 2.4)
    glazing(face, glass, 2.04, w - 2.36, n, metal, i + 2, 0.139, 2.1, i !== 4)
    if (i === 4)
      for (let k = 0; k < n; k++)
        b(
          glass + ((k - (n - 1) / 2) * (w - 2.425)) / n,
          0.195,
          2.04,
          (w - 2.425) / n - 0.076,
          0.014,
          1.95,
          0xbfc6c3,
        )
    else if (i % 2 === 0)
      for (let k = 0; k < 3; k++) b(glass, 0.213, 1.31 + k * 0.41, w - 2.41, 0.054, 0.041, metal)
    else sign(glass, 0.23, 1.95, 1.34, 0.57, title.split(' ')[0], ink, '#435567')
    b(u, 0.5, 0.4, w - 0.03, 1, 0.8, 0x867f74)
    for (let k = 0; k < 5; k++) {
      const h = 0.8 - 0.15 * k
      b(u, 1.15 + k * 0.3, h / 2, w - 0.03, 0.3, h, 0x928d85)
      b(u, 1.297 + k * 0.3, h - 0.025, w - 0.03, 0.035, 0.041, 0xcac5bb)
    }
    for (const x of [start + 0.07, door - side * 1.14]) {
      for (const [v, h] of [
        [0.27, 0.8],
        [1, 0.8],
        [2.46, 0.2],
      ])
        b(x, v, h + 0.449, 0.047, 0.047, 0.9, 0x5c6061)
      for (const h of [0.46, 0.91]) {
        line(x, 0.27, 0.8 + h, x, 1, 0.8 + h, 0.044, metal)
        line(x, 1, 0.8 + h, x, 2.46, 0.2 + h, 0.044, metal)
      }
    }
    shadow(...at(u, 2.4), w, 1, PI / 2)
    start += w
  })
}
export function storeElevation51(x, y) {
  const v = -10.5 - x
  if (y < north51 || y > south51 || v < 0 || v >= 2.5) return 0
  return 0.8 - 0.15 * Math.max(0, Math.floor((v - 1) / 0.3))
}
