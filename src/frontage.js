import { panelWall } from './openings.js'
import { PI, block, frame, pane, footprints, shadow, canvas, plaque } from './world.js'

// Координаты отсчитываются от середины фасада слева направо при взгляде с бульвара.
const ivory = 0xe7dabe,
  joint = 0xb5aa94,
  wood = 0x745440,
  pvc = 0xe7e6dc
const leftFrames = [pvc, wood, wood, pvc, pvc, 0xc3c6c1, pvc, null]
const rightFrames = [pvc, pvc, 0x9a9d94, pvc, pvc, 0xc1c4bc, 0x9d8a76, pvc]
const narrowFrames = [wood, wood, pvc, wood, pvc, wood, pvc, pvc]
const glass = [0x526576, 0x6e7c86, 0x3e505c, 0x778490, 0x566879, 0x889396, 0x576777, 0x879299]

export function glazing(face, u, z, width, count, trim, row, depth, height, transom = false) {
  const { b, at, angle } = face
  b(u, depth, z, width, 0.07, height, trim)
  // Лицевые кромки рам закрывают края стекла и при взгляде вдоль фасада.
  const span = (width - 0.065) / count
  for (let i = 0; i <= count; i++) b(u + (i - count / 2) * span, depth + 0.052, z, 0.065, 0.053, height, trim)
  for (const s of [-1, 1]) b(u, depth + 0.052, z + s * (height / 2 - 0.03), width, 0.053, 0.06, trim)
  for (let i = 0; i < count; i++) {
    const x = u + (i - (count - 1) / 2) * span
    const color = glass[(row + (i % 3 === 1 ? 2 : 0)) % glass.length]
    pane(...at(x, depth + 0.045), angle, (span - 0.065) * (face.widthScale ?? 1), height - 0.12, z, color)
    if (transom) b(x, depth + 0.07, z + 0.34, span, 0.045, 0.047, trim)
  }
  b(u, depth + 0.064, z - height / 2, width + 0.045, 0.19, 0.055, 0x726f66)
}

export function compressor({ b, line }, u, z, depth) {
  b(u, depth + 0.2, z, 0.79, 0.4, 0.52, 0xcac6b9)
  b(u - 0.1, depth + 0.412, z, 0.405, 0.034, 0.405, 0x494e4e)
  for (let i = -2; i <= 2; i++) b(u - 0.1, depth + 0.439, z + i * 0.072, 0.405, 0.022, 0.013, 0xbfbdb1)
  for (let side of [-0.26, 0.26])
    line(u + side, depth, z - 0.29, u + side, depth + 0.4, z - 0.29, 0.046, 0x625e55)
}

// У каждой лоджии свой парапет. Крайние простенки и центральная стена выступают перед рамами.
function loggia(face, u, width, z, row, trim, count) {
  const { b } = face
  b(u, 0.33, z - 1.54, width, 0.61, 1.24, ivory)
  b(u, 0.38, z - 0.93, width, 0.59, 0.07, 0x88816f)
  b(u, 0.35, z + 0.99, width, 0.71, 0.12, 0x978e7c)
  const panels = width > 4 ? 4 : 2
  for (let i = 1; i < panels; i++)
    b(u + width * (i / panels - 0.5), 0.643, z - 1.55, 0.022, 0.02, 1.14, joint)
  if (trim === null) {
    b(u, 0.04, z, width, 0.08, 1.86, 0x496b60)
    glazing(face, u - 0.6, z - 0.25, 2.1, 2, wood, row, 0.123, 1.34)
    b(u + width / 2 - 1.07, 0.44, z - 0.32, 1.91, 0.042, 1.02, 0xdedbcf)
    b(u + width / 2 - 1.07, 0.44, z + 0.206, 2.03, 0.049, 0.043, 0x625d51)
    return
  }
  glazing(face, u, z, width, count, trim, row, 0.49, 1.86, trim === wood || (row === 2 && u > 0))
}

