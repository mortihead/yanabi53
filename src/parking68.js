import { PI, box, rand, roads, setSeed, surface, shadow, blob, instance } from './world.js'
import { tree, shrubs } from './trees.js'
import { parkedCar } from './parking.js'
import { substation } from './substations.js'
import * as T from 'three'

function gravel() {
  const soil = surface('#a28a70', 0.192, 5.6)
  const outline = new T.Shape()
  outline.moveTo(80, -104.4)
  for (const [x, y] of [
    [109, 104.4],
    [108.4, 111.62],
    [101, 112.36],
    [94, 112.4],
    [92.3, 114.3],
    [90.8, 119.3],
    [88, 120.8],
    [81.3, 121.8],
    [80, 118.5],
  ]) {
    outline.lineTo(x, -y)
  }
  instance(new T.ShapeGeometry(outline), soil, 0xffffff, 0, 0, 0.036, 1, 1, 1, 0, -PI / 2, 0, false)
  roads.push([80, 108, 108, 108, 7.3, false], [80, 115, 91, 115, 10, false])
  // Изъезженная середина и выщербленные края грунтовки.
  for (const [x, y, w, d] of [
    [86, 106.3, 10, 3],
    [85, 114.1, 8, 2.2],
    [96, 105.5, 10, 1.6],
    [83.5, 110, 4, 6],
  ]) {
    shadow(x, y, w, d, 0, 0.044)
    for (let i = 0; i < 75; i++) {
      const s = 0.02 + rand() ** 3 * 0.17
      box(
        x + (rand() - 0.5) * w,
        y + (rand() - 0.5) * d,
        0.04,
        s,
        s * 0.58,
        0.011,
        i % 3 ? 0x756653 : 0xb6a28d,
        rand() * 3,
      )
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const a = i * 0.154
      shadow(81 + Math.sin(a) * (6 + s * 0.78), 111.5 - Math.cos(a) * (6 + s * 0.78), 1.83, 0.36, a, 0.049)
    }
  }
  for (let i = 0; i < 86; i++) {
    const x = 81 + rand() * 27
    const y = x < 90 ? 121.45 - (x - 81) * 0.24 : 111.7
    blob(x, y + rand() * 0.66, 0.018, rand() * 0.53, 0.29, 0.07, 0x837444)
  }
}
export function parking68(lamp) {
  setSeed(68053)
  gravel()
  substation(97, 115.5, true)
  for (const [x, y, color, model, angle] of [
    [106.5, 108.65, 0xa62c2a, 'granta', -1.6],
    [104.22, 108.7, 0x363a42, 'lanos', -1.58],
    [101.85, 108.59, 0xced1d2, 'volga', -1.52],
    [99.45, 108.86, 0x607d66, 'defender', 1.57],
    [97, 108.68, 0x596171, 'vaz2110', 1.62],
    [94.36, 108.73, 0x932126, 'vaz2107', -1.66],
    [90.57, 109.06, 0x4c4947, 'granta', 1.16],
    [88.68, 117.35, 0xe3e4de, 'vaz2110', 0.65],
    [83.37, 118.43, 0x253f6b, 'volga', 1.2],
    [82.45, 109.03, 0xeebc37, 'vaz2107', 1.29],
  ])
    parkedCar(x, y, color, model, angle)
  for (const p of [
    [91.31, 116.3, 5.35],
    [92.7, 118.81, 6.6],
    [95.7, 120, 7.3],
    [89.5, 121.7, 6],
    [85, 123.3, 6.2],
    [81.69, 121.33, 4.4],
    [109.46, 110.6, 6.1],
    [107, 114.9, 7.3],
    [102.8, 116.6, 6.4],
    [94, 97.3, 7.3],
    [85.8, 96.9, 5.7],
  ])
    tree(...p, false, p[0] === 92.7 || p[0] === 85)
  for (const p of [
    [91.63, 112.9, 1.1],
    [91.3, 114.6, 0.88],
    [92, 116.7, 1.09],
    [90.8, 118, 0.73],
    [81.5, 119, 1],
    [84, 122, 1.1],
    [88, 121.6, 0.88],
    [105, 112.38, 0.94],
    [108.6, 111.35, 1.22],
    [109.8, 108, 1.1],
    [92, 97.5, 1.3],
    [89.45, 97, 0.92],
  ])
    shrubs(...p)
  lamp(81.02, 116.8, -PI / 2)
  lamp(91.08, 119.5, PI)
}
