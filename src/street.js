import { frontBrigades } from './frontBrigades.js'
import { house45 } from './house45.js'
import { house47 } from './house47.js'
import { yurmaty } from './yurmaty.js'
import { stations } from './stations.js'
import { railwayStreet, railwayPlantings } from './railwayStreet.js'
import {
  annexFront,
  north51,
  south51,
  north49,
  driveY,
  driveWidth,
  railwayCenterY,
  drive49Y,
  drive49Width,
  drive49Near,
  drive49Far,
} from './layout53.js'
import { billboard } from './billboard.js'
import { gardenFences, trails } from './landscape.js'
import { district } from './district.js'
import { finishParking, parkedCar } from './parking.js'
import { officeFence } from './officeFence.js'
import { yard49 } from './yard49.js'
import { parking68 } from './parking68.js'
import { drive } from './yard.js'
import {
  PI,
  lampLight,
  box,
  cyl,
  beam,
  frame,
  block,
  roads,
  grass,
  stone,
  asphalt,
  surface,
  rand,
  pick,
  shadow,
  instance,
  canvas,
  plaque,
} from './world.js'
import * as T from 'three'
import { cornerShopFront } from './frontage.js'
import { linkX, passageOffset } from './linkHouse.js'
const iron = 0x42494e,
  white = 0xece7d7,
  blue = 0x1964aa,
  wood = 0xb36a37
