import * as T from 'three'
import {
  PI,
  box,
  block,
  frame,
  shadow,
  surface,
  asphalt,
  canvas,
  instance,
  beam,
  rand,
  setSeed,
} from './world.js'

const ground = new T.PlaneGeometry()
const white = 0xeee9dc,
  green = 0x345d4f

// Тот же контур используется на карте и как основа покрытия в сцене.
export function track(p, detail = false) {
  p.save()
  p.beginPath()
  p.roundRect(114, 110, 58, 25, 11)
  p.fillStyle = '#9f5143'
  p.fill()
  p.fillRect(96, 131.8, 65, 3.2)
  p.fillStyle = '#8d944d'
  p.beginPath()
  p.roundRect(117.2, 113.2, 51.6, 18.6, 7.8)
  p.fill()
  if (detail) {
    const wear = p.createRadialGradient(143, 121, 1, 143, 121, 8)
    wear.addColorStop(0, '#baa276')
    wear.addColorStop(1, '#baa27600')
    p.fillStyle = wear
    p.fillRect(134, 114, 18, 14)
    for (let i = 0; i < 3200; i++) {
      p.fillStyle = i % 2 ? '#654c2612' : '#efeacc14'
      p.beginPath()
      p.ellipse(122 + 42 * rand(), 114.6 + 12.7 * rand(), rand() * 1.24, rand() * 0.45, 0, 0, PI * 2)
      p.fill()
    }
    p.strokeStyle = '#efdbb9'
    p.lineWidth = 0.052
    for (let i = 0; i <= 4; i++) {
      const v = 0.1 + i * 0.754
      p.beginPath()
      p.roundRect(114 + v, 110 + v, 58 - 2 * v, 25 - 2 * v, 11 - v)
      p.stroke()
      p.beginPath()
      p.moveTo(96, 135 - v)
      p.lineTo(125, 135 - v)
      p.stroke()
    }
    for (const x of [97, 107, 117, 127, 137, 147, 157]) {
      p.beginPath()
      p.moveTo(x, 131.93)
      p.lineTo(x, 134.91)
      p.stroke()
    }
    p.strokeStyle = '#f8efd3a1'
    p.lineWidth = 0.09
    p.strokeRect(122, 114.6, 42, 12.8)
    p.beginPath()
    p.arc(143, 121, 2.4, 0, PI * 2)
    p.moveTo(143, 114.6)
    p.lineTo(143, 127.4)
    p.stroke()
  }
  p.restore()
}
const hoop = new T.TorusGeometry(0.23, 0.021, 6, 20)
const metal = new T.MeshLambertMaterial()
function basket(x, y, angle) {
  const { at, b, line } = frame(x, y, angle)
  const [cx, cy] = at(0, 1.29)
  b(0, 0, 1.75, 0.113, 0.113, 3.5, green, true)
  b(0, 1, 3.46, 1.83, 0.08, 1.06, white)
  for (const s of [-1, 1]) {
    line(0, 0, 2.6, 0.49 * s, 1, 3.5, 0.083, green)
    line(0, 0, 3.5, 0.49 * s, 1, 3.7, 0.083, green)
    b(s * 0.3, 1.05, 3.3, 0.039, 0.022, 0.46, 0xab4435)
    b(0, 1.05, 3.3 + s * 0.23, 0.623, 0.022, 0.037, 0xab4435)
  }
  instance(hoop, metal, 0xc44222, cx, cy, 3.05, 1, 1, 1, 0, PI / 2)
  for (let j = 0; j < 10; j++) {
    const a = (j * PI) / 5
    beam(
      cx + 0.225 * Math.cos(a),
      cy + 0.225 * Math.sin(a),
      3.05,
      cx + 0.13 * Math.cos(a + 0.46),
      cy + 0.13 * Math.sin(a + 0.46),
      2.71,
      0.011,
      white,
    )
  }
}
// Мелкая сварная сетка на общих секциях. Проходы по центру длинных сторон остаются открыты.
function courtFence() {
  const mesh = canvas(128, 128, (p) => {
    p.fillStyle = 'white'
    for (let i = 0; i < 128; i += 8) p.fillRect(i, 0, 1, 128)
    for (let i = 0; i < 128; i += 16) p.fillRect(0, i, 128, 1)
  })
  mesh.wrapS = mesh.wrapT = T.RepeatWrapping
  mesh.repeat.set(3, 2)
  const wire = new T.MeshLambertMaterial({
    map: mesh,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.83,
    depthWrite: false,
  })
  function stretch(x, y, a, length) {
    const height = 3.82,
      count = Math.round(length / 2.5),
      panel = length / count
    const { at, b } = frame(x, y, a)
    block(...at(length / 2, 0), length, 0.085, a)
    for (let i = 0; i <= count; i++) b(i * panel, 0, height / 2, 0.081, 0.081, height, green)
    for (const z of [0.19, 1.08, 2.1, 3.72]) b(length / 2, 0, z, length, 0.041, 0.045, green)
    for (let i = 0; i < count; i++)
      instance(
        ground,
        wire,
        green,
        ...at((i + 0.5) * panel, 0),
        height / 2,
        panel,
        1,
        height - 0.16,
        a,
        0,
        0,
        false,
      )
  }
  for (const x of [151, 172]) for (const y of [138, 154]) stretch(x, y, PI / 2, 14)
  for (const y of [138, 168]) stretch(151, y, 0, 21)
}

