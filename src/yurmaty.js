import * as T from 'three'
import {
  PI,
  box,
  frame,
  instance,
  pane,
  lampLight,
  shadow,
  cyl,
  canvas,
  plaque,
  footprints,
} from './world.js'
import { illuminate } from './night.js'
import { compressor, glazing } from './frontage.js'
import { parkedCar } from './parking.js'

// Фасад смотрит на восток. Нулевая отметка ряда напротив зебры у дома 53.
const angle = -PI / 2
const row = frame(-48.6, -13, angle)
const green = 0x16634e,
  cream = 0xefece0,
  iron = 0x535655
const span = 4.8
const metal = new T.MeshLambertMaterial()
metal.onBeforeCompile = illuminate
const octagon = new T.CylinderGeometry(0.5, 0.5, 1, 8, 1, false, PI / 8)
const cap = new T.ConeGeometry(0.5, 1, 8, 1, false, PI / 8)
const petals = new T.IcosahedronGeometry(0.5, 0)

function dome(u, color, flowers) {
  const { at, line } = row
  const center = at(u, 0)
  instance(octagon, metal, green, ...center, 2.945, 2.55, 2.55, 0.39)
  instance(cap, metal, color, ...center, 3.98, 2.6, 2.6, 1.72)
  for (let k = 0; k < 8; k++) {
    const a = (PI * (k + 0.5)) / 4,
      dx = Math.sin(a),
      dy = Math.cos(a)
    line(u + dx * 1.29, dy * 1.29, 3.14, u, 0, 4.87, 0.043, green)
  }
  for (let i = 1; i < 6; i++) {
    const d = 2.6 * (1 - i / 6)
    instance(octagon, metal, green, ...center, 3.12 + (1.72 * i) / 6, d + 0.032, d + 0.032, 0.036)
  }
  cyl(...center, 4.86, 0.064, 0.115, 0xb7bbb4)
  if (flowers) {
    for (let i = 0; i < 62; i++) {
      const a = (i / 61) * PI - PI / 2
      const x = u + Math.sin(a) * 1.18,
        y = Math.cos(a) * 1.18
      instance(petals, metal, 0x405e34, ...at(x, y), 3.12 + 0.053 * Math.sin(i), 0.25, 0.25, 0.23)
      instance(
        petals,
        metal,
        [0xae3231, 0xefe7ce, 0xe89c7c, 0x822f37][i % 4],
        ...at(x, y + 0.107),
        3.13 + 0.074 * Math.cos(i * 13.9),
        0.09,
        0.084,
        0.085,
      )
    }
  }
}

function bay(u, i, title) {
  const center = row.at(u, 0)
  instance(octagon, metal, 0xe4e2d7, ...center, 1.48, 2.38, 2.38, 2.65)
  instance(octagon, metal, 0x8c8981, ...center, 0.168, 2.49, 2.49, 0.195)
  for (let j = -1; j <= 1; j++) {
    const a = (j * PI) / 4
    const f = frame(...row.at(u - Math.sin(a) * 1.1, Math.cos(a) * 1.1), angle + a)
    f.b(0, -0.29, 1.4, 0.92, 0.61, 2.45, 0xe4e2d7, true)
    if (i === -2) {
      f.b(0, 0.015, 1.5, 0.91, 0.05, 2.48, 0x252327)
      if (!j) {
        f.sign(0, 0.047, 2.32, 0.86, 0.16, 'ПАМЯТНИКИ', '#efe9dd')
        f.sign(0, 0.047, 2.19, 0.85, 0.1, 'ИЗ ГРАНИТА И МРАМОРА', '#eee7da')
        for (const z of [2.11, 2.43, 0.44]) f.b(0, 0.046, z, 0.83, 0.009, 0.009, cream)
        for (const side of [-1, 1]) {
          f.line(0, 0.049, 1.06, side * 0.28, 0.049, 1.31, 0.015, cream)
          for (let k = 0; k < 6; k++)
            f.line(
              side * 0.047 * k,
              0.049,
              1.06 + 0.042 * k,
              side * (0.047 * k + 0.024),
              0.049,
              1.15 + 0.042 * k,
              0.037,
              cream,
            )
        }
      }
    } else {
      const trim = i === 1 ? green : cream
      f.b(0, 0.012, 1.61, 0.91, 0.078, 1.95, trim)
      for (const x of [-0.21, 0.21])
        pane(
          ...f.at(x, 0.059),
          f.angle,
          0.337,
          1.76,
          1.61,
          [0x658383, 0x53676d, 0x819291, 0x475967][Math.abs(i + j) % 4],
          center,
        )
      f.b(0, 0.056, 0.627, 0.934, 0.135, 0.064, 0xcac9be)
      if (!j && title) f.sign(0, 0.075, 1.37, 0.79, 0.19, title, '#fdf2d4', '#2a6659')
    }
  }
  dome(u, [0x1b7959, 0x217456, 0x1e805e, 0x17806a][Math.abs(i) % 4], i === -2 || i === 1)
  shadow(...center, 3.4, 3.7)
}

