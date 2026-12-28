import {
  yardPanel,
  yardJoint,
  yardJoints,
  railwayPanel,
  railwayJoint,
  railwayJoints,
  endPanel,
} from './cladding.js'
import { house201 } from './house201.js'
import { house20, north20, south20 } from './house20.js'
import { house51 } from './house51.js'
import { panelWall } from './openings.js'
import {
  yardEntries,
  yardLine53,
  cornerEnd,
  annexEnd,
  cornerFacade,
  yardDepth,
  yardFacade,
} from './yardFacade.js'
import { courtyardOffice } from './courtyard.js'
import { linkHouse } from './linkHouse.js'
import { glazing, boulevardFacade, railwayFacade, railwayShops, easternShops } from './frontage.js'
import {
  PI,
  box,
  beam,
  frame,
  pane,
  lampLight,
  footprints,
  wall,
  rand,
  pick,
  shadow,
  setSeed,
} from './world.js'
const cream = 0xe6d6b3,
  white = 0xf5f2e4,
  steel = 0x424953,
  grey = 0x958f82
const glasses = [0x47647b, 0x405468, 0x658495, 0x2d3f51, 0x72685d, 0x92a6ac, 0x445667, 0x334557]
function windowBay(face, u, z, w, balcony = false, detail = true) {
  const { b, at } = face
  const v = balcony ? 0.52 : 0.085,
    h = balcony ? 1.69 : 1.52
  const frameColor = pick([white, white, white, 0xd1dad9, 0xc0bcae, 0x856853])
  if (balcony) {
    b(u, 0.27, z - 1.22, w + 0.17, 0.59, 1.04, pick([cream, white, 0xcac4b2, 0xd8cdac]))
    b(u, 0.33, z + 0.93, w + 0.2, 0.72, 0.125, grey)
    for (const s of [-1, 1]) b(u + (s * w) / 2, 0.27, z, 0.115, 0.59, 1.82, 0xd8ccb3)
  }
  b(u, v, z, w, 0.105, h, frameColor)
  const n = balcony ? Math.round(w / 0.73) : w > 1.8 ? 3 : 2,
    c = pick(glasses)
  for (let j = 0; j < n; j++) {
    const x = u - w / 2 + (w / n) * (j + 0.5)
    pane(
      ...at(x, v + 0.082),
      face.angle,
      w / n - 0.075,
      h - 0.13,
      z,
      rand() < 0.25 ? pick(glasses) : c,
      at(u, v),
    )
    if (detail && rand() < 0.24)
      b(x, v + 0.115, z + 0.46, w / n - 0.078, 0.017, 0.41, pick([0x9ca9a5, 0xc0baac, 0x8c9393]))
  }
  b(u, v + 0.04, z - h * 0.5, w + 0.16, 0.205, 0.07, 0x686966)
  if (!balcony && detail && rand() < 0.135) {
    b(u + w * 0.37, 0.255, z - 1.07, 0.78, 0.39, 0.5, 0xd1cbbb)
    b(u + w * 0.37 - 0.1, 0.46, z - 1.07, 0.38, 0.02, 0.38, 0x585852)
    for (let i = 0; i < 5; i++) b(u + w * 0.37 - 0.1, 0.48, z - 1.22 + i * 0.075, 0.39, 0.02, 0.018, 0xbfb8ab)
    beam(...at(u + w * 0.37, 0.19), z - 1.33, ...at(u + w * 0.37, 0.43), z - 1.33, 0.06, steel)
  }
}
function facade(x, y, a, l, floors, kind, pitch, H, color) {
  const f = frame(x, y, a),
    { b } = f
  if (kind === 'boulevard') return boulevardFacade(f, H, pitch, floors - 1, l)
  const detailed = kind !== 'far' && kind !== 'panelEnd'
  const depth = kind === 'blank' ? 0 : 0.29
  const windows = []
  const n = Math.max(1, Math.round(l / 16)),
    s = l / n
  if (kind !== 'blank') {
    for (let row = 1; row < floors; row++) {
      const z = 5.23 + (row - 1) * pitch
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) * s - l / 2
        if (!detailed) {
          // Окна занимают отдельные проёмы. За стеклом до стены остаётся
          // 12 см, чтобы буфер глубины различал поверхности издали.
          for (let j = -2; j <= 2; j++) {
            const center = u + (j * s) / 5
            const width = Math.min(1.7, s / 5 - 0.39)
            windows.push([center, z, width, 1.55])
            b(center, 0.1, z, width, 0.04, 1.55, pick(glasses))
          }
          continue
        }
        windowBay(f, u - s * 0.326, z, s * 0.312, true)
        for (const [dx, w] of [
          [-0.045, 2.05],
          [0.163, 1.36],
          [0.364, 2.08],
        ]) {
          const center = u + s * dx
          windows.push([center, z, w, 1.52])
          windowBay(f, center, z, w)
        }
      }
    }
  }
  if (depth) {
    panelWall(f, -l / 2, l / 2, 3.8, H, depth, depth, color, windows)
    b(0, depth / 2, H + 0.085, l, depth + 0.22, 0.165, steel)
  }
  if (kind === 'far') return
  for (let u = -l / 2 + 1.48; u < l / 2; u += 1.48) {
    if (windows.some(([x, , w]) => Math.abs(x - u) < w / 2 + 0.01)) continue
    b(u, depth + 0.012, (H + 3.8) / 2, 0.018, 0.02, H - 3.8, 0xb4a992)
  }
  for (let i = 0; i < floors; i++) b(0, depth + 0.009, 3.8 + i * pitch, l, 0.016, 0.028, 0xb1a58f)
  for (let u = -l / 2 + 1; u < l / 2; u += 2.95) b(u, depth + 0.03, H - 0.51, 0.29, 0.035, 0.11, 0x73695b)
}
function building(x1, y1, x2, y2, floors, c, faces = [], id = '', pitch = 2.89, parapet = 0) {
  const w = x2 - x1,
    d = y2 - y1,
    x = x1 + w / 2,
    y = y1 + d / 2,
    H = 4.2 + (floors - 1) * pitch + parapet
  // За обшивкой со стороны двора оставляем место для ниши и откосов.
  const inset = faces[0] === 'yard' ? yardDepth - 0.19 : 0
  box(x, y - inset / 2, H / 2, w, d - inset, H, c, 0, true, wall)
  box(x, y, H + 0.085, w + 0.32, d + 0.32, 0.17, steel)
  box(x, y - inset / 2, 0.37, w + 0.09, d - inset + 0.09, 0.74, 0x78746b)
  if (floors > 2) {
    for (let i = 0; i < Math.max(w, d) / 27; i++)
      box(
        x + (w > d ? i * 14 - w * 0.31 : 0),
        y + (d > w ? i * 14 - d * 0.31 : 0),
        H + 0.69,
        3.3,
        3,
        1.25,
        grey,
      )
  }
  footprints.push([x1, y1, w, d, id])
  const sides = [
    [x, y2, 0, w],
    [x1, y, PI / 2, d],
    [x, y1, PI, w],
    [x2, y, -PI / 2, d],
  ]
  faces.forEach((kind, i) => {
    if (kind && kind !== 'yard') facade(...sides[i], floors, kind, pitch, H, c)
  })
  for (let i = 0; i < 4; i++) {
    const [u, v, a, l] = sides[i]
    shadow(u, v, l * 1.35, 4, a)
  }
}
function tiledSide({ b }, s) {
  const x = s * 1.41
  b(x, 2.52, 0.577, 0.27, 1.66, 1.154, 0x948677, true)
  b(x, 2.52, 1.17, 0.302, 1.69, 0.062, 0xa69b8a)
  for (let j = 0; j < 6; j++) {
    const z = 0.101 + j * 0.19
    b(x, 3.355, z, 0.265, 0.022, 0.18, 0x705e50)
    for (let i = 0; i < 5; i++) {
      const left = Math.max(0, i - 0.5 * (j % 2)),
        right = Math.min(4, i + 1 - 0.5 * (j % 2))
      if (right <= left) continue
      b(
        x,
        1.69 + 0.2075 * (left + right),
        z,
        0.282,
        0.415 * (right - left) - 0.012,
        0.179,
        (i + j) % 3 === 0 ? 0x776657 : 0x836b57,
      )
    }
  }
}

