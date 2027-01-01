import { PI, box, cyl, frame, setSeed, surface } from './world.js'
import { parkedCar } from './parking.js'
import { wheel } from './garden51.js'
import { springTree49, shrubs } from './trees.js'

const red = 0xcd3d32,
  blue = 0x2184bc,
  yellow = 0xf5bd32,
  green = 0x319463
const colors = [green, red, blue, 0xa18ac5, yellow]

function railing(x, y, a, n) {
  const { b, line } = frame(x, y, a)
  for (let i = 0; i < n; i++) {
    const u = i * 2.15,
      c = colors[i % colors.length]
    b(u, 0, 0.32, 0.052, 0.052, 0.64, c)
    for (const z of [0.13, 0.59]) b(u + 1.075, 0, z, 2.15, 0.036, 0.036, c)
    line(u, 0, 0.13, u + 2.15, 0, 0.59, 0.032, c)
    line(u, 0, 0.59, u + 2.15, 0, 0.13, 0.032, c)
  }
  b(n * 2.15, 0, 0.32, 0.052, 0.052, 0.64, green)
}

function parking49(path) {
  // Между машинами оставлены выходы к тропинкам и место для фонарей.
  const fleet = ['niva', 'vaz2110', 'lanos', 'granta', 'vaz2107', 'volga', 'defender']
  const paints = [0x333f48, 0xb03d20, 0x3376ab, 0xe3e4df, 0x343632, 0x9ba9ae, 0x4c5a48]
  for (const [i, y] of [131, 136.65, 142, 148, 153.6, 159.4, 165, 171, 182.4, 188, 194.7, 200.8].entries()) {
    path(11.25, y, 14.01, y, 5.28)
    parkedCar(12.74, y, paints[i % 7], fleet[i % 7], i % 3 === 0 ? 1.54 : -1.59)
  }
  // У 49/2 поперечные места напротив входов, у стен машины стоят вдоль бордюра.
  path(29.35, 192.65, 34.8, 192.65, 23.1)
  box(29.35, 192.65, 0.083, 0.15, 23.1, 0.17, 0xa69f92)
  for (const y of [181.1, 204.2]) box(31.91, y, 0.083, 5.23, 0.15, 0.17, 0xaaa79a)
  for (const [a, b] of [
    [179, 185.6],
    [188.8, 203.2],
    [206.45, 209.6],
  ])
    box(40.44, (a + b) / 2, 0.072, 0.135, b - a, 0.16, 0xafa695)
  for (const [i, y] of [182.64, 185.37, 188.14, 190.88, 193.64, 196.36, 199.09, 202.21].entries())
    parkedCar(32.12, y, paints[(i + 3) % 7], fleet[(i + 2) % 7], i === 3 ? PI + 0.02 : 0.027 * ((i % 3) - 1))
  for (const [y, color, type] of [
    [182.17, 0x913329, 'vaz2107'],
    [192.35, 0x2574bb, 'lanos'],
    [198.12, 0x9a9c92, 'niva'],
  ]) {
    path(39.1, y, 40.46, y, 5.3)
    parkedCar(39.33, y, color, type, -PI / 2)
  }
  for (const [i, x] of [13, 21.78, 27.05, 32.13, 38.61].entries()) {
    path(x, 209.2, x, 212.65, 4.99)
    parkedCar(x, 211.1, paints[(i + 4) % 7], fleet[i], i % 2 === 0 ? 0.025 : PI)
  }
  const sign = frame(31.3, 203.98, PI)
  cyl(31.3, 203.98, 1.52, 0.039, 3.04, 0x93969a, true)
  sign.sign(0, 0.05, 2.7, 0.64, 0.73, 'P', 'white', '#1862ad')
  sign.sign(0, 0.05, 2.135, 0.64, 0.36, '♿', '#222', 'white')
}