function door(u, trim, i) {
  const { b, at } = row
  b(u, 0.087, 1.37, 1.09, 0.15, 2.33, 0x938f86)
  b(u, 0.176, 1.37, 0.998, 0.069, 2.24, trim)
  pane(...at(u, 0.222), angle, 0.78, 1.42, 1.68, i % 3 ? 0x556b71 : 0x416456, at(u, 0))
  b(u, 0.227, 0.61, 0.785, 0.04, 0.499, trim === cream ? 0xd4d7d4 : 0x205444)
  const handle = u + (i === 0 && u < 0 ? 0.392 : -0.392)
  b(handle, 0.319, 1.17, 0.029, 0.03, 0.24, 0xb9b8ae)
  for (const z of [1.075, 1.265]) b(handle, 0.268, z, 0.032, 0.106, 0.032, iron)
  if (i === 0) {
    b(u, 0.218, 2.67, 1.07, 0.04, 0.3, green)
    pane(...at(u, 0.247), angle, 0.966, 0.238, 2.67, 0x405759)
  }
  if (i !== 0) b(u, 0.345, 0.148, 1.215, 0.71, 0.181, 0xa39e91, true)
}

function pavilion(i) {
  const { b, sign } = row
  const u = i * span
  b(u, -2.14, 1.47, span, 4.28, 2.92, i % 3 ? 0xe6e5df : 0xd9d8d1, true)
  b(u, 0.027, 0.206, span, 0.058, 0.245, 0x9e9c92)
  b(u, -2, 2.94, span, 4.64, 0.36, green)
  b(u, 0.34, 2.79, span, 0.084, 0.058, 0x114c3a)
  for (let j = 0; j < 20; j++) b(u, 0.011, 0.31 + j * 0.125, span, 0.026, 0.008, 0xb7b6ac)
  for (let j = 0; j < 30; j++) b(u - span / 2 + j * 0.16, 0.325, 2.963, 0.021, 0.032, 0.311, 0x105342)
  b(u + 2.36, 0.049, 1.495, 0.07, 0.084, 2.55, 0xd4d0c6)
  const trim = i === 1 || i % 6 === 0 ? green : cream
  const side = i > 0 ? 1 : -1
  door(u - side * 1.76, trim, i)
  if (i === -3) {
    b(u - 0.56, 0.055, 1.34, 3.54, 0.08, 2.1, 0x9cbcb6)
    const milk = canvas(768, 448, (p, w, h) => {
      const sky = p.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#a4ceda')
      sky.addColorStop(0.7, '#f3f5e5')
      sky.addColorStop(0.71, '#a3b769')
      sky.addColorStop(1, '#698741')
      p.fillStyle = sky
      p.fillRect(0, 0, w, h)
      p.fillStyle = '#263f6a'
      p.font = 'italic bold 75px Georgia'
      p.fillText('Молочная Долина', 28, 92, 710)
      p.fillStyle = '#f9fbf4'
      for (const x of [165, 278]) {
        p.fillRect(x - 60, 222, 116, 166)
        p.fillRect(x - 32, 148, 60, 88)
        p.beginPath()
        p.ellipse(x - 2, 232, 58, 56, 0, 0, 2 * PI)
        p.fill()
        p.fillStyle = '#517c9d'
        p.fillRect(x - 38, 142, 72, 19)
        p.fillRect(x - 60, 255, 116, 85)
        p.fillStyle = '#f9fbf4'
        p.font = 'bold 22px Arial'
        p.fillText('МОЛОКО', x - 53, 303)
      }
      p.fillStyle = '#994b39'
      p.font = 'bold 40px Arial'
      ;['Творог', 'Сметана', 'Десерты', 'Йогурты'].forEach((t, k) => p.fillText(t, 475, 173 + 65 * k))
    })
    plaque(...row.at(u - 0.56, 0.101), 1.34, angle, 3.51, 2.07, milk)
    compressor(row, u + 0.51, 2.56, 0.092)
  } else if (Math.abs(i) === 1 || i % 2 === 0) {
    bay(
      u + side * 0.043,
      i,
      i === -1 ? 'СЕМЕНА' : i === 1 ? 'СЫРЫ' : ['ЧАЙ', 'МЁД', 'ОВОЩИ', 'ФРУКТЫ'][Math.abs(i / 2) % 4],
    )
    glazing(row, u + side * 1.77, 1.67, 0.96, 2, trim, Math.abs(i), 0.046, 1.76)
  } else {
    glazing(row, u + side * 0.51, 1.665, 3.41, 5, trim, Math.abs(i), 0.049, 1.66)
    if (i % 3 === 0) compressor(row, u - side * 0.57, 2.49, 0.15)
    else
      sign(
        u + side * 0.47,
        0.157,
        1.63,
        2.53,
        0.39,
        ['МЯСО', 'ОВОЩИ И ФРУКТЫ', 'ВЫПЕЧКА', 'БАКАЛЕЯ'][Math.abs(i) % 4],
        '#faf4e5',
        i % 3 === 1 ? '#7b4133' : '#2e6652',
      )
  }
}

