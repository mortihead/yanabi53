import { drive49Y } from './layout53.js'
import { PI, cyl, blob, frame, shadow, setSeed, rand, surface } from './world.js'
import { tree, shrubs } from './trees.js'
import { substation } from './substations.js'
import { parkedCar } from './parking.js'

function containers() {
  const edge = 0x46534a
  const { b, at } = frame(29, drive49Y + 5.2, PI)
  b(0, 0, 0.043, 5.86, 2.24, 0.086, 0x948e83)
  b(0, -0.89, 0.84, 5.61, 0.09, 1.52, 0x7d817c, true)
  b(0, 0, 2.17, 5.87, 2.05, 0.08, 0x636661)
  for (let i = -21; i <= 21; i++) {
    b(i * 0.13, -0.822, 0.84, 0.042, 0.034, 1.52, 0x656961)
    b(i * 0.13, 0, 2.215, 0.049, 2.05, 0.044, 0x858980)
  }
  for (const s of [-1, 1]) {
    b(s * 2.75, 0, 0.84, 0.09, 1.8, 1.52, 0x797e78, true)
    for (let i = -6; i <= 6; i++) b(s * 2.816, i * 0.136, 0.84, 0.044, 0.059, 1.52, 0x9a9d93)
    for (const t of [-1, 1]) b(s * 2.77, t * 0.85, 1.13, 0.073, 0.073, 2.13, edge)
    b(0, s * 0.93, 2.085, 5.84, 0.069, 0.104, edge)
  }
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) * 1.063
    b(u, 0.13, 0.61, 0.985, 0.91, 0.849, [0x38483a, 0x334834, 0x414f42, 0x325136, 0x46603f][i], true)
    b(u, 0.13, 1.041, 1.034, 0.96, 0.073, edge)
    b(u, 0.13, 1.082, 0.917, 0.872, 0.021, 0x222620)
    b(u, 0.617, 0.78, 0.316, 0.065, 0.09, 0x242522)
    for (const s of [-1, 1]) {
      b(u + s * 0.435, 0.602, 0.649, 0.048, 0.045, 0.757, edge)
      for (const t of [-1, 1]) cyl(...at(u + s * 0.39, 0.13 + t * 0.353), 0.157, 0.068, 0.14, 0x292a28)
    }
    for (let j = 0; j < 4; j++) {
      const [x, y] = at(u + ((j % 2) - 0.5) * 0.4, 0.13 + (j < 2 ? -0.21 : 0.21))
      const z = 1.09 + rand() * 0.106,
        c = [0x292a29, 0x305071, 0x959995, 0x423e38][(i + j) % 4]
      blob(x, y, z, 0.48, 0.41, 0.327, c, true)
      blob(x + 0.028, y, z + 0.168, 0.098, 0.103, 0.119, c)
    }
    if (i % 2) b(u, 0.26, 1.24, 0.48, 0.33, 0.23, 0xa88763, false, 0.28)
    shadow(...at(u, 0.16), 1.69, 1.61)
  }
  shadow(29, drive49Y + 5.3, 8, 4.22)
}
function swings() {
  const { b, line, at } = frame(30.54, 141.52, 0.15)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) line(s * 1.48, t * 1.12, 0.03, s * 1.48, 0, 2.38, 0.093, 0x3784a4)
    line(s * 1.48, -0.64, 1.04, s * 1.48, 0.64, 1.04, 0.061, 0xf5c03a)
    cyl(...at(s * 1.48, 0), 1.2, 0.046, 2.4, 0x3784a4, true)
    for (const t of [-1, 1]) line(s * 0.68 + t * 0.26, 0, 2.37, s * 0.68 + t * 0.26, 0, 0.49, 0.023, 0x5b5754)
    b(s * 0.68, 0, 0.49, 0.56, 0.28, 0.085, 0xbc4839, true)
  }
  b(0, 0, 2.39, 3.21, 0.107, 0.116, 0xf5c03a)
  shadow(30.54, 141.52, 5.3, 3.2)
}
export function yard49(path, lamp, cable) {
  setSeed(49111)
  path(11, drive49Y + 2.12, 32.44, drive49Y + 2.12, 12.03, false, false, surface('#8c8275', 0.13, 5.2))
  path(16, drive49Y + 8.06, 16, drive49Y + 16.1, 7.9, true)
  substation(15, drive49Y + 11.85, false)
  containers()
  for (const p of [
    [24.71, drive49Y + 4.41, 0x748f9a, 'logan', -1.6],
    [17.12, drive49Y + 5.42, 0xf2f1e9, 'volga', -1.62],
    [12.49, drive49Y + 5.63, 0x264439, 'vaz2107', -1.55],
  ])
    parkedCar(...p)
  const sign = frame(18.63, drive49Y + 11.07, -PI / 2)
  cyl(18.63, drive49Y + 11.07, 1.36, 0.039, 2.72, 0x6a6b63, true)
  sign.b(0, 0, 2.37, 0.68, 0.058, 0.81, 0xd4d3c7)
  sign.b(0, 0.034, 2.37, 0.635, 0.019, 0.768, 0x194783)
  sign.sign(0, 0.053, 2.437, 0.42, 0.53, 'P', '#fff', undefined, 1)
  sign.sign(0.159, 0.053, 2.132, 0.23, 0.213, '♿', '#fff', undefined, 0.94)
  lamp(11.48, 129.5, -PI / 2)
  lamp(33.02, drive49Y + 5.7, PI / 2)
  cable(11.48, 129.5, 33.02, drive49Y + 5.7)
  swings()
  for (const p of [
    [33.5, 117, 7.4],
    [29.6, 125, 9],
    [31.1, 129, 8.5],
    [21.5, 131, 5.4],
    [27.6, 137, 8.6],
    [29, 167, 10],
    [19.6, 191.2, 9.8],
    [5.82, 122.4, 6.2],
  ])
    tree(...p, false, p[1] === 125)
  for (let i = 0; i < 165; i++) {
    const x = 11.6 + rand() * 20.5,
      y = (i % 2 ? drive49Y + 7.6 : drive49Y - 3.28) + 0.88 * (rand() - 0.5)
    blob(x, y, 0.056, 0.084 + rand() * 0.1, 0.074, 0.018, i % 3 ? 0x947443 : 0xaf9339)
  }
  for (const p of [
    [33.6, 114, 0.93],
    [33.7, 119, 1.34],
    [24.6, 123, 1],
    [22.6, 125, 1.16],
    [15, 129.4, 0.9],
    [13.2, 128.8, 1.24],
    [16, 134.5, 1.7],
    [27.58, 127, 1.38],
    [5.9, 121, 0.84],
    [5.84, 142, 0.97],
    [5.6, 146, 0.92],
    [5.9, 169, 1.1],
    [5.94, 177.1, 0.85],
  ])
    shrubs(...p)
}
