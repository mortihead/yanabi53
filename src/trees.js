import { yardTree } from './wind.js'
import { garden51 } from './garden51.js'
import { canvas, setSeed, PI, beam, blob, block, shadow, rand, pick, instance } from './world.js'
import * as T from 'three'
const blade = new T.BufferGeometry()
blade.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.15, 1, 0], 3))
blade.computeVertexNormals()
const leaf = new T.PlaneGeometry(),
  leafMat = new T.MeshLambertMaterial({ side: T.DoubleSide })
const shades = [
  [0x466737, 0x709342, 0x9fac46],
  [0x3e6132, 0x668438, 0x87a846],
  [0x637433, 0x96a340, 0xccb449],
  [0x3b6445, 0x558048, 0x8eab57],
]
function crown(x, y, z, r, p, detail) {
  blob(x, y, z, r * 1.83, r * 1.84, r * 1.79, p[0], true)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39,
      b = rand() * 1.5 - 0.53,
      t = r * 0.67
    const u = x + t * Math.sin(a) * Math.cos(b),
      v = y + t * Math.cos(a) * Math.cos(b),
      h = z + t * Math.sin(b)
    blob(u, v, h, r * 1.09, r, r * 0.99, b > 0.61 ? p[2] : p[1])
    if (detail)
      for (let j = 0; j < 21; j++) {
        const m = j * 2.4,
          n = rand() * 2.5 - 1.11,
          q = r * (0.43 + 0.23 * rand())
        instance(
          leaf,
          leafMat,
          p[n > 0.62 ? 2 : n < -0.3 ? 0 : 1],
          u + q * Math.cos(m) * Math.cos(n),
          v + q * Math.sin(m) * Math.cos(n),
          h + q * Math.sin(n),
          0.13 + rand() * 0.19,
          0.16 + rand() * 0.23,
          1,
          m,
          rand() * 3,
          rand() * 2,
          false,
        )
      }
  }
}
export const tree = yardTree(function (x, y, h, detail = true, autumnBirch = false) {
  const p = autumnBirch ? pick([shades[2], [0x6d753b, 0x9b9e46, 0xc3b448]]) : pick(shades),
    birch = autumnBirch || rand() < 0.49,
    c = birch ? 0xd4d0b9 : 0x564835,
    r = h * 0.019
  block(x, y, 2 * r, 2 * r)
  beam(x, y, 0, x + 0.23, y, h * 0.7, r * 1.61, c)
  if (birch)
    for (let i = 0; i < 12; i++) {
      const t = rand() * h * 0.53,
        u = x + (0.23 * t) / (h * 0.7)
      beam(u, y, t, u + 0.006, y, t + 0.03 + rand() * 0.103, r * 1.65, 0x49453b)
    }
  for (let j = 0; j < 6; j++) {
    const a = j * 2.39 + rand(),
      s = h * ((autumnBirch ? 0.074 : 0.12) + rand() * 0.085),
      u = x + Math.sin(a) * s,
      v = y + Math.cos(a) * s,
      z = h * (0.52 + j * 0.071)
    beam(x + 0.13, y, h * (0.235 + j * 0.064), u, v, z, r * 0.55, c)
    crown(u, v, z, h * ((autumnBirch ? 0.105 : 0.141) + rand() * 0.054), p, detail)
  }
  shadow(x, y, h * 0.92, h * 0.79)
})
export function trees() {
  setSeed(530951)
  for (const [x, y, h] of [
    [-18.4, 41, 9],
    [-18, 46, 11],
    [74.9, 31, 11],
    [16.2, 27.8, 7.8],
    [68, 26, 7],
    [86, 18, 8],
    [9, -26.1, 10],
    [17, -26.1, 10],
    [32, -26.1, 8],
    [58.5, -26.1, 10.2],
  ])
    tree(x, y, h)
  for (let j = 0; j < 12; j++) {
    tree(20 + rand() * 9, 38 + j * 5.2, 6 + rand() * 5, false)
    tree(88 + j * 5.38, 24, 7 + rand() * 5, false)
    tree(87 + j * 5.46, 89, 6 + rand() * 5, false)
    tree(j < 10 ? -80 : -46, -40 + j * 11, 8 + rand() * 6, false)
    tree(j === 0 ? -69 : -40 + 15 * j, -48, 8 + rand() * 7, false)
  }
  for (let j = 0; j < 72; j++) {
    const x = pick([-18.26, -18.68, 20, 28, 69, 87, 92]),
      y = x < 0 ? pick([42, 52, 71]) + rand() * 3 : 36 + rand() * 57
    crown(
      x,
      (x > 80 && Math.abs(y - 45) < 2) || (x === 28 && y < 38) ? y + 5 : y,
      0.51,
      0.51 + rand() * 0.34,
      pick(shades),
      j < 26,
    )
  }
  for (let i = 0; i < 1700; i++) {
    const x = pick([-18.4, -17.8, -22.95, 19, 30, 69]),
      y = -16 + rand() * 107
    if (y < 37 || x === -22.95) continue
    for (let j = 0; j < 6; j++)
      instance(
        blade,
        leafMat,
        pick([0x728337, 0xb7af51, 0x7d9132]),
        x + rand() * 0.42,
        y,
        0.003,
        0.026,
        0.09 + rand() * 0.12,
        1,
        rand() * 6,
        rand() * 0.6,
        rand() - 0.5,
        false,
      )
  }
  for (const [x, y, h] of [
    [30.5, 45, 5.3],
    [32, 55, 6.8],
    [31, 62, 7],
    [31.7, 72, 8],
    [71.6, 47, 7],
    [71.8, 53, 8],
    [68.2, 60, 8],
    [70, 72, 10],
    [69, 83, 9],
    [40, 82, 8],
    [52, 82, 9],
    [59, 86, 8],
    [81, 56, 8],
    [81, 65, 10],
    [81, 76, 8],
    [81, 82, 8],
  ])
    tree(x, y, h, false)
  for (let i = 0; i < 6; i++) tree(46.4 + i * 3.86, 31.32, 2.7 + rand(), false)
  yardTrees()
}