export function boulevardFacade(face, height, pitch, residentialFloors) {
  const { b, line } = face
  const sill = 5.38
  const top = sill + (residentialFloors - 1) * pitch + 1.04
  const centralWindows = []
  for (const [left, right] of [
    [-13, -12.4],
    [-5.9, 2.04],
    [8.62, 9.28],
    [12.41, 13],
  ]) {
    if (left !== -5.9) b((left + right) / 2, 0.35, (top + 4.15) / 2, right - left, 0.7, top - 4.15, ivory)
    for (let i = 0; i < residentialFloors; i++)
      b((left + right) / 2, 0.708, sill + i * pitch - 0.82, right - left, 0.02, 0.027, joint)
  }
  b(0, 0.35, (height + top) / 2, 26, 0.7, height - top, ivory)
  b(0, 0.36, height + 0.085, 26.01, 0.92, 0.17, 0x424953)
  b(0, 0.713, top + 1, 26, 0.015, 0.029, joint)
  for (let i = 0; i < 16; i++) {
    const u = -12.2 + i * 1.63
    b(u, 0.71, (height + top) / 2, 0.02, 0.019, height - top, joint)
    if (u > -5.9 && u < 2.04 && Math.abs(u + 3.62) > 0.72 && Math.abs(u + 0.32) > 0.72)
      b(u, 0.711, (top + 4.15) / 2, 0.019, 0.018, top - 4.15, joint)
  }
  for (let row = 0; row < residentialFloors; row++) {
    const z = sill + row * pitch
    loggia(face, -9.15, 6.5, z, row, leftFrames[row], row === 4 ? 8 : 7)
    for (const u of [-3.62, -0.32]) {
      centralWindows.push([u, z - 0.026, 1.34, 1.54])
      glazing(face, u, z - 0.026, 1.34, 2, pvc, row, 0.46, 1.54)
    }
    if (row === 0) {
      panelWall(face, 2.04, 8.62, 4.15, z + 1.04, 0.7, 0.7, 0xc3b7a4, [[5.33, z, 5.01, 1.83]])
      glazing(face, 5.33, z, 5.01, 6, pvc, row, 0.49, 1.83)
      b(5.33, 1.04, z + 1.03, 6.99, 1.09, 0.12, pvc, false, 0.18)
    } else {
      loggia(face, 5.33, 6.58, z, row, rightFrames[row], row === 2 ? 10 : 7)
    }
    loggia(face, 10.845, 3.13, z, row, narrowFrames[row], 4)
  }
  panelWall(face, -5.9, 2.04, 4.15, top, 0.7, 0.7, ivory, centralWindows)
  for (const [row, u] of [
    [0, -2.7],
    [2, 3.87],
    [3, -11.33],
    [3, -3.45],
    [3, -0.88],
    [3, 7.87],
    [4, -0.23],
    [4, 12.06],
    [5, -0.83],
    [5, 7.86],
    [6, -10.2],
    [6, 8.06],
  ]) {
    const z = sill + row * pitch - 1.12
    const central = u > -5.9 && u < 2.04
    compressor(face, u, z, central ? 0.72 : 0.64)
    if (central) {
      const edge = u + (u < -2 ? 0.89 : 1.04)
      line(u, 0.77, z, edge, 0.77, z + 0.14, 0.034, 0x746e63)
      line(edge, 0.77, z + 0.14, edge + 0.31, 0.77, z + 1.46, 0.034, 0x746e63)
    }
  }
}