// Полоса выполнена из стоек и перекладин. Пустоты в стенке видны с обеих сторон.
export const obstacleStrip = [135, 128.65, 28, 2.78]
function obstacles() {
  const [left, top, width, depth] = obstacleStrip
  const cy = top + depth / 2
  const { b, line, at } = frame(151, cy, PI)
  const wood = 0xb48551,
    iron = 0x46525a,
    brown = 0x624a3e
  box(left + width / 2, cy, 0.025, width, depth, 0.052, 0xe5ccae, 0, false, surface('#b09976', 0.23, 3))
  function post(x, y, h) {
    b(x, y, h / 2, 0.087, 0.09, h, iron, true)
  }
  // Низкий трамплин.
  for (const s of [-1, 1]) line(-11, 0.53 * s, 0.42, -9.6, 0.53 * s, 0.055, 0.077, iron)
  for (let i = 0; i <= 9; i++) b(-11 + 0.149 * i, 0, 0.446 - i * 0.04, 0.159, 1.13, 0.061, wood)
  b(-11, 0, 0.211, 0.12, 1.15, 0.42, brown, true)
  // Два проёма разной высоты.
  const x = -2.76
  b(x, 0, 1.76, 1.76, 0.31, 0.32, brown, true)
  b(x - 0.8, 0, 0.8, 0.16, 0.31, 1.6, brown, true)
  b(x - 0.47, 0, 0.32, 0.5, 0.31, 0.64, brown, true)
  b(x - 0.11, 0, 0.8, 0.22, 0.31, 1.6, brown, true)
  b(x + 0.35, 0, 1.15, 0.7, 0.31, 0.9, brown, true)
  b(x + 0.79, 0, 0.8, 0.18, 0.31, 1.6, brown, true)
  b(x, 0, 1.94, 1.81, 0.35, 0.056, wood)
  // Лестница с разнесёнными по высоте ступенями и наклонным подъёмом.
  for (let i = 0; i < 4; i++) {
    const u = 2.1 + i * 1.14,
      h = 2.22 - i * 0.54
    for (const s of [-1, 1]) post(u, s * 0.56, h)
    b(u, 0, h, 0.47, 1.34, 0.116, wood)
  }
  for (const s of [-1, 1]) line(0.77, s * 0.42, 0.056, 2.1, s * 0.42, 2.22, 0.066, iron)
  for (let i = 1; i < 8; i++) b(0.77 + (1.33 * i) / 8, 0, 0.056 + (2.164 * i) / 8, 0.051, 0.87, 0.05, iron)
  // Подвесная лестница, брус и наклонный спуск.
  for (const u of [8.36, 10.06, 11.76]) for (const s of [-1, 1]) post(u, s * 0.53, 2.45)
  for (const s of [-1, 1]) b(10.06, s * 0.53, 2.44, 3.59, 0.094, 0.12, wood)
  for (let i = 0; i <= 10; i++) b(8.36 + i * 0.34, 0, 2.39, 0.049, 1.07, 0.05, iron)
  b(13.13, 0, 1.21, 0.16, 1.47, 2.42, brown, true)
  b(12.45, 0, 2.42, 1.67, 0.33, 0.111, wood)
  for (const s of [-1, 1]) line(13.17, 0.54 * s, 2.42, 15.57, 0.54 * s, 0.06, 0.092, iron)
  for (let i = 0; i <= 16; i++) b(13.17 + 0.15 * i, 0, 2.4 - 0.146 * i, 0.16, 1.07, 0.13, 0x2978a5)
  block(...at(14.37, 0), 2.45, 1.1)
  for (const u of [-10.4, x, 2.1, 3.24, 4.38, 5.52, 10, 13.13]) shadow(...at(u, 0), u === 10 ? 5 : 2, 2.7)
}