// Прозрачные веточки ранней весной оставляют видимыми лоджии за деревом.
function twigs(leaves = true, summer = false) {
  const map = canvas(256, 256, (p) => {
    function twig(x, y, angle, l, n) {
      const dx = l * Math.sin(angle),
        dy = -l * Math.cos(angle)
      p.beginPath()
      p.moveTo(x, y)
      p.lineTo(x + dx, y + dy)
      p.lineWidth = n * 0.37 + 0.85
      p.strokeStyle = '#4b3b31'
      p.stroke()
      for (let j = 0; j < 3; j++) {
        const d = 0.54 + 0.21 * j
        const a = angle + (j === 0 ? -1 : j === 1 ? 1 : 0) * (0.28 + rand() * 0.65) + rand() * 0.3 - 0.15
        const u = x + d * dx,
          v = y + d * dy
        if (n) twig(u, v, a, l * (0.52 + rand() * 0.19), n - 1)
        else if (leaves && (summer || rand() < 0.52)) {
          p.fillStyle = summer
            ? pick(['#51742d', '#88a941', '#a8bb4c', '#668d32', '#41672d'])
            : pick(['#a9954a', '#a7ac52', '#9d983e', '#776832', '#7b8038', '#8e6e38'])
          p.beginPath()
          p.ellipse(u, v, summer ? 6.3 : 2.4, (summer ? 9.5 : 4) + rand() * 2.9, a, 0, PI * 2)
          p.fill()
        }
      }
    }
    twig(128, 254, 0, 92, 4)
  })
  return new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: 0.39 })
}

const branch = new T.CylinderGeometry(0.31, 0.5, 1, 7)
const bark = new T.MeshLambertMaterial({ flatShading: true })
function limb(x, y, z, u, v, t, r, c) {
  const horizontal = Math.hypot(u - x, v - y)
  instance(
    branch,
    bark,
    c,
    (x + u) / 2,
    (y + v) / 2,
    (z + t) / 2,
    r,
    r,
    Math.hypot(horizontal, t - z),
    Math.atan2(v - y, u - x),
    0,
    -Math.atan2(horizontal, t - z),
    r > 0.048,
  )
}