// Обе секции выходят на переулок одной стеной. Ось вдоль неё направлена к бульвару.
function railwayFrame(mirror) {
  if (!mirror) return frame(0, -17.5, PI)
  // У дома 53/2 повторяется тот же рисунок, зеркально относительно вставки.
  const scale = 60 / 70.5
  const f = frame(92 + 66 * scale, -17, PI)
  return {
    angle: PI,
    widthScale: scale,
    at: (u, v) => f.at(-u * scale, v),
    b: (u, v, z, w, ...rest) => f.b(-u * scale, v, z, w * scale, ...rest),
    line: (u, v, z, x, ...rest) => f.line(-u * scale, v, z, -x * scale, ...rest),
  }
}
export function railwayFacade(floors, pitch, height, mirror = false) {
  const face = railwayFrame(mirror)
  const { b, line } = face
  const first = 5.38,
    top = first + (floors - 1) * pitch + 1.04
  const edge = -4.5
  const end = 66
  const centre = -(edge + end) / 2
  // Глухой торец у аптеки и выступ следующей секции.
  if (!mirror) {
    b(7.1, 0.035, height / 2, 5.24, 0.1, height, ivory)
    for (let i = 0; i < 4; i++) b(5.1 + i * 1.35, 0.098, height / 2, 0.017, 0.032, height, joint)
    for (let i = 0; i < 18; i++) b(7.1, 0.098, 4.4 + i * 1.41, 5.2, 0.03, 0.021, joint)
    compressor(face, 7.9, 11.44, 0.13)
    line(7.9, 0.128, 11.44, 9.69, 0.128, 11.44, 0.034, 0x867a67)
  }
  b(centre, 0.35, (height + top) / 2, end - edge, 0.72, height - top, ivory)
  b(centre, 0.49, height + 0.085, end - edge + 0.17, 0.86, 0.17, 0x424953)
  for (let x = edge + 1; x < end; x += 3.2) b(-x, 0.728, height - 0.95, 0.135, 0.04, 0.22, 0x5c5549)

  // За тремя лоджиями у угла повторяются группы окон между парными лоджиями.
  const bays = [
    [-1.85, 4.34],
    [1.94, 2.56],
    [4.76, 2.54],
  ]
  // Крайняя секция 53 заканчивается одной лоджией у самого торца.
  // Освободившаяся ширина распределена между окнами квартир и лестницы.
  const cornerWidth = 3.2
  const cornerCentre = end - 0.55 - cornerWidth / 2
  const regular = [
    [1.14, 1.7, 2],
    [3.32, 1.08, 1],
    [5.49, 1.06, 1],
    [10.13, 1.08, 1],
    [12.32, 1.7, 2],
  ]
  const corner = [
    [1.22, 1.85, 3],
    [3.62, 1.12, 2],
    [5.99, 1.26, 2],
    [10.72, 1.18, 2],
    [13.17, 2.18, 3],
  ]
  const groups = []
  for (let i = 0; i < 3; i++) {
    const start = 6.4 + i * 19.86
    if (i === 2 && !mirror) {
      bays.push([cornerCentre, cornerWidth])
      groups.push({ start, windows: corner, stair: 8.36 })
    } else {
      bays.push([start + 15.03, 2.86], [start + 18.19, 2.86])
      groups.push({ start, windows: regular, stair: 7.86 })
    }
  }
  const openings = []
  for (let row = 0; row < floors; row++) {
    const z = first + pitch * row
    bays.forEach(([x, width], i) => {
      const open = i === 0 && row === 3
      const old = (i === 2 && row === 7) || (row === 1 && i === 4) || (row === 4 && i === 3)
      loggia(face, -x, width, z, row, open ? null : old ? wood : pvc, i === 0 ? 6 : 4)
    })
    for (const [i, { start, windows, stair }] of groups.entries()) {
      windows.forEach(([dx, w, count], index) => {
        const u = -(start + dx)
        const h = index === 2 ? 0.91 : 1.55
        openings.push([u, z - 0.024, w, h])
        glazing(face, u, z - 0.024, w, count, i === 1 && row === 3 ? wood : pvc, row, 0.455, h)
      })
      if (row === 0) continue
      const u = -(start + stair)
      const h = windows === corner ? 0.8 : 1.02
      openings.push([u, z - pitch / 2, 1.18, h])
      glazing(face, u, z - pitch / 2, 1.18, 2, 0xaa9e86, row, 0.455, h)
    }
  }
  if (!mirror) {
    // Веерная решётка над крышей пристройки.
    for (let i = -8; i <= 8; i++) {
      const a = (i * PI) / 16,
        r = Math.min(1.54 / Math.abs(Math.sin(a)), 1.76 / Math.cos(a))
      line(
        -cornerCentre,
        0.611,
        first - 0.9,
        -cornerCentre + r * Math.sin(a),
        0.611,
        first - 0.9 + r * Math.cos(a),
        0.025,
        0x897862,
      )
    }
  }
  let cursor = edge
  for (const [x, w] of [...bays, [end, 0]]) {
    const limit = x - w / 2
    const width = limit - cursor,
      mid = -(cursor + limit) / 2
    const windows = openings.filter(([u]) => -u > cursor && -u < limit)
    panelWall(face, -limit, -cursor, 4.15, top, 0.7, 0.7, ivory, windows)
    for (let i = 0; i < floors; i++) {
      // Каждая линия проходит между соседними проёмами и лестничными окнами.
      b(mid, 0.708, first + i * pitch - 0.9, width, 0.019, 0.027, joint)
      b(mid, 0.708, first + i * pitch + 0.92, width, 0.018, 0.016, 0xc9bca5)
    }
    for (let k = cursor + 1.54; k < limit; k += 1.54) {
      if (windows.some(([u, , size]) => Math.abs(k + u) < size / 2 + 0.02)) continue
      b(-k, 0.711, (top + 4.15) / 2, 0.019, 0.018, top - 4.15, joint)
    }
    cursor = x + w / 2
  }
  for (const [x, row] of [
    [7.24, 7],
    [7.38, 5],
    [18.52, 4],
    [19.9, 7],
    [25.19, 2],
    [38.8, 7],
    [39.1, 4],
    ...(mirror
      ? [
          [54, 2],
          [58.97, 6],
        ]
      : [
          [59.95, 1],
          [59.82, 7],
        ]),
  ]) {
    compressor(face, -x, first + pitch * row - 1.11, 0.72)
    line(
      -x,
      0.78,
      first + pitch * row - 1.1,
      -x + (mirror || x < 59 ? 0.99 : -1.61),
      0.78,
      first + pitch * row + 0.33,
      0.037,
      0x6c6459,
    )
  }
}

