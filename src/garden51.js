import { north51 } from './layout53.js'
import * as T from 'three'
import { PI, instance, cyl, box, beam, surface, rand, setSeed, pick, shadow, block, blob } from './world.js'

// Шина лежит в плоскости XY, её ось в исходной геометрии направлена по Z.
const rubber = new T.MeshLambertMaterial({ flatShading: true })
const tire = new T.TorusGeometry(0.242, 0.082, 8, 24)
const tread = new T.TorusGeometry(0.312, 0.015, 5, 28)

export function wheel(x, y, flat, paint = 0x383633, angle = PI / 2) {
  const z = flat ? 0.17 : 0.078
  const a = flat ? 0 : angle
  instance(tire, rubber, paint, x, y, z, 1, 1.19, 1, a, flat ? -PI / 2 : 0)
  if (flat) {
    cyl(x, y, 0.157, 0.181, 0.095, 0x523c2c)
    for (let i = 0; i < 6; i++)
      blob(
        x + rand() * 0.19 - 0.095,
        y + rand() * 0.19 - 0.095,
        0.244,
        0.065,
        0.09,
        rand() * 0.163 + 0.068,
        pick([0x838437, 0x668332, 0x9ea246]),
      )
  } else {
    for (const offset of [-0.04, 0.04])
      instance(tread, rubber, 0x282728, x - Math.sin(a) * offset, y + Math.cos(a) * offset, z, 1, 1, 1, a)
  }
  shadow(x, y, 0.92, 0.79, 0, 0.104)
}

function shrub(x, y) {
  for (let i = 0; i < 13; i++) {
    const a = rand() * 2 * PI,
      r = 0.21 + rand() * 0.51,
      h = 0.47 + rand() * 0.89
    const u = x + r * Math.cos(a),
      v = y + r * Math.sin(a)
    beam(x, y, 0.08, u, v, h, 0.015, 0x614836)
    for (let j = 0; j < 3; j++) {
      const endX = u + rand() * 0.42 - 0.21,
        endY = v + rand() * 0.43 - 0.22,
        z = h + rand() * 0.28
      beam((u + x) / 2, (y + v) / 2, h / 2, endX, endY, z, 0.008, 0x72563a)
      blob(endX, endY, z, 0.038, 0.046, 0.082, pick([0x899336, 0xa2ad41, 0x748732]))
    }
  }
}

export function garden51(plantTree) {
  setSeed(510443)
  const soil = surface('#735842', 0.19, 2.4)
  const curb = 0xb9ae9d
  // Разрывы между клумбами оставляют свободный подход к каждой двери.
  for (const [start, finish] of [
    [0.5, 6.76],
    [10.96, 24.34],
    [28.6, 42.03],
    [46.08, 59.55],
    [63.85, 70.1],
  ]) {
    const a = north51 + start,
      b = north51 + finish,
      first = start === 0.5,
      l = b - a,
      y = (a + b) / 2
    box(8.82, y, 0.04, 2.17, l, 0.108, 0xffffff, 0, false, soil)
    for (const end of [a, b]) box(8.79, end, 0.098, 2.32, 0.124, 0.19, curb)
    box(9.92, y, 0.116, 0.153, l, 0.205, curb)
    box(7.74, y, 0.083, 0.061, l, 0.106, 0x998e7e)
    for (let i = 1; i < l; i++) box(9.92, a + i, 0.213, 0.155, 0.018, 0.02, 0x786c61)
    const n = Math.floor(l / 0.668)
    for (let i = 0; i < n; i++) wheel(7.98, a + ((i + 0.5) * l) / n, false)
    block(7.98, y, 0.19, l)
    wheel(8.62, b - 0.7, true)
    wheel(9.35, b - 1.11, true, first ? 0x504d43 : 0xd9d4c7)
    if (l > 10) {
      wheel(8.63, a + 1.11, true, 0xd1cdc4)
      wheel(9.22, a + 0.65, true, 0xb8b4a9)
    }
    if (first) {
      wheel(9.18, a + 4.43, true)
      wheel(9.39, a + 0.68, false)
      for (const dy of [a + 1.43, a + 2.03]) box(9.46, dy, 0.147, 0.105, 0.555, 0.192, 0xd4cdc1)
    }
    const tx = first ? 8.56 : 9.04,
      ty = b - (first ? 2.39 : 2.03)
    plantTree(tx, ty, 9.45 + rand() * 1.58)
    if (l > 10) plantTree(8.95, a + 3.09, 7.44 + rand() * 2.9)
    shrub(8.64, a + (l > 10 ? 6.32 : 0.78))
    for (let i = 0; i < l * 13; i++) {
      const u = 8.19 + rand() * 1.58,
        v = a + 0.14 + rand() * (l - 0.28)
      beam(
        u,
        v,
        0.09,
        u + rand() * 0.044,
        v + 0.023,
        0.114 + rand() * 0.1,
        0.014,
        pick([0x6a7b35, 0x98a048, 0x9b7b43]),
      )
    }
  }
}