// Арочный навес выступает за линию киосков и опирается на две фермы.
function entrance() {
  const { b, line, sign, at } = row
  const radius = 2.45
  for (let i = -12; i <= 12; i++) {
    const a = i * 0.102
    const x = radius * Math.sin(a),
      z = 2.73 + 1.42 * Math.cos(a)
    const l = 0.105 * Math.hypot(radius * Math.cos(a), 1.42 * Math.sin(a))
    const roll = -Math.atan2(1.42 * Math.sin(a), radius * Math.cos(a))
    box(...at(x, -0.95), z, l, 6.85, 0.069, 0xe1e5e4, angle, false, metal, 0, roll)
    for (const v of [-4.3, -2.6, -0.9, 0.8, 2.45])
      box(...at(x, v), z, l, 0.054, 0.096, 0xa5aaa7, angle, false, metal, 0, roll)
    b(x, 2.41, (z + 3.09) / 2, 0.26 * Math.cos(a), 0.067, z - 3.09, 0xe9e9df)
  }
  for (const s of [-1, 1]) {
    b(s * 2.19, 1.95, 1.61, 0.109, 0.106, 3.09, green, true)
    line(s * 2.19, 1.95, 2.29, s * 1.38, 1.95, 3.08, 0.06, green)
    b(s * 2.2, -1, 3.11, 0.132, 6.72, 0.13, green)
    b(s * 2.186, 0.038, 1.45, 0.463, 0.16, 2.6, green)
    sign(s * 2.186, 0.129, 1.62, 0.39, 0.57, s > 0 ? 'ВХОД' : 'ИҢЕҮ', '#2c4e3b', '#f4e7ca', 0.18)
    b(s * 2.17, -2.07, 1.51, 0.49, 4.31, 2.97, 0xd1d2c8, true)
    glazing(row, s * 1.486, 1.56, 0.872, 2, green, 5, -1.035, 2.53)
    door(s * 0.549, green, 0)
  }
  b(0, -1.91, 3.012, 4.14, 4.21, 0.198, green)
  b(0, 0.35, 0.174, 2.25, 0.78, 0.135, 0xa39e91, true)
  b(0, 1.95, 3.115, 4.47, 0.15, 0.15, green)
  b(0, -2.3, 1.535, 4, 2.41, 3, 0x344c47, true)
  b(0, -0.496, 1.46, 2.2, 1.06, 2.9, 0x235444, true)
  b(0, 0.71, 0.121, 4.57, 3.42, 0.09, 0x99978c)
  sign(0, 2.503, 3.748, 2.49, 0.436, 'ЮРМАТЫ', '#265742')
  sign(0, 2.506, 3.378, 3.63, 0.24, 'РӘХИМ ИТЕГЕҘ   •   ДОБРО ПОЖАЛОВАТЬ', '#763836')
  lampLight(...at(0, 1.49), 3.21, angle, 1.54, 0.14, 0.08)
}
export function yurmaty(path, lamp, cable) {
  const { b, sign } = row
  path(-46.77, -78, -46.77, 57, 4.6, true)
  path(-41.98, -78, -41.98, 57, 4.99)
  for (const [a, b] of [
    [-78, -14.75],
    [-11.25, 50.25],
    [53.75, 57],
  ])
    box(-44.47, (a + b) / 2, 0.076, 0.139, b - a, 0.155, 0xc3bbaa)
  for (const y of [-13, 52])
    for (let i = 0; i < 5; i++) box(-40 - i * 0.93, y, 0.069, 0.5, 3.45, 0.016, 0xece7d7)
  for (let i = 0; i < 77; i++) box(-46.53, -77 + i * 1.74, 0.102, 4.02, 0.016, 0.005, 0xa09889)
  for (let i = -12; i <= 13; i++) if (i) pavilion(i)
  entrance()
  footprints.push([-52.88, -77.8, 5.51, 124.8, 'Юрматы', '#yurmaty'])
  // Только видимая с бульвара верхняя полоса корпуса за павильонами.
  b(-17, -6.69, 3.03, 32, 4.4, 6.06, 0xb4b4af)
  b(-17, -4.47, 3.757, 32, 0.058, 0.5, 0xdf5d25)
  b(-17, -4.462, 5.64, 32, 0.063, 0.862, 0x283340)
  sign(-15, -4.411, 5.64, 11.31, 0.77, 'CARBAZAR   АВТОРЫНОК', '#d9e3eb')
  sign(-6.3, -4.41, 5.62, 5.6, 0.59, 'Инициативная 10/1', '#e6e5e3')
  for (let j = 0; j < 7; j++) glazing(row, -3 - j * 4.52, 3.66, 2.79, 4, cream, 2, -4.39, 1.12)
  for (const [y, color, style, a] of [
    [-43, 0xa7a59a, 'vaz2107', 0.22],
    [-30, 0x35608a, 'gazelle', -0.04],
    [-23, 0x713938, 'vaz2110', 0.26],
    [6.7, 0xefefe7, 'volga', -0.23],
    [12, 0x415061, 'granta', 0.15],
    [24, 0x426149, 'defender', -0.19],
    [36, 0x823e3f, 'vaz2107', 0.22],
    [43, 0xb9c6c7, 'lanos', -0.21],
  ])
    parkedCar(-42, y, color, style, PI / 2 + a)
  const posts = [-51, -18.45, 16, 48]
  for (const [i, y] of posts.entries()) {
    lamp(-44.24, y, angle)
    if (i) cable(-44.24, posts[i - 1], -44.24, y)
  }
}