function bluePorch(face) {
  const { b, line } = face
  for (const s of [-1, 1]) {
    tiledSide(face, s)
    line(s * 1.18, 1.76, 1.5, s * 1.18, 3.18, 1.02, 0.049, 0x247052)
    b(s * 1.18, 3.18, 0.606, 0.053, 0.053, 0.874, 0x247052, true)
    b(s * 1.18, 1.76, 1.04, 0.053, 0.053, 0.907, 0x247052)
    line(s * 1.658, 0.6, 2.41, s * 1.658, 2.34, 2.988, 0.051, steel)
    b(s * 1.61, 1.13, 1.55, 0.254, 1.77, 3.1, 0x88c971, true)
  }
  b(0, 1.16, 0.301, 2.64, 1.39, 0.602, grey)
  for (let j = 0; j < 4; j++) {
    const h = 0.483 - 0.127 * j
    b(0, 2.012 + 0.345 * j, h / 2, 2.59, 0.345, h, 0xa29381)
    b(0, 2.172 + 0.345 * j, h, 2.6, 0.057, 0.032, 0xd1bc9e)
  }
  b(0, 1.37, 3.427, 4.16, 2.896, 0.088, 0x1350aa, false, 0.36)
  b(0, 2.724, 2.916, 4.19, 0.065, 0.115, 0x123e7f)
  for (let i = -16; i <= 16; i++) b(i * 0.128, 1.535, 3.418, 0.029, 2.512, 0.04, 0x327cdb, false, 0.36)
}

