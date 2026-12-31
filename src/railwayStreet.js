import { PI, blob, box, pick, rand, setSeed, shadow } from './world.js'
import { parkedCar } from './parking.js'
import { tree } from './trees.js'
import { railwayCenterY, storefront } from './layout53.js'

const near = railwayCenterY + 4,
  far = railwayCenterY - 4
const pavement = storefront - 3
const border = 0xc4bcad
const paint = 0xe6e1d3
const beds = [
  [92, 110],
  [114, 128.8],
  [134, 152],
  [177, 196.6],
  [199.6, 235.1],
  [238.9, 259.2],
]

// Вдоль переулка бордюр прерывается у въездов и спусков с тротуара.
function curb(x, y, u, v) {
  const length = Math.hypot(u - x, v - y)
  box((x + u) / 2, (y + v) / 2, 0.063, length, 0.16, 0.15, border, Math.atan2(v - y, u - x))
}

function garden(left, right) {
  const bendWest = left === 92 || left === 177
  const bendEast = right === 152 || right === 259.2
  // Скруглённые съезды у парковок. Короткие срезы заасфальтированы до кромки бордюра.
  for (const s of [-1, 1]) {
    const x = s < 0 ? left : right
    const radius = (s < 0 ? bendWest : bendEast) ? 3.2 : 0
    curb(x, near + radius, x, pavement)
    if (!radius) continue
    for (let i = 0; i < 16; i++) {
      const dz = radius / 16
      const y = near + (i + 0.5) * dz
      const dx = radius - Math.sqrt(radius ** 2 - (near + radius - y) ** 2)
      box(x - (s * dx) / 2, y, 0.013, dx + 0.025, dz + 0.004, 0.05, 0x737275)
    }
    const corner = (t) => [x - s * radius * (1 - Math.sin(t)), near + radius * (1 - Math.cos(t))]
    for (let i = 0; i < 9; i++) curb(...corner((i * PI) / 18), ...corner(((i + 1) * PI) / 18))
  }
  curb(left + (bendWest ? 3.2 : 0), near, right - (bendEast ? 3.2 : 0), near)
  curb(left, pavement, right, pavement)
}

function zebra(path, x, width) {
  path(x, far, x, far - 7.9, width + 1, true)
  for (let i = -4; i <= 4; i++) box(x, railwayCenterY + i * 0.89, 0.057, width, 0.43, 0.018, paint)
}

export function railwayStreet(path) {
  path(-39.5, railwayCenterY, 300, railwayCenterY, 8)
  for (const y of [near, far]) {
    curb(-26.5, y, -22.65, y)
    curb(-19.35, y, -16.9, y)
    curb(-13.1, y, 66, y)
    curb(265, y, 293.5, y)
  }
  path(66, storefront - 1.5, 152, storefront - 1.5, 3, true)
  path(177, storefront - 1.5, 260, storefront - 1.5, 3, true)
  for (const [a, b] of [
    [110, 114],
    [128.8, 134],
    [196.6, 199.6],
    [235.1, 238.9],
  ]) {
    path((a + b) / 2, pavement, (a + b) / 2, near, b - a, true)
  }
  for (const [a, b] of beds) garden(a, b)
  // Сплошной асфальт между клумбами с двумя проездами под вставкой 20/2.
  path(152, (near - 5) / 2, 177, (near - 5) / 2, -5 - near)
  for (const x of [156, 173]) path(x, -5, x, 9, 3.85)
  path(66, near + 2.25, 92, near + 2.25, 4.52)
  path(259.2, near + 2.6, 265, near + 2.6, 5.22)
  for (const [left, right] of [
    [66, 129.2],
    [133.6, 181],
    [251, 265],
  ])
    curb(left, far, right, far)
  path(-22.6, far - 8, 292, far - 8, 2.85, true)
  path(181, far - 3.3, 251, far - 3.3, 6.6)
  zebra(path, 131.4, 3.6)
  zebra(path, 198.1, 2.94)
}

function hedge(a, b, y) {
  for (let x = a + 0.42; x < b - 0.3; x += 0.64) {
    const h = 0.68 + rand() * 0.16
    blob(x, y, 0.37, 1.36, 1.19, h, 0x395d30, true)
    blob(x, y, 0.61, 1.13, 0.97, h * 0.83, pick([0x598040, 0x6a8e41, 0x698943]), true)
  }
  shadow((a + b) / 2, y, b - a, 1.75)
}

function flowers(x, y, length) {
  box(x, y, 0.032, length, 0.83, 0.052, 0x745741)
  for (let i = 0; i < length * 6; i++) {
    const u = x - length / 2 + rand() * length,
      v = y + rand() * 0.62 - 0.31
    blob(u, v, 0.155, 0.33, 0.32, 0.28, 0x61853c)
    blob(u, v, 0.29, 0.145, 0.143, 0.122, pick([0xffc448, 0xf6eacc, 0xcc4a39]))
  }
}

export function railwayPlantings(lamp) {
  setSeed(532201)
  for (const [a, b] of beds) {
    if (a >= 177) hedge(a + 0.35, b - 0.35, pavement - 0.83)
    else flowers((a + b) / 2, pavement - 0.84, b - a - 2)
    for (let i = a + 2.4; i < b - 1.6; i += 3.8) {
      const y = near + 2 + rand()
      blob(i, y, 0.62, 2.35, 1.8, 1.43, pick([0x63833e, 0x466737, 0x567940]), true)
      shadow(i, y, 3.5, 2.8)
    }
  }
  for (const x of [98, 104, 107, 117, 121, 125, 137, 142, 147, 194, 207, 209, 221, 227, 232, 248, 255]) {
    tree(x, near + 1.93 + rand() * 0.69, 4.1 + rand() * 3.7, false)
  }
  for (const x of [95, 101, 119, 124, 141, 149, 162, 171, 178]) tree(x, far - 3.7, 4.5 + rand() * 3.1, false)
  for (const x of [109, 135, 192, 201, 234, 254]) lamp(x, near + 0.58, PI)
  // Два ряда у 20/2, между ними оставлен проезд к обеим аркам.
  for (const [i, x] of [163.5, 165.98, 168.46, 170.94].entries())
    parkedCar(
      x,
      near + 3.03,
      [0xf4eee5, 0x405e4e, 0xd5d9db, 0x8e333e][i],
      ['volga', 'vaz2107', 'vaz2110', 'granta'][i],
      PI / 2,
    )
  for (const [i, x] of [159.2, 161.45, 163.7, 165.95, 168.2, 170.45].entries())
    parkedCar(
      x,
      -14.37,
      [0xece9df, 0xb8bfc2, 0x2965a4, 0xe7e6df, 0x605e4b, 0x984838][i],
      ['granta', 'vaz2107', 'lanos', 'vaz2110', 'defender', 'volga'][i],
      -PI / 2,
    )
  for (const x of [160.26, 168.55])
    parkedCar(x, -10.51, x < 164 ? 0xb7b9ba : 0x393e44, x < 164 ? 'volga' : 'granta', 0)
  for (const [i, x] of [187, 209, 218, 227, 241, 247].entries())
    parkedCar(
      x,
      far - 3.32,
      pick([0x2a608e, 0x404552, 0xc3bdb3, 0xe2e1db]),
      ['granta', 'vaz2107', 'lanos', 'defender', 'volga', 'vaz2110'][i],
      PI / 2,
    )
}
