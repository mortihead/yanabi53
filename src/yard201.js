import * as T from 'three'
import { PI, block, box, cyl, frame, shadow, surface, instance, canvas, rand, pick, roads } from './world.js'
import { illuminate } from './night.js'
import { parkedCar } from './parking.js'
import { trees201 } from './trees.js'

function gravel() {
  // Следы шин изгибаются от въезда к машинам у ограды. Между ними остаётся крупная фракция.
  const rut = (x, y) => Math.abs(Math.abs(x - 220.85 - 0.045 * (y - 12) ** 2) - 0.76)
  const map = canvas(1024, 1024, (p, w, h) => {
    const image = p.createImageData(w, h)
    for (let j = 0; j < h; j++) {
      const y = 11.5 + (9 * j) / h
      for (let i = 0; i < w; i++) {
        const x = 216 + (10 * i) / w
        const patch = Math.sin(3 * x + y) + Math.sin(4 * y - x) + 0.6 * Math.cos(8 * x - 6 * y) + rand()
        const distance =
          Math.min(x - 216.3, 225.7 - x, 16.94 - y + 0.77 * Math.sin(2 * x) + 0.27 * Math.cos(4 * x - y)) +
          0.29 * patch
        const track = Math.max(0, 1 - rut(x, y) * 3.2)
        const dirt = Math.min(1, Math.max(0, 1.4 - distance))
        const tone = (rand() - 0.5) * 53 + patch * 7 - track * 38
        const k = 4 * (j * w + i)
        image.data[k] = 158 + tone - 43 * dirt
        image.data[k + 1] = 137 + tone - 35 * dirt
        image.data[k + 2] = 114 + tone - 53 * dirt
        image.data[k + 3] = distance + rand() * 0.45 > 0 ? 255 : 0
      }
    }
    p.putImageData(image, 0, 0)
    for (let i = 0; i < 68000; i++) {
      const u = rand() * w,
        v = rand() * h
      if (!image.data[(Math.floor(v) * w + Math.floor(u)) * 4 + 3]) continue
      const scale = rut(216 + (10 * u) / w, 11.5 + (9 * v) / h) < 0.23 ? 0.46 : 1
      const r = (0.69 + rand() ** 2 * 2.88) * scale
      p.fillStyle = '#594634'
      p.fillRect(u - r * 0.83, v, r * 1.78, r * 1.14)
      p.fillStyle = pick(['#b6aa9d', '#84796b', '#d5caba', '#8d8276', '#716759', '#c7b09c', '#ad9a81'])
      p.beginPath()
      p.moveTo(u - r, v)
      p.lineTo(u - r * rand(), v - r)
      p.lineTo(u + r, v - r * rand())
      p.lineTo(u + r * 0.66, v + r * 0.63)
      p.lineTo(u - r * 0.72, v + r * 0.89)
      p.fill()
    }
  })
  const material = new T.MeshLambertMaterial({ map, alphaTest: 0.47 })
  material.onBeforeCompile = illuminate
  instance(new T.PlaneGeometry(), material, 0xffffff, 221, 16, 0.035, 10, 1, 9, 0, -PI / 2, 0, false)
  roads.push([221, 11.5, 221, 17.8, 8.6, false])
  const stone = new T.IcosahedronGeometry(0.5, 0)
  const rock = new T.MeshLambertMaterial({ flatShading: true })
  rock.onBeforeCompile = illuminate
  for (let i = 0; i < 1400; i++) {
    const x = 216.5 + rand() * 8.9,
      y = 11.51 + rand() * 5.28
    if (rut(x, y) < 0.26) continue
    const s = 0.027 + rand() ** 2 * 0.076
    instance(
      stone,
      rock,
      pick([0x8b7b68, 0xbcae9c, 0x776b64, 0xd3c6b5]),
      x,
      y,
      0.034,
      s,
      s * 0.8,
      0.028,
      rand() * PI,
      0,
      0,
      false,
    )
  }
}