function playground49({ bench, yardSlide }) {
  const sand = surface('#b89b74', 0.23, 3.5)
  box(28.55, 145.5, 0.008, 9.78, 14.9, 0.05, 0xffffff, 0, false, sand)
  railing(23.62, 138.1, PI / 2, 6)
  railing(23.62, 138.1, 0, 4)
  railing(33.34, 139.26, PI / 2, 4)
  railing(24.61, 152.91, 0, 4)
  // Низкая песочница у дальнего края площадки.
  for (const s of [-1, 1]) {
    box(25.47 + s, 140.12, 0.154, 0.16, 2.1, 0.22, green, 0, true)
    box(25.47, 140.12 + s, 0.154, 1.9, 0.16, 0.22, red, 0, true)
  }
  yardSlide(26.65, 148.69, PI / 2)
  bench(22.21, 146.48, -PI / 2)
  bench(31.27, 139.11)
  // Лазалка с цветными бортами, лестницей и рукоходом.
  const { b, at, line } = frame(30.53, 145.5, PI / 2)
  for (const s of [-1, 1]) {
    for (const u of [-0.61, 0.61, 2.89]) cyl(...at(u, s * 0.56), 1.04, 0.053, 2.08, yellow, true)
    b(0, s * 0.56, 1.53, 1.18, 0.065, 0.75, s > 0 ? blue : red)
    b(1.75, s * 0.56, 2, 2.38, 0.085, 0.097, yellow)
  }
  for (let j = 0; j < 6; j++) b(2.89, 0, 0.29 + j * 0.29, 0.046, 1.12, 0.05, blue)
  b(0, 0, 1.08, 1.3, 1.17, 0.09, yellow, true)
  b(-0.61, 0, 1.59, 0.07, 1.05, 0.8, red)
  for (let i = 0; i < 7; i++) b(0.73 + i * 0.33, 0, 1.98, 0.045, 1.12, 0.04, blue)
  for (let i = 0; i < 3; i++) {
    const u = 1.02 + i * 0.54
    line(u, 0, 1.98, u, 0, 1.55, 0.026, red)
    for (const s of [-1, 1]) line(u, 0, 1.55, u, s * 0.125, 1.34, 0.028, red)
    b(u, 0, 1.34, 0.036, 0.25, 0.036, blue)
  }
  // Качалка и разновысокие перекладины вдоль тропинки.
  const seesaw = frame(27.5, 141.85, PI / 2)
  seesaw.b(0, 0, 0.25, 0.36, 0.56, 0.47, red, true)
  seesaw.line(-1.63, 0, 0.15, 1.63, 0, 0.91, 0.118, 0xc7c8b7)
  for (const s of [-1, 1]) {
    seesaw.b(s * 1.49, 0, 0.59 + s * 0.349, 0.48, 0.41, 0.091, red)
    seesaw.b(s * 1.16, 0, 0.77 + s * 0.27, 0.055, 0.067, 0.5, yellow)
    seesaw.b(s * 1.16, 0, 1 + s * 0.27, 0.065, 0.44, 0.06, blue)
  }
  for (let i = 0; i <= 5; i++) {
    const h = 2.43 - 0.16 * i
    cyl(21.33, 155.6 + i * 1.82, h / 2, 0.037, h, colors[i % 5], true)
    if (i) box(21.33, 154.69 + i * 1.82, h, 0.061, 1.86, 0.062, 0xab83b0)
  }
}

export function court49(options) {
  const { path, lamp, cable } = options
  setSeed(4912)
  parking49(path)
  playground49(options)
  for (const y of [127, 146, 174.8, 198]) lamp(14.55, y, PI / 2)
  lamp(29, 190, -PI / 2)
  lamp(25, 204, 0)
  cable(29, 190, 25, 204)
  cable(25, 204, 4, 202)
  cable(29, 190, 43, 196)
  for (const y of [132, 141, 151, 157, 166, 173, 182, 193, 201, 209, 218]) springTree49(4.44, y, 6 + (y % 4))
  for (const y of [132, 138, 150, 159, 168, 181, 194, 201]) springTree49(15.79, y, 6 + (y % 5))
  for (const [x, y, h] of [
    [40.1, 202.7, 5],
    [40.02, 194.99, 3.8],
    [26.45, 185.87, 6],
    [24.46, 212.32, 5],
    [33.5, 163, 8],
    [30, 171, 7],
  ])
    springTree49(x, y, h)
  for (const y of [195.2, 201.65, 202.62]) shrubs(40.03, y, 0.63)
  for (const y of [195.43, 201.53, 202.27]) wheel(39.79, y, true)
}