const springTree = yardTree(function (x, y, h, birch, tips, whitewash = false, minY = -Infinity) {
  const c = birch ? 0xd4cab4 : 0x624b3c
  const diameter = h * (birch ? 0.021 : 0.033)
  block(x, y, diameter, diameter)
  shadow(x, y, 2.4, 2.1, 0, 0.042)
  let u = x,
    v = y,
    z = 0
  for (let j = 0; j < 6; j++) {
    const endX = Math.max(whitewash ? 8.53 : -Infinity, u + (rand() - 0.49) * h * 0.07)
    const endY = v + (rand() - 0.5) * h * 0.033
    const top = h * (0.24 + j * 0.136)
    const w = diameter * (1 - j * 0.158)
    if (whitewash && j === 0) {
      const t = 0.94 / top
      const x1 = u + (endX - u) * t,
        y1 = v + (endY - v) * t
      limb(u, v, 0, x1, y1, 0.94, w * 1.16, 0xd6cdb9)
      limb(x1, y1, 0.94, endX, endY, top, w * 0.89, c)
      shadow(x, y, 1.95, 1.43, 0, 0.107)
    } else limb(u, v, z, endX, endY, top, w, c)
    if (birch)
      for (let k = 0; k < 6; k++) {
        const d = (k + rand()) / 6
        const px = u + (endX - u) * d,
          py = v + (endY - v) * d,
          pz = z + (top - z) * d
        limb(px, py, pz, px + 0.012, py, pz + 0.03 + rand() * 0.076, w * (1.07 - 0.38 * d), 0x554c42)
      }
    u = endX
    v = endY
    z = top
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + j * 1.63 + rand() * 0.69
      const len = h * (0.16 + rand() * 0.118) * (1 - j * 0.108)
      const dx = Math.max(whitewash ? 8.45 - u : -Infinity, Math.cos(a) * len),
        dy = Math.max(minY - v, Math.sin(a) * len * 0.77)
      const mx = u + dx * 0.53,
        my = v + dy * 0.53,
        mz = z + len * (rand() * 0.59 + 0.27)
      const tx = mx + dx * 0.47,
        ty = my + dy * 0.47,
        tz = mz + len * (rand() * 0.61 + 0.1)
      const shade = birch && j < 3 ? 0xb7af9f : 0x534031
      limb(u, v, z, mx, my, mz, w * 0.48, shade)
      limb(mx, my, mz, tx, ty, tz, w * 0.26, 0x514137)
      for (let k = 0; k < 4; k++) {
        const d = k / 3
        const px = mx + (tx - mx) * d,
          py = my + (ty - my) * d,
          pz = mz + (tz - mz) * d
        const ang = a + (k % 2 ? 1 : -1) * (0.51 + rand() * 0.78)
        const size = h * (0.103 + rand() * 0.093)
        const ex = Math.max(whitewash ? 8.85 : -Infinity, px + Math.cos(ang) * size * 0.48),
          ey = Math.max(minY + size * 0.68, py + Math.sin(ang) * size * 0.48)
        const ez = pz + size * (0.15 + rand() * 0.36)
        limb(px, py, pz, ex, ey, ez, 0.019 + 0.009 * rand(), 0x524031)
        for (let l = 0; l < 2; l++) {
          const rot = ang + (l * PI) / 2
          const tilt = rand() * 0.83 - 0.39
          instance(
            leaf,
            tips,
            0xffffff,
            ex + 0.5 * size * Math.sin(tilt) * Math.cos(rot),
            ey + 0.5 * size * Math.sin(tilt) * Math.sin(rot),
            ez + 0.5 * size * Math.cos(tilt),
            size,
            1,
            size,
            rot,
            0,
            -tilt,
            true,
          )
        }
      }
    }
  }
})

export const spruce = yardTree(function (x, y, h) {
  block(x, y, 0.23, 0.23)
  limb(x, y, 0, x, y, h, 0.22, 0x625143)
  for (let i = 0; i < 11; i++) {
    const r = (1 - i * 0.083) * h * 0.143
    const z = h * (0.185 + i * 0.076)
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4 + i * 1.21
      blob(
        x + Math.cos(a) * r * 0.53,
        y + Math.sin(a) * r * 0.53,
        z + rand() * 0.37,
        r * 1.15,
        r * 0.91,
        h * 0.14,
        pick([0x294a34, 0x3e6138, 0x2d5535, 0x395434]),
      )
    }
  }
  shadow(x, y, h * 0.36, h * 0.34)
})