function entry(x, y, num) {
  const face = frame(x, y)
  const { b, sign, line } = face
  const corner = num === 1 && x < 66
  lampLight(x, y + 1.32, !corner && x < 66 ? 3.37 : 3.14, 0)
  b(0, 0.27, 1.64, 3.55, 0.56, 3.3, corner ? 0x679d41 : x < 66 ? 0x7dc557 : 0x75ac66, true)
  b(0, 0.565, 1.58, 1.42, 0.09, 2.46, 0x333e3e)
  b(0, 0.63, 1.55, 1.26, 0.056, 2.3, 0x6a726c)
  b(-0.42, 0.684, 1.44, 0.05, 0.07, 0.39, steel)
  b(-0.83, 0.58, 1.49, 0.18, 0.1, 0.33, steel)
  b(-1.22, 0.58, 1.75, 0.54, 0.055, 0.87, white)
  for (let i = 0; i < 8; i++)
    b(
      -1.22 + ((i % 2) - 0.5) * 0.24,
      0.616,
      1.45 + Math.floor(i / 2) * 0.2,
      0.19,
      0.012,
      0.16,
      pick([0x95b5bd, 0xced4b4, 0xe3c49d]),
    )
  sign(0, 0.59, 3.01, 1.22, 0.35, 'ПОДЪЕЗД  ' + num, 'white', '#164887')
  if (!corner && x < 66) {
    bluePorch(face)
    shadow(x, y + 2, 6, 5)
    return
  }
  for (const s of [-1, 1]) {
    b(s * 1.58, 1.27, 1.54, 0.18, 1.49, 3.08, corner ? white : 0xaacb92, true)
    line(s * 1.34, 2, 1.19, s * 1.34, 3.15, 0.84, 0.05, steel)
    b(s * 1.34, 3.15, 0.47, 0.045, 0.045, 0.78, steel, true)
  }
  if (corner) {
    b(0, 0.12, 3.54, 3.42, 0.28, 0.59, 0x598630)
    b(0, 1.22, 3.23, 3.45, 2.54, 0.115, 0xe3e1cf, false, 0.14)
  } else {
    b(0, 1.22, 3.23, 4.02, 2.54, 0.12, 0x1767b8, false, 0.19)
    for (let i = -14; i <= 14; i++) b(i * 0.135, 1.22, 3.305, 0.025, 2.54, 0.033, 0x3989cf, false, 0.19)
  }
  b(0, 1.33, 0.225, 3.18, 1.65, 0.45, grey)
  b(0, 2.32, 0.15, 3, 0.36, 0.3, 0xaaa090)
  b(0, 2.69, 0.105, 3, 0.38, 0.21, 0xc0b4a1)
  shadow(x, y + 1.4, 6, 5)
}
function shops() {
  const { b, sign } = frame(-9, -5, PI / 2)
  b(-7.26, 0.75, 2.12, 10.52, 1.58, 4.24, 0xe49373, true)
  b(-8.79, 0.81, 4.173, 13.72, 1.86, 0.133, 0x494544)
  b(-8.75, 1.58, 0.35, 13.54, 0.18, 0.69, 0x754639)
  b(-8.81, 1.61, 3.51, 13.62, 0.21, 0.97, white)
  sign(-11.8, 1.74, 3.51, 5.94, 0.89, 'АПТЕКА', '#bd5644')
  sign(-5.3, 1.74, 3.51, 6.32, 0.9, '✚ ЭКОНА  АПТЕКА', '#007b48')
  for (let j = -2; j <= 2; j++) windowBay(frame(-10.6, -13.6, PI / 2), j * 2.42, 1.64, 1.63, false, false)
  b(1.7, 0.04, 2.1, 7.36, 0.12, 4.2, 0xe3e1db)
  for (let i = 0; i < 60; i++) b(-1.91 + i * 0.122, 0.116, 2.09, 0.025, 0.044, 4.1, 0xcac9c4)
  for (let i = 0; i < 4; i++) windowBay(frame(-9.13, -5, PI / 2), -1 + i * 0.82, 1.65, 0.82, false, false)
  b(3.1, 0.19, 1.42, 1.84, 0.42, 2.78, white, true)
  b(3.1, 0.42, 1.4, 1.48, 0.06, 2.4, 0x586776)
  b(1.35, 0.89, 2.95, 5.79, 1.9, 0.13, white, false, 0.14)
  for (let j = 0; j < 7; j++) windowBay(frame(-9, 0, PI / 2), 2 + j * 2.28, 2.24, 2.28, false, false)
  sign(annexEnd + 0.65, 0.15, 2.92, 4.72, 0.76, 'УЛ. Т. ЯНАБИ', '#154984')
  sign(annexEnd + 3.8, 0.16, 2.97, 1.49, 1.45, '53', '#164991', '#f9f6e8', 0.93)
  b(annexEnd + 3.8, 0.18, 2.24, 1.45, 0.04, 0.1, 0x154684)
  railwayShops()
}
export function houses() {
  function yardFront(left, right, y, entries) {
    yardFacade(left, right, y, entries, residentialFloors, pitch, height)
    entries.forEach((x, i) => entry(x, y, i + 1))
  }
  // В обеих секциях дома 53 нижний этаж торговый.
  const residentialFloors = 8
  const floors = 1 + residentialFloors
  const pitch = 3.13
  const parapet = 0.97
  building(-9, -17.5, 7, cornerEnd, floors, cream, ['blank', 'boulevard', null, null], '53', pitch, parapet)
  building(-9, cornerEnd, 7, annexEnd, 1, 0xddd3c0)
  const height = 4.2 + residentialFloors * pitch + parapet
  cornerFacade(residentialFloors, pitch, height)
  const shopSide = frame(7, (cornerEnd + annexEnd) / 2, -PI / 2)
  for (const x of [-2.49, 0.18]) {
    shopSide.b(x, 0.036, 2.27, 1.34, 0.08, 2.24, 0x6a6356)
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 4; j++)
        shopSide.b(
          x - 0.49 + 0.31 * j + 0.063 * (i % 2),
          0.093,
          1.25 + i * 0.137,
          0.29,
          0.05,
          0.118,
          (i + j) % 3 ? 0xc7bfab : 0xb8b3a5,
        )
  }
  shopSide.b(2.59, 0.065, 1.31, 1.51, 0.16, 2.61, 0x807d72)
  shopSide.b(2.59, 0.59, 2.77, 2.34, 1.29, 0.109, 0xd7d1b6, false, 0.11)
  const end = frame(0, annexEnd + 0.01)
  for (let i = -5; i <= 5; i++) end.b(i * 1.26, 0.028, 2.15, 0.019, 0.036, 4, 0xa9a190)
  for (let j = 0; j < 4; j++) {
    end.b(-5 + j * 3.2, 0.045, 2.6, 1.82, 0.094, 1.68, 0x797265)
    for (let i = 0; i < 11; i++) end.b(-5 + j * 3.2, 0.106, 1.88 + i * 0.144, 1.75, 0.028, 0.12, 0xcac0ac)
  }
  end.b(5.96, 0.07, 1.28, 1.5, 0.15, 2.5, 0x8c8981)
  end.sign(3.12, 0.135, 1.47, 2, 0.38, 'Т. ЯНАБИ  53', 'white', '#2663a2')
  building(7, -17.5, 66, 0.8, floors, endPanel, ['yard', null, null, 'blank'], '53', pitch, parapet)
  railwayFacade(residentialFloors, pitch, height)
  // Начальное состояние для двора и соседних домов не зависит от числа окон дома 53.
  setSeed(2286862273)
  yardFront(7, 66, yardLine53, yardEntries)
  linkHouse(residentialFloors, pitch, height)
  building(92, -17, 152, 1, floors, endPanel, ['yard', 'blank', null, 'blank'], '53/2', pitch, parapet)
  railwayFacade(residentialFloors, pitch, height, true)
  easternShops()
  yardFront(92, 152, 1.19, [96.5, 104, 126.4, 142.8])
  house51()
  setSeed(2384774252)
  courtyardOffice()
  setSeed(2965197297)
  building(92, 61, 146, 69, 2, 0xf7cb81, ['far', null, 'far'], '262')
  for (let i = 0; i < 3; i++)
    building(92 + i * 22, 69, 102 + i * 22, 77, 2, 0xf2dfa8, ['far', 'far', null, 'far'])
  const garden = frame(119, 61, PI)
  for (let i = -8; i <= 8; i++) {
    if (i === 1) continue
    windowBay(garden, i * 3, 1.98, 2.52, false, false)
    garden.b(i * 3, 0.16, 0.93, 2.64, 0.26, 0.23, [0xd16343, 0x579569, 0x307eae][(i + 9) % 3])
  }
  garden.b(3, 0.19, 1.53, 2.8, 0.42, 3.06, 0x347989, true)
  garden.b(3, 0.42, 1.39, 1.83, 0.08, 2.71, 0xe3e6cf)
  garden.b(3, 1.28, 3.21, 4.14, 2.58, 0.18, 0xc5583d, false, 0.12)
  for (let i of [1.18, 4.82]) garden.b(i, 2.32, 1.51, 0.13, 0.13, 3, 0x347989, true)
  for (let j = 0; j < 2; j++) windowBay(frame(92, 65, PI / 2), j * 3.4 - 1.7, 1.86, 2.58, false, false)
  for (const [x, y, w, d, h] of [
    [-81, -17, 23, 108, 9],
    [7, -76, 78, 17, 10],
    [111, -73, 65, 21, 9],
    [-30, 268, 91, 16, 10],
    [80, 267, 80, 18, 8],
    [324, -18, 18, 104, 11],
    [-75, -77, 43, 21, 13],
    [-90, 118, 20, 55, 9],
    [176, 267, 120, 16, 9],
  ]) {
    building(x, y, x + w, y + d, h, pick([0xbeb9af, 0xd1bea4, 0xd2cbb8]), ['far', 'far', 'far', 'far'])
  }
  const surrounding = ['far', 'far', 'far', 'far']
  // У вставки оставляем проезды к переулку.
  box(164.5, 0, 16.1, 25, 10, 24, endPanel)
  for (const [x, w] of [
    [153, 2],
    [164.5, 13],
    [176, 2],
  ])
    box(x, 0, 2.05, w, 10, 4.1, 0xc0ad8e, 0, true)
  footprints.push([152, -5, 25, 10, '20/2'])
  for (const s of [-1, 1]) {
    const f = frame(164.5, s * 5, s > 0 ? 0 : PI)
    const columns = [
      [-10.5, 1.24],
      [-8, 1.24],
      [-5, 3.44],
      [-2, 1.24],
      [2, 1.24],
      [5, 3.44],
      [8, 1.24],
      [10.5, 1.24],
    ]
    const gaps = []
    const color = s > 0 ? yardPanel : railwayPanel
    for (let i = 0; i < 8; i++) {
      const z = 5.7 + i * 2.9
      for (const [u, w] of columns) {
        if (w < 2) {
          gaps.push([u, z, w, 1.51])
          glazing(f, u, z, w, 2, white, i, 0.03, 1.51)
        } else {
          glazing(f, u, z + 0.3, 3.37, 4, white, i, 0.41, 1.77)
          f.b(u, 0.27, z - 1.12, w, 0.55, 1.04, color)
          f.b(u, 0.55, z - 1.12, 0.02, 0.02, 1.04, s > 0 ? yardJoint : railwayJoint)
        }
      }
      if (s > 0) f.b(0, 0.262, z - 1.02, 25, 0.012, 0.018, yardJoint)
    }
    panelWall(f, -12.5, 12.5, 4.1, 28.1, 0.26, 0.26, color, gaps)
    if (s > 0) yardJoints(f, -12.5, 12.5, 4.1, 28.1, 0.26, columns)
    else railwayJoints(f, -12.5, 12.5, 4.1, 28.1, 0.26, gaps, 5.7, 2.9, 8)
  }
  building(177, -17, 257, 1, 9, endPanel, [null, 'panelEnd'], '20/1')
  house201()
  building(263, north20, 282, south20, 12, 0xa49780, ['far'], '20')
  house20()
  building(268, 52, 284, 79, 2, 0xd5b98d, surrounding, '22А')
  building(194, 36, 207, 78, 2, 0xe1c48a, surrounding, '264')
  building(178, 52, 194, 66, 2, 0xe0ca9e, surrounding)
  for (const [x, y, a, l] of [
    [186, 66, 0, 16],
    [200.5, 78, 0, 13],
    [207, 57, -PI / 2, 42],
    [194, 44, PI / 2, 16],
    [178, 59, PI / 2, 14],
    [186, 52, PI, 16],
    [194, 72, PI / 2, 12],
    [200.5, 36, PI, 13],
    [268, 65, PI / 2, 26],
  ]) {
    const f = frame(x, y, a)
    for (let j = -Math.floor((l - 3) / 8); j <= Math.floor((l - 3) / 8); j++) {
      glazing(
        f,
        j * 4,
        j === 0 ? 1.38 : 1.98,
        j === 0 ? 1.94 : 2.81,
        j === 0 ? 2 : 4,
        white,
        Math.abs(j),
        0.13,
        j === 0 ? 2.72 : 1.87,
        true,
      )
    }
    f.b(0, 0.84, 3.01, 3.07, 1.77, 0.122, 0x476c75)
  }
  frame(186, 66).sign(0, 0.1, 3.54, 6.3, 0.65, 'ДЕТСКИЙ САД № 264', 'white', '#267267')
  frame(268, 65, PI / 2).sign(0, 0.1, 3.26, 7, 0.8, 'НАХОДКА', 'white', '#286546')
  shops()
}
