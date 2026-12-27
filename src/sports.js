import * as T from 'three'
import { PI, box, canvas, instance, beam, rand, setSeed } from './world.js'

const ground = new T.PlaneGeometry()
const white = 0xeee9dc,
  green = 0x345d4f

// Тот же контур используется на карте и как основа покрытия в сцене.
export function track(p, detail = false) {
  p.save()
  p.beginPath()
  p.roundRect(114, 110, 58, 22, 11)
  p.fillStyle = '#9f5143'
  p.fill()
  p.fillRect(96, 128.8, 65, 3.2)
  p.fillStyle = '#a89a69'
  p.beginPath()
  p.roundRect(117.2, 113.2, 51.6, 15.6, 7.8)
  p.fill()
  if (detail) {
    p.fillStyle = '#bea07a'
    p.fillRect(134, 114.3, 21, 13.4)
    for (let i = 0; i < 1600; i++) {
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
      p.roundRect(114 + v, 110 + v, 58 - 2 * v, 22 - 2 * v, 11 - v)
      p.stroke()
      p.beginPath()
      p.moveTo(96, 132 - v)
      p.lineTo(125, 132 - v)
      p.stroke()
    }
    for (const x of [97, 107, 117, 127, 137, 147, 157]) {
      p.beginPath()
      p.moveTo(x, 128.93)
      p.lineTo(x, 131.91)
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
function basket(y, side) {
  box(161.5, y, 1.75, 0.113, 0.113, 3.5, green, 0, true)
  beam(161.5, y, 2.6, 161.5, y + side, 3.5, 0.098, green)
  box(161.5, y + side, 3.46, 1.83, 0.08, 1.06, white)
  for (const s of [-1, 1]) {
    box(161.5 + s * 0.3, y + side * 1.05, 3.3, 0.039, 0.022, 0.46, 0xab4435)
    box(161.5, y + side * 1.05, 3.3 + s * 0.23, 0.623, 0.022, 0.037, 0xab4435)
  }
  instance(hoop, metal, 0xc44222, 161.5, y + side * 1.29, 3.05, 1, 1, 1, 0, PI / 2)
  for (let j = 0; j < 10; j++) {
    const a = (j * PI) / 5
    beam(
      161.5 + 0.225 * Math.cos(a),
      y + side * 1.29 + 0.225 * Math.sin(a),
      3.05,
      161.5 + 0.13 * Math.cos(a + 0.46),
      y + side * 1.29 + 0.13 * Math.sin(a + 0.46),
      2.71,
      0.011,
      white,
    )
  }
}
export function schoolSports(rail) {
  setSeed(6803)
  const map = canvas(2048, 640, (p) => {
    p.setTransform(25.6, 0, 0, 25.6, -95 * 25.6, -109 * 25.6)
    track(p, true)
    p.resetTransform()
    for (let j = 0; j < 50000; j++) {
      p.fillStyle = j % 2 ? '#4025151c' : '#fff6e520'
      p.fillRect(rand() * 2048, rand() * 640, 2, 2)
    }
  })
  instance(
    ground,
    new T.MeshLambertMaterial({ map, alphaTest: 0.5 }),
    0xffffff,
    135,
    121.5,
    0.04,
    80,
    1,
    25,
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
  box(161.5, 153, 0.034, 21, 30, 0.069, 0x61434b)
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
  basket(139, 1)
  basket(167, -1)
  for (const x of [151, 172]) {
    rail(x, 138, x, 152, 2.36, green)
    rail(x, 154, x, 168, 2.36, green)
  }
  for (const y of [138, 168]) rail(151, y, 172, y, 2.36, green)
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
