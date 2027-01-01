import { railwayCenterY, north49, drive49Y, drive49Far } from './layout53.js'
import * as T from 'three'
import { windowMaterial } from './night.js'
import { PI, box, block, canvas, instance, frame, footprints, shadow, wall, setSeed } from './world.js'
import { entrance } from './house51.js'
import { compressor } from './frontage.js'
import { parkedCar } from './parking.js'
import { tree } from './trees.js'
import { yard201 } from './house201.js'
import { yard20 } from './house20.js'
import { yardFacade49, panelFacade } from './house49.js'
import { shell493, section493, gasPipe493, yard493, entry493, passage493 } from './house493.js'
import { school } from './school.js'

const east = -PI / 2,
  west = PI / 2,
  north = PI
const section = 70.5 / 4,
  depth = 14,
  pitch = 2.89,
  height = 27.84
// Центры корпусов и направление дворового фасада. У 24/2 принято две секции по длине на плане.
export const residences = [
  ['49', -6, north49 + 3 * section, 6, east],
  ['49/1', 26.65, 222, 2, north],
  ['49/2', 50, 196, 2, west],
  ['49/3', 60, 142, 4, west],
  ['24', 257, 163, 6, west],
  ['24/1', 226.35, 222, 2, north],
  ['24/2', 207, 196, 2, east],
  ['24/3', 197, 142, 4, east],
  ['22', 249.5, 73.25, 4, west],
]
export const districtViews = residences.map(([id, x, y, count, a]) => {
  if (id === '49') return ['#49', [25.7, north49 + 7, 2.72, 0.448]]
  if (id === '49/3') return ['#49-3', [45.32, 102.78, 1.161, 0.162]]
  const offset = id === '22' ? 14 : count === 2 ? 5 : count === 6 ? 34 : 22
  return [
    '#' + id.replace('/', '-'),
    [
      ...frame(x, y, a).at(-offset, id === '22' ? 15 : count === 2 ? 24 : 20),
      a - PI / 2 + Math.atan2(offset, count === 2 ? 17 : 13),
      0.29,
    ],
  ]
})
const plane = new T.PlaneGeometry()
// У повторяющихся секций рамы и откосы объединены на одной текстуре. Плиты и парапеты объёмные.
function sash(count, wood = false) {
  return new T.MeshLambertMaterial({
    emissiveMap: canvas(80 * count, 154, (p) => {
      const g = p.createLinearGradient(0, 14, 0, 145)
      g.addColorStop(0, '#fff')
      g.addColorStop(1, '#999')
      p.fillStyle = g
      for (let j = 0; j < count; j++) p.fillRect(7 + j * 80, 14, 66, 131)
      if (wood) p.clearRect(0, 48, count * 80, 5)
    }),
    map: canvas(80 * count, 154, (p, w, h) => {
      p.fillStyle = '#50483d'
      p.fillRect(0, 0, w, h)
      p.fillStyle = wood ? '#885637' : '#e5e3dd'
      p.fillRect(3, 8, w - 6, h - 11)
      for (let j = 0; j < count; j++) {
        const g = p.createLinearGradient(0, 10, 35, 147)
        g.addColorStop(0, '#364452')
        g.addColorStop(0.47, j % 2 ? '#7993ac' : '#687f94')
        g.addColorStop(0.51, '#54697a')
        g.addColorStop(1, '#39495b')
        p.fillStyle = g
        p.fillRect(7 + j * 80, 14, 66, 131)
        if (wood) {
          p.fillStyle = '#775340'
          p.fillRect(7 + j * 80, 48, 66, 5)
        }
      }
    }),
  })
}
const panes = [sash(2), sash(3), sash(4), sash(5, true)]
const patterned = new T.MeshLambertMaterial({
  map: canvas(384, 96, (p, w, h) => {
    p.fillStyle = '#dbd9d2'
    p.fillRect(0, 0, w, h)
    for (let j = 0; j < 6; j++)
      for (const d of [-2, 2]) {
        p.strokeStyle = d < 0 ? '#aaa8a1' : '#fff'
        p.lineWidth = 3
        for (const r of [12, 30]) {
          p.beginPath()
          for (let k = 0; k <= 4; k++)
            p.lineTo(32 + j * 64 + Math.cos((k * PI) / 2) * r, 48 + d + Math.sin((k * PI) / 2) * r * 1.35)
          p.stroke()
        }
      }
  }),
})
function windowPanel(f, u, v, z, w, h, type, key) {
  const tint = [0xffffff, 0xccc8be, 0xdddfe2, 0xf2eeea, 0xb6b8bf][key % 5]
  const center = f.at(u, v)
  instance(plane, windowMaterial(panes[type], center, z), tint, ...center, z, w, 1, h, f.angle, 0, 0, false)
  f.b(u, v + 0.026, z - h / 2, w + 0.07, 0.142, 0.054, 0x918b82)
}
function residential([id, x, y, count, a], index, path) {
  const length = count * section,
    vertical = a !== north
  const w = vertical ? depth : length,
    d = vertical ? length : depth
  footprints.push([x - w / 2, y - d / 2, w, d, id])
  const pink = id === '49/3'
  const tone = pink ? 0xe2afa2 : [0xb8a991, 0xb1a696, 0xc0ad98, 0xb9afa0][index % 4]
  if (pink) shell493(x, y, w, d, height, tone)
  else {
    // Оставляем место под панели с оконными проёмами.
    const inset = id === '49' ? 0.3 : 0
    const northInset = id === '49/2' ? 0.3 : 0
    box(
      x - inset / 2,
      y + northInset / 2,
      height / 2,
      w - inset,
      d - 2 * inset - northInset,
      height,
      tone,
      0,
      false,
      wall,
    )
    block(x, y, w, d)
    box(x, y, 0.4, w + 0.08, d + 0.08, 0.8, 0x797773)
  }
  box(x, y, height + 0.08, w + 0.25, d + 0.25, 0.16, 0x565557)
  const axis = frame(x, y, a)
  for (const side of [-1, 1]) {
    const f = frame(...axis.at(0, (side * depth) / 2), a + (side === 1 ? 0 : PI))
    const yard = side === 1
    shadow(...f.at(0, 0), length * 1.3, 5, f.angle)
    for (let row = 0; row <= 8; row++)
      f.b(0, 0.01, 3.9 + row * pitch, length, 0.028, 0.036, pink ? 0xbf9589 : 0x897d70)
    if (yard && id === '49') {
      yardFacade49(f, count, section, pitch, height, depth, path)
      continue
    }
    const panels = pink ? panelFacade(f, length, height, tone) : null
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) * section - length / 2
      if (yard) {
        if (pink && i === count - 1) entry493(f, u)
        else entrance(f, u, i)
        path(...f.at(u, 1.8), ...f.at(u, 6), 2.52, true)
        f.b(u, -3, height + 1.29, 4.1, 3.7, 2.58, 0x928879)
        f.b(u, -3, height + 2.6, 4.35, 3.97, 0.14, 0x595753)
        f.b(u, -1.13, height + 1.1, 1.12, 0.06, 1.86, 0x49484a)
      }
      if (pink) {
        section493(f, panels, u, i, pitch, yard)
        continue
      }
      for (const dx of [-section / 2, -3.91, 3.91])
        f.b(u + dx, 0.015, height / 2, 0.042, 0.034, height, 0x94897b)
      for (let j = -8; j <= 8; j++) f.b(u + j, 0.025, height - 0.44, 0.32, 0.049, 0.107, 0x504e46)
      for (const s of [-1, 1]) {
        const p = u + s * 7.19
        for (let row = 0; row < 9; row++) {
          const z = row ? 5.48 + (row - 1) * pitch : 2.1,
            key = (index + 1) * 137 + i * 17 + row * 11 + s * (row + 3)
          for (const dx of [2.62, 4.94]) {
            if (!row && dx > 4 && ((s === 1 && i === count - 1) || (s === -1 && !i))) continue
            windowPanel(f, u + s * dx, 0.044, z, 1.3, 1.49, 0, key + Math.floor(dx))
          }
          if (s === 1 && (!yard || row))
            windowPanel(
              f,
              u,
              0.044,
              z - (yard ? 0.94 : 0),
              yard ? 2.45 : 1.28,
              yard ? 0.79 : 1.48,
              yard ? 1 : 0,
              key + 3,
            )
          if (!row) continue
          if (key % 6 === 0) compressor(f, u + s * 3.47, z - 0.96, 0)
          const open = key % 11 === 1
          f.b(p, 0.55, z - 1.51, 3.16, 1.13, 0.14, 0x77736c)
          f.b(p, 1, z - 0.94, 3.13, 0.135, 1, 0xc9c6bf)
          instance(
            plane,
            patterned,
            key % 3 ? 0xffffff : 0xc2c5bd,
            ...f.at(p, 1.076),
            z - 0.94,
            3,
            1,
            0.92,
            f.angle,
            0,
            0,
            false,
          )
          f.b(p, 1.01, z - 0.43, 3.14, 0.18, 0.064, 0x746e67)
          for (const t of [-1, 1])
            f.b(p + t * 1.53, 0.5, z - (open ? 0.94 : 0.05), 0.074, 1, open ? 1 : 2.81, 0xc9c6bf)
          windowPanel(
            f,
            p,
            open ? 0.05 : 0.98,
            z + 0.44,
            open ? 1.88 : 3.01,
            1.72,
            open ? 0 : key % 4 === 0 ? 3 : key % 2 ? 1 : 2,
            key,
          )
          if (row === 8) f.b(p, 0.55, z + 1.35, 3.18, 1.16, 0.14, 0x807d77)
        }
      }
    }
    if (id === '49' && !yard) {
      const tenants = ['СТУДИЯ', 'ВЕРОНИКА', 'OZON', 'АРБАТ']
      for (let j = 0; j < 4; j++) {
        const u = [-45, -34, -6, 45][j]
        f.b(u, 0.21, 1.92, 5.93, 0.44, 3.8, 0x948d81, true)
        f.b(u, 0.48, 3.39, 5.97, 0.18, 0.7, [0x914051, 0x517883, 0x254fc0, 0x772d2d][j])
        f.sign(u, 0.587, 3.39, 4.7, 0.58, tenants[j], 'white')
        windowPanel(f, u - 1, 0.46, 1.69, 3.43, 2.4, 2, 2)
        windowPanel(f, u + 1.86, 0.46, 1.4, 1.55, 2.72, 0, 3)
        path(...f.at(u + 1.86, 0.51), ...f.at(u + 1.86, 4), 2.26, true)
      }
    }
    if (pink && yard) {
      panels.opening(length / 2 - 0.5, 1.65, 1, 3.3)
      gasPipe493(f, length)
    } else if (yard) f.b(0, 0.12, 3.22, length - 0.48, 0.098, 0.098, 0xe3aa38)
    panels?.finish()
    f.sign(-length / 2 + 1.3, 0.07, 3.46, 2, 0.56, id, 'white', '#265781')
    if (id === '49') continue
    const end = frame(...axis.at((side * length) / 2, 0), a - (side * PI) / 2)
    const nearPassage = id === '49/2' && !yard
    const sidePanels = pink || nearPassage ? panelFacade(end, pink ? depth - 0.6 : depth, height, tone) : null
    if (pink && yard) sidePanels.opening(-4.225, 1.65, 4.95, 3.3)
    for (let row = 0; row < 9; row++) {
      const z = row ? 5.48 + (row - 1) * pitch : 2.1
      for (const t of [-1, 1]) {
        const u = nearPassage ? 2.6 + t * 1.6 : pink && yard && t < 0 ? -0.8 : t * 1.92
        if (sidePanels) sidePanels.window(u, z, 1.27, 1.49, 2, row + index)
        else windowPanel(end, t * 1.92, 0.034, z, 1.27, 1.49, 0, row + index)
      }
      end.b(0, 0.009, 3.9 + row * pitch, depth, 0.021, 0.036, 0x938776)
    }
    sidePanels?.finish()
    if (nearPassage) end.sign(6.05, 0.06, 2.45, 1.65, 0.4, id, 'white', '#245482')
    else if (!pink) end.sign(4.5, 0.06, 3.64, 2.68, 0.64, id, 'white', '#245482')
  }
}
export function district({ path, rail, lamp, bench, yardSlide, cable }) {
  yard20(path, lamp)
  yard201({ path, lamp, bench, yardSlide, cable })
  setSeed(4924)
  residences.forEach((r, i) => residential(r, i, path))
  for (const [x, y, u, v, width] of [
    [-33, 185, -33, 242, 13],
    [-33, 242, 300, 242, 13],
    [300, 242, 300, railwayCenterY - 4, 13],
    [192, 102, 228, 102, 5],
    [192, 9, 249, 9, 5],
    [249, 9, 249, 20, 5],
    [249, 20, 228, 20, 5],
    [228, 20, 228, 116, 5],
    [228, 116, 244, 122, 5],
    [244, 122, 244, 207, 5],
    [244, 207, 247, 212, 4.4],
    [247, 212, 247, 242, 4.4],
    [9, drive49Y, 9, 207, 5],
    [9, 207, 6, 212, 4.4],
    [6, 212, 6, 242, 4.4],
    [9, 207, 37, 207, 5],
    [37, 207, 37, 173, 5],
    [37, 173, 47, 158, 5],
    [78, 102, 78, 242, 4.5],
    [184, 102, 184, 242, 4.5],
    [210, 102, 210, 158, 5],
    [210, 158, 220, 173, 5],
    [220, 173, 220, 207, 5],
    [220, 207, 244, 207, 5],

    [9, 178, 37, 178, 1.8],

    [6, 213.66, 42, 213.66, 2.52],
    [44, 214.32, 78, 214.32, 1.28],
    [184, 214.32, 211, 214.32, 1.28],
    [215, 213.66, 247, 213.66, 2.52],
    [78, 190, 81, 190, 3],
    [181, 190, 184, 190, 3],
    [-16, drive49Far, -16, 232, 3],
    [291, -19, 291, 230, 3],
    [-20, 231, 283, 231, 3],
    [156, 9, 156, 102, 3],
  ])
    path(x, y, u, v, width, width <= 3)
  path(2.42, drive49Far, 2.42, 215.7, 2.51, true)
  path(248.58, 109, 248.58, 207, 2.51, true)
  for (const x of [41.6, 215.4]) path(x, 179, x, 213, 2.51, true)
  path(205.4, 106, 205.4, 177, 2.51, true)
  path(241, 38, 241, 109, 2.51, true)
  for (const y of [38, 102]) path(228, y, 241, y, 2.51, true)

  for (const x of [9, 37, 210, 220, 244, 228]) {
    const [start, end] =
      x === 228 ? [28, 95] : x === 37 || x === 220 ? [179, 203] : x === 210 ? [113, 157] : [116, 201]
    const s = [9, 210, 220].includes(x) ? 1 : -1
    for (let y = start; y <= end; y += 16) {
      if (x === 9 && y === 116) continue
      lamp(x + s * 3.14, y, PI / 2)
      path(x + s * 2.35, y + 4.4, x + s * 5.36, y + 4.4, 5.75)
      parkedCar(
        x + s * 3.92,
        y + 4.4,
        [0x823c2d, 0xc6cecc, 0x364c63, 0xeaeae6][(y % 7) % 4],
        ['lanos', 'vaz2107', 'vaz2110', 'granta'][((x + y) % 5) % 4],
        (s * PI) / 2,
      )
    }
  }
  for (const [x, y] of [
    [24, 148],
    [230, 148],
  ]) {
    yardSlide(x, y, 0)
    bench(x - 4, y + 6, PI)
    bench(x + 4, y + 6, PI)
  }
  for (const x of [-19, 18, 31, 71, 190, 224, 237, 270, 287]) {
    for (let y = 111; y < 207; y += 9) {
      if (
        (x === -19 && y === 111) ||
        Math.abs(y - 148) < 7 ||
        Math.abs(y - 122) < 3 ||
        Math.abs(y - 129) < 3 ||
        Math.abs(y - 178) < 3 ||
        Math.abs(y - 171) < 3
      )
        continue
      if (y >= 168 && (x === 224 || x === 31)) continue
      if ((x === 18 || x === 31) && y < 130) continue
      tree(x, y, 6 + ((y + x) % 6), false)
    }
  }
  for (let x = 0; x < 295; x += 7) box(x, 242, 0.057, 3, 0.14, 0.016, 0xe2dfd3)
  for (let y = -20; y < 240; y += 7) box(300, y, 0.057, 0.14, 3, 0.016, 0xe2dfd3)
  path(189, 9, 189, 29, 3, true)
  path(189, 29, 174, 29, 3, true)
  path(174, 29, 174, 72, 3, true)
  path(174, 72, 189, 72, 3, true)
  path(189, 72, 189, 102, 3, true)
  path(186, 72, 186, 66, 2, true)
  yardSlide(167, 45, 0)
  yardSlide(168, 81, PI)
  school(path, rail, bench, lamp)
  yard493(path, lamp)
  passage493(path, height, pitch)
}