const streetWall = -17.5
const storefront = streetWall - 2.94
const groceryDoor = 1.47
const stripeDoor = -2.74
const stairDepth = 1.33
export function shopElevation(x, y) {
  const v = storefront - y
  if (v < 0 || v > stairDepth) return 0
  if (Math.abs(x - stripeDoor) < 1.17 || Math.abs(x - groceryDoor) < 1.24) return 0.64 * (1 - v / stairDepth)
  return 0
}

function stairway(face, u, stripes) {
  const { b, line } = face
  for (let i = 0; i < 5; i++) {
    const h = (5 - i) * 0.128
    b(u, 0.13 + i * 0.265, h / 2, 2.4, 0.267, h, stripes ? 0x2b2828 : 0x757474)
    b(u, 0.261 + i * 0.265, h, 2.4, 0.043, 0.033, stripes ? 0x564f42 : 0xaba8a1)
  }
  for (const s of [-1, 1]) {
    const x = u + s * 1.25
    if (stripes) b(x, 0.64, 0.525, 0.16, 1.31, 1.05, 0xefaf2b, true)
    else {
      b(x, 0.08, 1.04, 0.046, 0.048, 1.19, 0x646e6a)
      b(x, 1.28, 0.53, 0.046, 0.048, 0.96, 0x646e6a, true)
      line(x, 0.08, 1.624, x, 1.28, 1.01, 0.058, 0x737872)
      for (let j = 1; j <= 7; j++) b(x, 0.08 + j * 0.15, 1.09 - j * 0.077, 0.026, 0.026, 0.98, 0x858680)
    }
  }
}

function groceryBadge(face) {
  const map = canvas(256, 256, (p) => {
    p.fillStyle = 'white'
    p.beginPath()
    p.arc(128, 128, 126, 0, PI * 2)
    p.fill()
    p.fillStyle = '#d62125'
    p.beginPath()
    p.arc(128, 128, 115, 0, PI * 2)
    p.fill()
    p.fillStyle = 'white'
    p.font = 'italic 900 222px Arial'
    p.textAlign = 'center'
    p.fillText('5', 123, 206)
    p.fillStyle = '#218949'
    p.beginPath()
    p.ellipse(167, 45, 46, 16, -0.32, 0, PI * 2)
    p.fill()
  })
  plaque(...face.at(-0.15, 0.42), 3.68, face.angle, 1.01, 1.01, map)
}