function path(x, y, u, v, w, paved = false, curbs = false, material = paved ? stone : asphalt) {
  const l = Math.hypot(u - x, v - y),
    a = Math.atan2(v - y, u - x)
  roads.push([x, y, u, v, w, paved])
  const z = paved ? 0.061 : 0.021
  box(
    (x + u) / 2,
    (y + v) / 2,
    z - 0.051 + Math.min(roads.length, 70) * 0.00032 + Math.max(0, roads.length - 70) * 0.00005,
    l,
    w,
    0.102,
    0xffffff,
    a,
    false,
    material,
  )
  if (curbs)
    for (const s of [-1, 1])
      frame((x + u) / 2, (y + v) / 2, a).b(0, w * 0.5 * s, 0.056, l, 0.17, 0.148, 0xcac1ae)
}
function entrance49() {
  path(-26.5, drive49Y, 15, drive49Y, drive49Width)
  // За развилкой у парковки дорога постепенно уходит к северному торцу 49/3.
  path(14, drive49Y, 47, 102, drive49Width)
  path(-14.8, south51 + 1.15, 8.43, south51 + 1.15, 1.85, true)
  path(-16, north49 - 1, 2.42, north49 - 1, 2, true)
  path(-14.8, 103, -8.7, drive49Near - 0.55, 1.46, true)
  path(-21.9, drive49Far, -21.9, drive49Far + 1.6, 1.65, true)
  path(-21.9, drive49Far + 1.2, -19.98, drive49Far + 3.1, 1.65, true)
  // Скругления у бульвара. Асфальт доходит до бордюра по всей дуге.
  const radius = 2.5
  for (const side of [-1, 1]) {
    const edge = drive49Y + (side * drive49Width) / 2
    const curve = new T.Shape()
    curve.moveTo(-26.5, -edge)
    curve.lineTo(-26.5, -edge - side * radius)
    let x = -26.5,
      y = edge + side * radius
    for (let j = 1; j <= 8; j++) {
      const t = (j * PI) / 16
      const u = -24 - radius * Math.cos(t),
        v = edge + side * radius * (1 - Math.sin(t))
      curve.lineTo(u, -v)
      box(
        (u + x) / 2,
        (v + y) / 2,
        0.056,
        Math.hypot(u - x, v - y) + 0.018,
        0.17,
        0.148,
        0xcac1ae,
        Math.atan2(v - y, u - x),
      )
      x = u
      y = v
    }
    instance(new T.ShapeGeometry(curve), asphalt, 0xffffff, 0, 0, 0.024, 1, 1, 1, 0, -PI / 2, 0, false)
    // На пересечениях с тротуарами оставляем пониженные участки.
    for (const [a, b] of [
      [-24, -23.45],
      [-19, -17.5],
      [-8, 5.8],
    ]) {
      box((a + b) / 2, edge, 0.056, b - a, 0.17, 0.148, 0xcac1ae)
    }
  }
}
function streets() {
  box(100, 50, -0.17, 800, 1050, 0.34, 0xffffff, 0, false, grass)
  path(-33, -140, -33, 185, 13)
  for (const [a, b] of [
    [-140, -75],
    [57, 185],
  ])
    box(-39.5, (a + b) / 2, 0.056, 0.17, b - a, 0.148, 0xcac1ae)
  const near = driveY - driveWidth / 2,
    far = driveY + driveWidth / 2
  for (const [a, b] of [
    [-140, railwayCenterY - 4],
    [railwayCenterY + 4, near],
    [far, drive49Near - 2.5],
    [drive49Far + 2.5, 185],
  ])
    box(-26.5, (a + b) / 2, 0.056, 0.17, b - a, 0.148, 0xcac1ae)
  railwayStreet(path)
  // Заполняем углы покрытия на стыках дорог с разной шириной.
  path(-39.5, 242, -33, 242, 13)
  path(300, 242, 306.5, 242, 13)
  path(300, railwayCenterY, 306.5, railwayCenterY, 8)
  for (const x of [-26.5, 293.5]) {
    const side = x < 0 ? 1 : -1
    path(x, -24.5, x + side * 4, -28.5, 6)
    path(x, 231.5, x + side * 4, 235.5, 6)
  }
  path(-28, driveY, 14, driveY, driveWidth)
  path(12, 21, 12, drive49Y, 5, false, false, surface('#92877a', 0.119, 5))
  box(14.5, 66, 0.056, 0.17, 69, 0.148, 0xcac1ae)
  path(8.3, north51, 8.3, south51, 2.61, false, false, surface('#9f9080', 0.126, 4.7))
  path(67, 9, 80.5, 9, 5)
  path(80.5, 9, 192, 9, 5, false, true)
  path(78, 11.5, 78, 25, 5)
  path(78, 25, 78, 99.5, 5, false, true)
  path(78, 99.5, 78, 102, 5)
  path(66, -17.5, 92, -17.5, 13)
  path(70, -10, 88, -10, 9)
  for (const s of [-1, 1]) {
    const x = linkX + s * passageOffset
    path(x, railwayCenterY, x, 9, 3.26)
  }
  entrance49()
  path(46, 102, 192, 102, 5)
  path(12, 23, 21.76, 29.12, 4.4)
  path(21.3, 27.86, 21.3, 35.05, 4.4)
  path(19.1, 34.87, 68, 34.87, 4.4)
  path(39.66, 34, 39.66, 66, 2.45)
  path(35.66, 66, 35.66, 106, 1.98)
  path(-21, railwayCenterY - 9, -21, railwayCenterY - 4, 3.22, true)
  path(-21, railwayCenterY + 4, -21, -20.82, 3.22, true)
  path(-15, railwayCenterY - 9, -15, railwayCenterY - 4, 3.5, true)
  path(-21.9, far, -21.9, drive49Near, 3.1, true)
  path(-26.5, -20.82, -16, -20.82, 2.4, true)
  path(-18, -21.76, 33.6, -21.76, 3.3, true)
  path(32.1, -21.76, 49, -21.76, 3.3, true)
  path(48.9, cornerShopFront - 1.04, 66, cornerShopFront - 1.04, 2.12, true)
  for (const x of [-15, 1.47, 21, 43, 62]) path(x, railwayCenterY + 4, x, -22.45, 3.5, true)
  path(-21.9, -21.8, -21.9, near, 3.1, true)
  path(-21.9, 1, annexFront, 1, 2.6, true)
  path(-21.9, 19.24, -16, 19.24, 7.52, true)
  path(-21.9, 23.45, 8.43, 23.45, 1.15, true)
  path(-14.8, far, -14.8, drive49Near, 3.4, true)
  path(-21.9, 34.8, 8.43, 34.8, 1.8, true)
  path(-24.13, 30.82, -24.13, 42.64, 4.65, true)
  path(8.43, 4, 8.43, near, 1.9, true)
  path(8.43, far, 8.43, north51, 1.9, true)
  path(8.43, south51, 8.43, drive49Near, 1.9, true)
  path(73, 25, 73, 80, 1.8, true)
  path(73, 80, 73, 102, 1.8, true)
  path(82, 5, 82, 103, 2, true)
  path(84, 45, 151, 45, 2, true)
  path(115, 45, 115, 61, 1.8, true)
  path(17, 97, 17, 32, 1.86, true)
  path(17, 68, 34, 68, 1.8, true)
  for (let y = -98; y < 175; y += 7) for (const x of [-36.25, -29.75]) box(x, y, 0.04, 0.14, 3, 0.015, white)
  for (const x of [-33.15, -32.85]) box(x, 20, 0.04, 0.1, 245, 0.015, white)
  for (let i = 0; i < 14; i++) {
    box(-39 + i * 0.93, -13, 0.048, 0.5, 3.45, 0.016, white)
    box(-39 + i * 0.93, 52, 0.048, 0.5, 3.45, 0.016, white)
    if (i < 9) box(-15, railwayCenterY - 3.64 + i * 0.91, 0.048, 3.4, 0.51, 0.016, white)
  }
  for (let i = 0; i < 37; i++) box(-21.9, -18 + i * 1.22, 0.09, 3.1, 0.016, 0.005, 0x998e7c)
  for (let i = 0; i < 5; i++) {
    const y = 13 + i * 19
    cyl(12, y, 0.047, 0.36, 0.02, iron)
    for (let j = -2; j <= 2; j++) box(12 + j * 0.09, y, 0.061, 0.025, 0.51, 0.01, 0x73706a)
  }
}
function kiosk() {
  const { b, sign } = frame(-17.5, 17.92, PI / 2)
  b(0, 0, 1.29, 4.42, 1.95, 2.54, 0x175797, true)
  b(0, 0, 2.64, 4.81, 2.25, 0.17, 0x383c40)
  b(0, 0, 2.73, 4.82, 2.26, 0.051, iron)
  b(0, 1, 1.39, 4.21, 0.09, 1.79, 0x263e50)
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 13; j++) {
      const u = (j - 6) * 0.31,
        v = 0.69 + i * 0.344
      b(
        u,
        1.056,
        v,
        0.284,
        0.032,
        0.31,
        pick([0xe5ca9d, 0x9d3e2e, 0x356688, 0x9aaa99, 0xe3dfcd, 0xde942f, 0x53787f]),
      )
      b(u, 1.077, v + 0.09, 0.25, 0.015, 0.045, white)
      b(u - 0.05, 1.078, v - 0.04, 0.121, 0.015, 0.14, pick([0x733a22, white, iron, 0xffba57]))
    }
    b(0, 1.09, 0.51 + i * 0.345, 4.2, 0.085, 0.035, 0x94acb3)
  }
  for (let j = -2; j <= 2; j++) b(j * 1.057, 1.12, 1.45, 0.089, 0.15, 2.24, 0x175797)
  b(0, 1.16, 2.415, 4.47, 0.15, 0.36, 0x333739)
  sign(0, 1.244, 2.425, 3.2, 0.354, 'У Ф А - П Е Ч А Т Ь', 'white')
  sign(0, 1.01, 0.31, 4, 0.34, 'Г А З Е Т Ы       Ж У Р Н А Л Ы', 'white')
  b(0, 1.25, 2.67, 4.72, 0.66, 0.085, iron, false, 0.11)
  lampLight(-18.9, 17.92, 2.59, PI / 2, 2.8, 0.13, 0.065)
  const water = frame(-16.9, 21.58, PI / 2)
  water.b(0, 0, 1.14, 1.22, 1.12, 2.28, 0x16478f, true)
  water.b(0, 0, 2.32, 1.3, 1.18, 0.08, white)
  for (let i = 0; i < 4; i++) water.sign(-0.31, 0.57, 1.91 - i * 0.44, 0.44, 0.47, 'ВОДА'[i], 'white')
  water.b(0.23, 0.569, 1.2, 0.49, 0.07, 0.87, iron)
  water.b(0.23, 0.61, 1.2, 0.42, 0.04, 0.67, 0x91c3d3)
  shadow(-17.5, 17.92, 4.5, 7)
}
function stop() {
  const { b, line, sign } = frame(-23.3, 35, PI / 2)
  for (let j = -2; j <= 2; j++) {
    b(j * 1.7, -0.85, 1.28, 0.085, 0.1, 2.52, iron, true)
    if (j < 2) b(j * 1.7 + 0.85, -0.85, 1.29, 1.62, 0.085, 1.87, 0x90a7a4, true)
  }
  for (let i = -6; i <= 6; i++) {
    const t = i * 0.18
    b(0, 1.46 * Math.sin(t), 1.97 + 1.46 * Math.cos(t), 7.3, 0.28, 0.078, 0xc0c6c3, false, t)
  }
  for (let s of [-1, 1]) b(s * 3.4, 0.95, 1.49, 0.085, 0.085, 2.96, iron, true)
  b(0, 1.31, 2.61, 4, 0.08, 0.56, blue)
  sign(0, 1.36, 2.61, 3.9, 0.45, 'Бульвар Тухвата Янаби', 'white')
  bench(-23, 35, PI / 2)
  for (const y of [39, 59, 76, 89]) bench(-16.94, y, -PI / 2)
}
function bench(x, y, a = 0) {
  const { b } = frame(x, y, a)
  for (const s of [-1, 1]) {
    b(0.83 * s, 0, 0.293, 0.092, 0.52, 0.51, iron)
    b(0.83 * s, -0.253, 0.642, 0.082, 0.08, 0.78, iron)
  }
  for (let i = 0; i < 4; i++) b(0, i * 0.135 - 0.202, 0.542, 2.24, 0.115, 0.074, wood)
  for (let i = 0; i < 3; i++) b(0, -0.207, 0.697 + i * 0.139, 2.24, 0.071, 0.11, wood)
  block(x, y, 2.25, 0.61, a)
  shadow(x, y, 3.5, 1.47, a)
}
function lamp(x, y, a) {
  const { line, b, at } = frame(x, y, a)
  cyl(x, y, 4.15, 0.105, 8.3, 0x686865, true)
  cyl(x, y, 0.97, 0.136, 1.94, white)
  line(0, 0, 8.24, 0, 0.46, 8.89, 0.129, iron)
  line(0, 0.46, 8.89, 0, 2.14, 9.43, 0.101, iron)
  b(0, 2.2, 9.45, 0.32, 1, 0.161, iron)
  lampLight(...at(0, 2.22), 9.356, a, 0.295, 0.85, 0.047)
}
function yardLamp(x, y) {
  const { line, b, at } = frame(x, y, -PI / 2)
  cyl(x, y, 4.46, 0.133, 8.92, 0x867565, true)
  cyl(x, y, 1.06, 0.152, 2.12, white)
  for (const s of [-1, 1]) {
    line(0, 0, 8.9, s * 0.36, 0, 9.69, 0.105, 0x815b39)
    line(s * 0.36, 0, 9.69, s * 1.94, 0, 10.48, 0.105, 0x815b39)
    b(s * 2.08, 0, 10.51, 0.97, 0.45, 0.213, 0xc3bdb0)
    lampLight(...at(s * 2.08, 0), 10.373, -PI / 2, 0.86, 0.37, 0.09)
  }
}
function cable(x, y, u, v, h = 7.8) {
  for (let j = 0; j < 12; j++) {
    const p = j / 12,
      q = (j + 1) / 12
    beam(
      x + (u - x) * p,
      y + (v - y) * p,
      h - 2.7 * p * (1 - p),
      x + (u - x) * q,
      y + (v - y) * q,
      h - 2.7 * q * (1 - q),
      0.026,
      0x343233,
    )
  }
}
function rail(x, y, u, v, h = 1.42, c = 0x427261) {
  const a = Math.atan2(v - y, u - x),
    l = Math.hypot(u - x, v - y),
    { b } = frame(x, y, a)
  block((x + u) / 2, (y + v) / 2, l, 0.085, a)
  for (let i = 0; i <= l; i += 2) b(i, 0, h / 2, 0.063, 0.083, h, c)
  for (let i = 0; i < l; i += 0.219) b(i, 0, h / 2, 0.028, 0.026, h * 0.92, c)
  for (const z of [0.2, h - 0.14]) b(l / 2, 0, z, l, 0.06, 0.057, c)
}
// Небольшая горка с двумя зелёными шатрами перед домом 51.
function yardSlide(x, y, a) {
  const { b, at, line, angle } = frame(x, y, a)
  const yellow = 0xf1bd35,
    red = 0xc9362f,
    green = 0x187550
  const cap = new T.ConeGeometry(0.5, 1, 8)
  const roofMaterial = new T.MeshLambertMaterial({ flatShading: true })
  for (const u of [-0.85, 0.85]) {
    b(u, 0, 1.22, 1.36, 1.36, 0.13, blue, true)
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) cyl(...at(u + s * 0.62, t * 0.62), 1.435, 0.055, 2.87, yellow)
      b(u, s * 0.63, 1.66, 1.22, 0.056, 0.72, 0x2597bf)
    }
    instance(cap, roofMaterial, green, ...at(u, 0), 3.21, 2.07, 2.07, 0.73, angle + PI / 8)
    instance(cap, roofMaterial, 0x26845a, ...at(u, 0), 3.501, 0.98, 0.98, 0.348, angle + PI / 8)
    for (const s of [-1, 1]) {
      b(u, s * 0.66, 1.982, 1.27, 0.065, 0.065, blue)
      for (let j = -1; j <= 1; j++) b(u + j * 0.29, s * 0.663, 1.688, 0.07, 0.057, 0.52, 0x459cbc)
    }
    cyl(...at(u, 0), 3.64, 0.072, 0.16, green)
  }
  b(0, 0, 1.22, 0.42, 1.36, 0.13, blue)
  for (const side of [-1, 1]) {
    line(-0.3, side * 0.62, 2.05, 0.3, side * 0.62, 2.05, 0.067, yellow)
    line(1.48, side * 0.46, 1.38, 3.8, side * 0.46, 0.22, 0.116, red)
    line(-1.48, side * 0.46, 1.44, -1.9, side * 0.46, 0.05, 0.067, red)
  }
  box(...at(2.64, 0), 0.7, 2.59, 0.9, 0.085, red, angle, true, undefined, 0, -Math.atan(0.5))
  for (let i = 0; i < 5; i++) b(-1.85 + i * 0.077, 0, 0.24 + i * 0.23, 0.151, 0.93, 0.068, blue)
  // Спираль для лазания рядом с синей лестницей.
  const spiral = (t) => [-0.78 + 0.418 * Math.cos(t), -1.11 + 0.418 * Math.sin(t), 0.155 + t * 0.113]
  cyl(...at(-0.78, -1.11), 1.04, 0.042, 2.07, yellow, true)
  for (let j = 0; j < 48; j++) line(...spiral((j * PI) / 10), ...spiral(((j + 1) * PI) / 10), 0.049, red)
  shadow(...at(0, 0), 6, 3, angle)
}
function play() {
  yardSlide(35.7, 22.64, 1.3)
  officeFence(rail)
  const red = 0xbc4839,
    yellow = 0xfcc047
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) {
      cyl(55 + s * 0.93, 19 + t * 0.94, 1.51, 0.072, 3, blue, true)
      beam(49 + s * 0.9, 21 + t * 1.57, 0.1, 49, 21 + t * 1.57, 2.95, 0.099, red)
    }
    beam(49, 21 + s * 0.62, 2.94, 48.91, 21 + s * 0.62, 0.69, 0.031, iron)
    box(55 + s * 0.94, 19, 2.1, 0.09, 1.9, 0.161, yellow)
  }
  box(49, 21, 0.66, 0.49, 1.42, 0.13, blue, 0, true)
  beam(49, 19.36, 3, 49, 22.64, 3, 0.13, red)
  box(55, 19, 1.49, 2, 2, 0.16, red, 0, true)
  box(55, 19, 3.06, 2.3, 2.34, 0.154, yellow)
  for (let j = 0; j < 5; j++) box(55, 20.22 + 0.225 * j, 1.36 - 0.259 * j, 0.96, 0.243, 0.12, blue)
  box(57.34, 19, 0.839, 3.14, 0.91, 0.14, red, 0, true, undefined, 0, -0.452)
  for (const run of gardenFences) rail(...run)
  const gate = frame(84, 45, PI / 2)
  gate.b(-2.28, 0, 1.5, 0.13, 0.13, 3, blue, true)
  gate.b(2.28, 0, 1.5, 0.13, 0.13, 3, blue, true)
  gate.b(0, 0, 2.85, 4.66, 0.15, 0.57, blue)
  gate.sign(0, 0.086, 2.85, 4.5, 0.54, 'ДЕТСКИЙ САД № 262', 'white')
  for (let j = 0; j < 3; j++) {
    box(94 + j * 19, 34, 0.04, 13, 10, 0.08, 0xd6b779)
    for (let s of [-1, 1])
      for (let t of [-1, 1]) cyl(94 + j * 19 + s * 2, 35 + t * 1.42, 1.21, 0.072, 2.41, red, true)
    box(94 + j * 19, 35, 2.42, 4.7, 3.52, 0.17, [blue, yellow, red][j])
  }
}
function crossing(x, y, angle) {
  cyl(x, y, 1.67, 0.05, 3.34, 0x93958b, true)
  const map = canvas(256, 256, (p) => {
    p.fillStyle = '#e3ed23'
    p.fillRect(0, 0, 256, 256)
    p.fillStyle = 'white'
    p.fillRect(28, 28, 200, 200)
    p.fillStyle = '#2259a9'
    p.fillRect(32, 32, 192, 192)
    p.fillStyle = 'white'
    p.beginPath()
    p.moveTo(128, 42)
    p.lineTo(41, 204)
    p.lineTo(215, 204)
    p.closePath()
    p.fill()
    p.fillStyle = '#161d26'
    p.fillRect(83, 190, 92, 7)
    p.beginPath()
    p.arc(135, 91, 11, 0, PI * 2)
    p.fill()
    p.lineWidth = 10
    p.strokeStyle = '#161d26'
    p.lineCap = 'round'
    p.beginPath()
    p.moveTo(95, 134)
    p.lineTo(128, 109)
    p.lineTo(147, 131)
    p.lineTo(161, 134)
    p.moveTo(128, 109)
    p.lineTo(118, 141)
    p.lineTo(147, 181)
    p.moveTo(118, 141)
    p.lineTo(105, 162)
    p.lineTo(91, 180)
    p.stroke()
  })
  const f = frame(x, y, angle)
  f.b(0, 0, 3.08, 1.05, 0.085, 1.05, 0x696b64)
  for (const s of [-1, 1]) plaque(...f.at(0, s * 0.052), 3.08, angle + (s > 0 ? 0 : PI), 1.05, 1.05, map)
}
export function street() {
  crossing(-12.68, railwayCenterY + 4.4, PI / 2)
  crossing(-40.02, -15.58, -0.35)
  streets()
  kiosk()
  stop()
  stations(path, bench)
  // Продолжение фонарей и воздушной линии вдоль дома 49.
  for (const y of [145, 179, 211]) {
    lamp(-25.3, y, PI / 2)
    if (y !== 211)
      for (const dx of [0, 0.38]) cable(-25.3 + dx, y, -25.3 + dx, y === 145 ? 179 : y + 32, 7.44 + dx)
  }
  play()
  const posts = [-59, -27, 3.54, 37, 69, 101, 133]
  for (const [j, y] of posts.slice(0, -1).entries()) {
    lamp(-24.4, y, PI / 2)
    for (let dx of [0, 0.38])
      cable(-24.4 + dx, y, -24.4 + dx, posts[j + 1], y === 3.54 ? 8.53 + dx : 7.44 + dx)
  }
  for (let x = 80; x < 154; x += 33) {
    lamp(x, 11.99, PI)
    cable(x, 11.99, x + 33, 11.99)
  }
  for (let y of [-6, 7]) cable(-24.4, 3.54, -7, y, 7.88)
  lamp(-16.3, 23.8, 0)
  cable(-16.3, 23.8, -24.4, 3.54)
  cable(-16.3, 23.8, -9, north51)
  billboard()
  // Разрыв напротив тротуара продолжается по обе стороны въезда во двор.
  for (const s of [-1, 1]) {
    const edge = driveY + (s * driveWidth) / 2
    for (const [a, b, end] of [
      // Проход от пешеходной части въезда к передней двери ЛиАЗа.
      [s > 0 ? -24.68 : -26.3, -23.7, -23.7],
      [-20.1, -15.35, 6.7],
    ]) {
      const y = edge + s * 0.48
      box((a + end) / 2, edge, 0.056, end - a, 0.17, 0.148, 0xcac1ae)
      box((a + b) / 2, y, 0.53, b - a, 0.055, 0.055, white, 0, true)
      const n = Math.ceil((b - a) / 2.45)
      for (let j = 0; j <= n; j++) cyl(a + ((b - a) * j) / n, y, 0.265, 0.028, 0.53, white)
    }
  }
  for (const [x, color, type] of [
    [101, 0xdad7d0, 'lanos'],
    [108, 0x44655b, 'volga'],
    [119, 0x7d2827, 'granta'],
    [124, 0x92abba, 'vaz2110'],
  ])
    parkedCar(x, 13.43, color, type, pick([0, PI]) + 0.074 * rand())
  for (const [y, color, type] of [
    [34, 0x364252, 'volga'],
    [41, 0xe6e1d4, 'granta'],
    [57, 0x657785, 'vaz2110'],
    [71, 0x90352c, 'lanos'],
    [81, 0x39413b, 'defender'],
    [87, 0xddc395, 'vaz2107'],
  ])
    parkedCar(15.96, y, color, type, PI / 2)
  yardLamp(18.47, 30.18)
  yardLamp(48.65, 14.95)
  cable(19.95, 14.92, 48.65, 14.95, 8.82)
  cable(48.65, 14.95, 80, 11.99, 8.82)
  cable(19.95, 14.92, 18.47, 30.18, 8.82)
  lamp(5.1, railwayCenterY + 4.4, PI)
  path(-4, -39.4, 33, -39.4, 5.8)
  parkedCar(0.7, -39.4, 0xb8b8b1, 'vaz2110', 0.023)
  parkedCar(10.3, -39.4, 0x384051, 'gazelle', 0)
  parkedCar(17, -39.4, 0x963831, 'vaz2107', PI + 0.032)
  parkedCar(28.3, -39.4, 0xebebe8, 'logan', 0.022)
  parkedCar(-27.97, -5, 0x883039, 'vaz2107', PI / 2)
  parkedCar(-27.97, 1, 0x9dbac9, 'granta', PI / 2)
  parkedCar(-27.97, -18.5, 0x28485b, 'vaz2110', PI / 2)
  parkedCar(73.5, -10.65, 0xabb7bd, 'granta', PI / 2 + 0.035)
  parkedCar(76.16, -10.52, 0x334453, 'vaz2110', PI / 2 - 0.068)
  parkedCar(84.23, -10.46, 0x42454a, 'defender', -PI / 2 + 0.17)
  for (const x of [15.3, 35.8, 51.4, 62.2]) bench(x, 1.53)
  bench(52, 26.08, PI)
  bench(56.48, 26.08, PI)
  for (let i = 0; i < 2; i++) {
    const x = i ? -41 : -25,
      y = i ? railwayCenterY - 7 : railwayCenterY + 7
    cyl(x, y, 1.9, 0.073, 3.8, iron, true)
    for (const a of [0, PI / 2, PI, PI * 1.5]) {
      const { b } = frame(x, y, a)
      b(0, 0.19, 3.46, 0.42, 0.21, 1.17, iron)
      for (let j = 0; j < 3; j++)
        b(
          0,
          0.31,
          3.82 - j * 0.35,
          0.221,
          0.05,
          0.22,
          j === (a % PI === 0 ? 2 : 0) ? (j ? 0x3bea79 : 0xff3926) : 0x242a2a,
        )
    }
  }
  drive(path)
  district({ path, rail, lamp, bench, yardSlide, cable })
  trails(path)
  railwayPlantings(lamp)
  parking68(lamp)
  yard49(path, lamp, cable)
  yurmaty(path, lamp, cable)
  house47(path, lamp)
  house45(path, lamp, bench, yardSlide, cable)
  frontBrigades(path)
  finishParking()
}