export function schoolSports() {
  setSeed(6803)
  const map = canvas(2048, 704, (p) => {
    p.setTransform(25.6, 0, 0, 25.6, -95 * 25.6, -109 * 25.6)
    track(p, true)
    p.resetTransform()
    for (let j = 0; j < 50000; j++) {
      p.fillStyle = j % 2 ? '#4025151c' : '#fff6e520'
      p.fillRect(rand() * 2048, rand() * 704, 2, 2)
    }
  })
  instance(
    ground,
    new T.MeshLambertMaterial({ map, alphaTest: 0.5 }),
    0xffffff,
    135,
    122.75,
    0.04,
    80,
    1,
    27.5,
    0,
    -PI / 2,
    0,
    false,
  )
  for (const s of [-1, 1]) {
    const x = 143 + s * 21
    for (const t of [-1, 1]) {
      box(x, 121 + t * 2, 1.15, 0.095, 0.095, 2.3, white, 0, true)
      beam(x, 121 + t * 2, 2.26, x + s, 121 + t * 2, 0.05, 0.05, white)
    }
    box(x, 121, 2.3, 0.095, 4.1, 0.095, white)
  }
  box(161.5, 153, 0.034, 21, 30, 0.069, 0xd2d4d7, 0, false, asphalt)
  const marking = canvas(768, 1152, (p) => {
    p.setTransform(40, 0, 0, 40, 384, 576)
    p.lineWidth = 0.074
    p.strokeStyle = '#dfd5ba'
    p.strokeRect(-8, -13.5, 16, 27)
    p.beginPath()
    p.arc(0, 0, 1.85, 0, 2 * PI)
    p.moveTo(-8, 0)
    p.lineTo(8, 0)
    p.stroke()
    for (const s of [-1, 1]) {
      p.strokeRect(-2.44, 13.5 * s, 4.88, -5.7 * s)
      p.beginPath()
      p.arc(0, 7.8 * s, 1.8, 0, 2 * PI)
      p.stroke()
      p.beginPath()
      p.arc(0, 12.4 * s, 6.6, s > 0 ? PI : 0, s > 0 ? 2 * PI : PI)
      p.stroke()
    }
  })
  instance(
    ground,
    new T.MeshLambertMaterial({ map: marking, alphaTest: 0.4 }),
    0xffffff,
    161.5,
    153,
    0.079,
    19.2,
    1,
    28.8,
    0,
    -PI / 2,
    0,
    false,
  )
  basket(161.5, 139, 0)
  basket(161.5, 167, PI)
  basket(151, 145, -PI / 2)
  basket(151, 161, -PI / 2)
  courtFence()
  obstacles()
  box(92.6, 155, 0.034, 6.8, 22, 0.069, 0xa45646)
  for (const y of [146, 151, 156, 161]) {
    for (const x of [91, 94]) {
      box(x, y, 1.21, 0.083, 0.083, 2.42, green, 0, true)
      box(x, y + 2, 1.21, 0.083, 0.083, 2.42, green, 0, true)
    }
    for (let i = 0; i <= 6; i++) box(92.5, y + i / 3, 2.42, 3.08, 0.054, 0.054, 0xe29d3d)
    for (const x of [91, 94]) box(x, y + 1, 2.42, 0.075, 2.06, 0.074, green)
  }
}