// Корпус от аптеки до конца витрин выступает за плоскость жилой части.
// Положение стен, ступеней и границы мини-карты привязано к одной линии.
export function railwayShops() {
  const shop = frame(0, storefront, PI)
  const { b: out, sign: label } = shop
  const depth = streetWall - storefront
  footprints.push([-10.54, storefront, 42.64, depth, ''])
  out(-10.78, -depth / 2, 4.173, 42.86, depth + 0.45, 0.133, 0x494544)
  out(-10.78, 0.184, 4.097, 42.81, 0.213, 0.148, 0x574e44)
  out(7.5, -depth / 2, 2.06, 6.12, depth, 4.12, 0xe49373, true)
  out(7.5, 0.04, 0.35, 6.12, 0.13, 0.69, 0x754639)
  out(7.5, 0.08, 3.51, 6.21, 0.21, 0.97, pvc)
  label(7.5, 0.201, 3.52, 6, 0.86, 'ЭКОНА  ДАРЫУХАНА', '#007448')
  out(6.24, 0.099, 1.67, 2.56, 0.156, 2.25, 0x166446)
  out(6.24, 0.193, 1.88, 2.57, 0.076, 0.326, 0xcf492a)
  glazing(shop, 6.24, 1.185, 1.38, 2, pvc, 1, 0.26, 2.19, true)
  label(6.24, 0.229, 2.557, 1.84, 0.377, 'АПТЕКА', 'white', '#124d32')
  glazing(shop, 9, 1.85, 1.12, 2, pvc, 1, 0.063, 1.79, true)
  out(6.26, 0.68, 2.91, 2.86, 1.43, 0.13, 0x493733, false, 0.142)
  out(7.76, 0.36, 2.916, 0.183, 0.22, 0.609, 0x16a154)
  out(7.76, 0.36, 2.916, 0.599, 0.221, 0.183, 0x16a154)
  out(2.74, -depth / 2, 2.06, 3.4, depth, 4.12, 0x272728, true)
  for (let i = 0; i < 9; i++) out(1.23 + i * 0.378, 0.004, 2.09, 0.215, 0.024, 4.05, 0xf4bc24)
  glazing(shop, -stripeDoor, 1.693, 1.89, 2, 0x35312c, 1, 0.147, 2.186, true)
  out(2.74, 0.679, 2.958, 2.86, 1.46, 0.116, 0xf4bd22, false, 0.109)
  stairway(shop, -stripeDoor, true)
  out(-15.53, -depth / 2, 2.06, 33.14, depth, 4.12, 0xaaa9a1, true)
  out(-15.53, 0.036, 0.31, 33.14, 0.087, 0.62, 0x595651)
  for (let i = 0; i < 25; i++) out(-i * 1.31, 0.014, 2.01, 0.018, 0.034, 3.95, 0x787970)
  out(-15.53, 0.137, 3.59, 33.2, 0.51, 1.1, 0x08833e)
  label(-5.3, 0.403, 3.6, 6, 0.81, 'Пятёрочка', 'white')
  groceryBadge(shop)
  label(-24, 0.403, 3.58, 6.6, 0.77, 'продукты', 'white')
  for (let x = 6; x < 31; x += 4.5) glazing(shop, -x, 1.91, 3.49, 5, pvc, 2, 0.07, 1.86, true)
  glazing(shop, -groceryDoor, 1.84, 2.49, 3, pvc, 0, 0.108, 2.42, true)
  stairway(shop, -groceryDoor, false)
  shadow(10.78, storefront, 52, 2.4)
  // Витрины за Пятёрочкой продолжают общую линию выступа.
  footprints.push([32.1, storefront, 16.9, depth, ''])
  out(-40.55, -depth / 2, 2.06, 16.9, depth, 4.12, 0xb7b2a7, true)
  out(-40.55, -depth / 2, 4.173, 16.9, depth + 0.34, 0.133, 0x494544)
  for (let i = 0; i < 2; i++) {
    const u = -36.325 - i * 8.45
    out(u, 0.146, 3.59, 8.45, 0.34, 0.91, i === 0 ? 0x29855e : 0x27343c)
    glazing(shop, u + 1.31, 1.93, 4.75, 6, pvc, 2, 0.08, 1.88, true)
    glazing(shop, u - 2.55, 1.54, 1.76, 2, pvc, 1, 0.08, 2.92, true)
    out(u - 2.55, 0.65, 3.13, 2.97, 1.32, 0.135, 0x4a4947)
  }
  label(-36.325, 0.335, 3.56, 6.9, 0.71, '✚  ВИТА ЭКСПРЕСС', 'white')
  cornerShops()
}