function pickets(x, y, angle, n) {
  const { b, at } = frame(x, y, angle)
  const colors = [0x239ca7, 0x9671be, 0xe9ba2c, 0x39a46e, 0xc84838]
  for (let j = 0; j < n; j++) {
    const c = colors[j % colors.length]
    for (const z of [0.16, 0.38]) b(j * 1.5 + 0.75, 0, z, 1.5, 0.05, 0.059, c)
    for (let i = 0; i < 10; i++) b(j * 1.5 + i * 0.15 + 0.075, 0.036, 0.265, 0.094, 0.049, 0.46, c)
    block(...at(j * 1.5 + 0.75, 0), 1.5, 0.07, angle)
  }
}

function playground(yardSlide, bench) {
  box(212.1, 16.3, 0.013, 8.1, 7.8, 0.046, 0xffffff, 0, false, surface('#b9a17c', 0.22, 3.8))
  pickets(208.25, 12.58, 0, 3)
  pickets(214.55, 12.58, 0, 1)
  pickets(216.05, 12.58, PI / 2, 5)
  pickets(208.25, 12.58, PI / 2, 3)
  pickets(208.25, 20.08, 0, 5)
  yardSlide(210.98, 18.19, 0)
  bench(209.96, 13.33)
  const x = 214,
    y = 14.85,
    red = 0xc52c26
  cyl(x, y, 0.19, 0.91, 0.095, red, true)
  cyl(x, y, 0.53, 0.065, 1.02, red)
  for (let i = 0; i < 4; i++) {
    const { b, line } = frame(x, y, (i * PI) / 2)
    b(0.68, 0, 0.51, 0.34, 0.49, 0.055, 0x395d8d)
    line(0.68, 0, 0.22, 0.68, 0, 0.5, 0.075, red)
    line(0, 0, 1, 0.43, 0, 0.87, 0.044, red)
    line(0.43, 0, 0.87, 0.43, 0, 0.21, 0.044, red)
  }
  shadow(x, y, 2.7, 2.7)
  for (let j = 0; j < 4; j++) {
    const h = 1.69 + j * 0.21
    cyl(217.1, 15.2 + j * 1.57, h / 2, 0.034, h, 0x379594, true)
    if (j) box(217.1, 14.415 + j * 1.57, h - 0.24, 0.055, 1.61, 0.045, 0x59a1ca)
  }
}

export function springYard({ path, lamp, cable, yardSlide, bench }) {
  gravel()
  playground(yardSlide, bench)
  for (const x of [218.92, 221.59, 224.21]) {
    for (const s of [-1, 1]) shadow(x + s * 0.74, 17.96, 0.72, 5.5, 0, 0.044)
  }
  trees201()
  lamp(208.24, 11.99, PI)
  lamp(225.75, 11.99, PI)
  cable(186, 11.99, 208.24, 11.99)
  cable(208.24, 11.99, 225.75, 11.99)
  cable(225.75, 11.99, 246.1, 14)
  path(226.2, 11.5, 226.2, 17.49, 1.47, true)
  for (let i = 0; i < 6; i++) box(225.45, 12 + i, 0.064, 0.16, 0.977, 0.16, 0xb3a38b)
  path(227, 14.1, 245.5, 14.1, 5.2)
  for (const [x, y, color, model, a] of [
    [218.92, 17.86, 0xb3c6cf, 'vaz2107', -1.22],
    [221.59, 18.33, 0xe6e5e0, 'granta', 1.67],
    [224.21, 17.53, 0x476886, 'vaz2110', -1.48],
    [228.31, 13.9, 0xf0f0ef, 'vaz2107', -1.53],
    [231, 14.02, 0x393e43, 'lanos', 1.55],
    [233.6, 14.2, 0xd6d7da, 'granta', -1.59],
    [236.52, 13.94, 0x8e3537, 'vaz2107', -1.54],
    [239.18, 14.04, 0xa9aba8, 'vaz2110', 1.6],
    [242.01, 14.18, 0x47638a, 'granta', -1.53],
    [244.44, 14.26, 0xe9e9df, 'defender', -1.56],
  ])
    parkedCar(x, y, color, model, a)
}