function yardTrees() {
  setSeed(535103)
  const tips = twigs()
  for (const [x, y, h, birch] of [
    [23.75, 4.14, 8.94, false],
    [27.87, 3.98, 5.73, false],
    [33.24, 4.14, 13.07, true],
    [37.49, 4.27, 9.3, true],
    [47.25, 4.1, 11.44, false],
    [53.66, 3.84, 8.26, true],
    [28.78, 26.47, 11.12, false],
    [38.28, 27.04, 9.91, true],
    [46.58, 28.27, 10.6, false],
    [60.24, 25.63, 11.43, true],
    [63.45, 30.59, 13.58, true],
    [74.48, 25.89, 10.03, false],
    [22.57, 25.43, 8.62, true],
    [19.42, 16.89, 9.67, false],
  ])
    springTree(x, y, h, birch, tips)
  spruce(31.99, 3.86, 4.96)
  spruce(57.9, 30.77, 10.84)
  spruce(42.08, 33.15, 8.9)
  for (const [x1, x2] of [
    [21.85, 29.03],
    [31.81, 38.17],
    [44.25, 55.05],
  ]) {
    for (let i = 0; i < 125; i++) {
      const x = x1 + rand() * (x2 - x1),
        y = 3.12 + rand() * 1.55
      for (let j = 0; j < 5; j++)
        instance(
          blade,
          leafMat,
          pick([0x839043, 0xba9e67, 0x768634]),
          x + rand() * 0.135,
          y,
          0.005,
          0.033,
          1,
          0.062 + rand() * 0.13,
          rand() * 6,
          rand() * 0.6,
          rand() - 0.5,
          false,
        )
    }
  }
  for (const [x, y, h] of [
    [32.6, 30, 9.3],
    [33.5, 31.9, 10],
    [32.7, 38.2, 9],
    [33, 41.4, 10.6],
    [32.9, 45.8, 9.4],
    [32.4, 51, 10.6],
    [33, 56.5, 9.5],
    [32.5, 60.9, 8.9],
    [27.5, 40.4, 8.8],
  ])
    springTree(x, y, h, false, tips)
  garden51((x, y, h) => springTree(x, y, h, false, tips, true))
}

export function shrubs(x, y, r) {
  shadow(x, y, 3.3 * r, 2.7 * r)
  for (let i = 0; i < 9; i++) {
    const u = x + Math.sin(2.4 * i) * r * 0.58,
      v = y + Math.cos(2.4 * i) * r * 0.47
    const h = (0.38 + rand() * 0.49) * r
    beam(x, y, 0.04, u, v, h, 0.034, 0x594a35)
    blob(u, v, h, r * 0.88, r * 0.81, r * 0.83, [0x617331, 0x4b6233, 0x738a39, 0x9c9b3d][i % 4], true)
  }
}

let springTips
export function springTree49(x, y, h) {
  springTips ??= twigs()
  springTree(x, y, h, false, springTips, x > 9)
}

let summerTips
export function leafyTree(x, y, h) {
  summerTips ??= twigs(true, true)
  springTree(x, y, h, false, summerTips)
}

export function trees201() {
  const bare = twigs(false),
    sparse = twigs()
  for (const [x, y, h, birch] of [
    [181, 3.8, 9, true],
    [196, 3.9, 11, true],
    [204, 3.9, 7],
    [212, 3.8, 12, true],
    [225, 3.8, 9, true],
    [235, 3.9, 8],
    [251, 3.8, 12, true],
    [202.15, 17.4, 11, true],
    [225.7, 16.9, 12, true],
    [221.6, 23.8, 9],
    [192.9, 25.9, 10, true],
    [197.1, 30.4, 8],
    [205.5, 26.8, 9, true],
    [211.6, 22.8, 7],
    [215.7, 28.5, 12, true],
    [222.1, 38.2, 9, true],
    [212.9, 42.6, 11, true],
    [219.9, 51.2, 9],
    [213.9, 60.9, 10, true],
    [220.6, 70.7, 9],
    [212.4, 76.1, 12, true],
    [220.6, 87, 8, true],
    [207.6, 89.2, 10],
    [196.2, 90, 8, true],
    [183.2, 88, 10, true],
    [171.4, 91.2, 9],
    [162.6, 77.3, 10, true],
    [163.7, 64, 9],
    [162, 46, 8, true],
    [165, 34, 11, true],
    [169, 24.3, 10],
  ])
    springTree(x, y, h, birch, birch ? bare : sparse, false, 2.08)
  spruce(191.8, 34.8, 12.9)
  spruce(190.1, 36.7, 10.6)
}