export const cornerShopFront = -21.85

function cornerShops() {
  const depth = streetWall - cornerShopFront
  const width = 17,
    height = 4.18,
    skin = 0.31
  const grey = 0x9a9998,
    trim = 0x414244
  const face = frame(66, cornerShopFront, PI)
  const { b, sign } = face
  const end = frame(66, streetWall, -PI / 2)
  footprints.push([66 - width, cornerShopFront, width, depth, ''])
  block(...face.at(width / 2, -depth / 2), width, depth)
  // Общий объём с двумя разными фасадами. Узкие окна смотрят на переулок,
  // ворота в торце обращены к проезду через 53/1.
  b((width + skin) / 2, -(depth + skin) / 2, height / 2, width - skin, depth - skin, height, grey)
  const openings = []
  for (let i = 0; i < 7; i++) {
    const u = 2.58 + i * 2.18
    openings.push([u, 2.05, 0.54, 2.35])
    glazing(face, u, 2.05, 0.54, 1, 0x464342, i % 3, -0.235, 2.35, true)
    for (const dx of [-0.14, 0, 0.14]) b(u + dx, -0.057, 2.05, 0.018, 0.026, 2.35, trim)
    for (const z of [1.01, 2.41, 3.09]) b(u, -0.055, z, 0.54, 0.035, 0.025, trim)
  }
  panelWall(face, 0, width, 0, height, 0, skin, grey, openings)
  b(width / 2, 0.017, 0.127, width, 0.048, 0.253, 0x797977)
  b(width / 2, -depth / 2, height + 0.067, width + 0.2, depth + 0.19, 0.138, trim)
  b(width / 2, -depth / 2, height + 0.142, width + 0.12, depth + 0.12, 0.028, 0x727274)
  sign(1.12, 0.025, 2.86, 1.48, 0.29, 'БУЛ. Т. ЯНАБИ', 'white', '#2663a2')
  sign(1.12, 0.027, 2.41, 0.57, 0.53, '53', 'white', '#2663a2', 0.9)
  b(1.98, 0.089, 3.39, 0.22, 0.21, 0.091, 0xd1d0c8)
  const gate = 1.98
  panelWall(end, 0, depth - skin, 0, height, 0, skin, grey, [[gate, 1.55, 2.77, 3.1]])
  end.b(gate, -0.26, 1.55, 2.77, 0.066, 3.1, 0x393430)
  for (let i = 0; i < 24; i++) end.b(gate, -0.213, 0.065 + i * 0.128, 2.65, 0.035, 0.113, 0x504843)
  for (const s of [-1, 1]) end.b(gate + s * 1.35, -0.131, 1.55, 0.07, 0.155, 3.1, trim)
  shadow(57.5, cornerShopFront, 20, 2)
  shadow(66, streetWall - depth / 2, depth * 1.5, 2, PI / 2)
}

export function easternShops() {
  const f = frame(122, -17, PI)
  f.b(0, 0.39, 2.06, 60, 0.86, 4.12, 0xaaa9a1, true)
  f.b(0, 0.83, 0.31, 60, 0.09, 0.62, 0x595651)
  for (let i = 0; i < 6; i++) {
    const u = i * 10 - 25
    f.b(u, 0.96, 3.59, 10, 0.51, 1.1, [0x777369, 0x29855e, 0x27343c][i % 3])
    glazing(f, u - 0.6, 1.92, 4.21, 6, pvc, 2, 0.91, 1.87, true)
    glazing(f, u + 3.1, 1.55, 1.74, 2, pvc, 1, 0.91, 2.94, true)
    f.b(u + 3.1, 1.52, 3.07, 2.95, 1.42, 0.12, 0x4a4947)
  }
}
