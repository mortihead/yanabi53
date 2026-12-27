import { PI, box, frame, footprints, shadow } from './world.js'

// Контур от въезда напротив дома 51 до ворот с юга и обратно.
// У одноэтажной постройки участок границы образуют её стены.
export const fenceRuns = [
  [34.5, 32.4, 34.5, 28.64],
  [34.5, 28.64, 59.55, 28.64],
  [59.55, 28.64, 59.55, 14.55],
  [59.55, 14.55, 61.2, 14.55],
  [61.2, 24.8, 75.42, 24.8],
  [75.42, 24.8, 75.42, 80],
  [75.42, 80, 37.25, 80],
  [34.5, 80, 34.5, 37.4],
]
function garageRow(y, count, color) {
  const length = count * 3.1
  const { b } = frame(34.84, y, PI / 2)
  footprints.push([34.84, y, 3.54, length, ''])
  b(length / 2, -1.77, 1.18, length, 3.54, 2.36, color, true)
  b(length / 2, -1.77, 2.405, length + 0.22, 3.82, 0.129, 0xd8d5c7, false, 0.048)
  b(length / 2, 0.085, 2.302, length + 0.22, 0.107, 0.099, 0x776b5e)
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * 3.1
    b(u, 0.019, 1.17, 3.03, 0.04, 2.32, color)
    for (let j = -10; j <= 10; j++)
      b(u + j * 0.14, 0.046, 1.165, 0.026, 0.03, 2.291, j % 3 ? color : 0x705e50)
    b(u, -3.56, 1.103, 2.88, 0.074, 2.2, [0x777e7a, 0x804c39, 0x635951][i % 3])
    b(u, -3.616, 1.103, 0.037, 0.04, 2.2, 0x393631)
    shadow(35.12, y + u, 3.6, 4.21)
  }
  for (const v of [0, length]) b(v, -1.77, 1.17, 0.08, 3.57, 2.34, 0xd1cdc0)
}

export function officeFence(rail) {
  const green = 0x315e45
  for (const [x, y, u, v] of fenceRuns) {
    rail(x, y, u, v, 1.59, green)
    box(x, y, 0.835, 0.109, 0.109, 1.67, green)
  }
  // Две створки с ромбами. С краю оставлена открытая калитка.
  for (const start of [33.6, 35.5]) {
    rail(34.5, start, 34.5, start + 1.9, 1.59, green)
    const { b, line } = frame(34.5, start, PI / 2)
    for (const i of [0, 1.9]) {
      b(i, 0, 0.8, 0.083, 0.1, 1.6, green)
      for (const z of [0.22, 1.42]) line(i, 0.042, 0.82, 0.95, 0.042, z, 0.038, green)
    }
  }
  garageRow(28.98, 1, 0xaba9a0)
  garageRow(37.72, 8, 0x8e5039)
}
