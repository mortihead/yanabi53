import * as T from 'three'
import { PI, block, cyl, footprints, frame, instance, shadow, wall } from './world.js'
import { glazing, compressor, storefront, streetWall } from './frontage.js'
import { cornerEnd, annexEnd } from './yardFacade.js'
import { wingWest, annexFront, pharmacyFront } from './layout53.js'

const white = 0xf5f2e4
const pharmacyEnd = -5
const east = 7
const radius = 1.3

// Пристройка огибает жилое крыло. На плане две части не перекрывают дом.
function footprint(left, top, right, bottom) {
  footprints.push([left, top, right - left, bottom - top, '', '#yanabi-south'])
  block((left + right) / 2, (top + bottom) / 2, right - left, bottom - top)
}

function shell(overhang, base, depth, color) {
  // После поворота плоскости XY в XZ южному направлению соответствует -Y.
  const contour = new T.Shape()
  const west = annexFront - overhang,
    right = east + overhang,
    south = annexEnd + overhang
  contour.moveTo(west, -streetWall)
  contour.lineTo(wingWest, -streetWall)
  contour.lineTo(wingWest, -cornerEnd)
  contour.lineTo(right, -cornerEnd)
  contour.lineTo(right, radius - annexEnd)
  contour.quadraticCurveTo(right, -south, east - radius, -south)
  contour.lineTo(annexFront + radius, -south)
  contour.quadraticCurveTo(west, -south, west, radius - annexEnd)
  extrude(contour, base, depth, color)
}

function extrude(contour, base, depth, color) {
  contour.closePath()
  const shape = new T.ExtrudeGeometry(contour, { depth, bevelEnabled: false, curveSegments: 8 })
  instance(shape, wall, color, 0, 0, base, 1, 1, 1, 0, -PI / 2)
}

// У аптеки скруглены два угла, обращённые к тротуару.
function pharmacyShell(base, depth, color, extra = 0) {
  const shape = new T.Shape()
  const west = pharmacyFront - extra,
    north = -storefront + extra,
    south = -pharmacyEnd - extra
  const r = 1.1 + extra
  shape.moveTo(annexFront, north)
  shape.lineTo(west + r, north)
  shape.quadraticCurveTo(west, north, west, north - r)
  shape.lineTo(west, south + r)
  shape.quadraticCurveTo(west, south, west + r, south)
  shape.lineTo(annexFront, south)
  extrude(shape, base, depth, color)
}

function pharmacy() {
  const width = annexFront - pharmacyFront
  const side = frame(pharmacyFront, (storefront + pharmacyEnd) / 2, PI / 2)
  const { sign } = side
  footprint(pharmacyFront, storefront, annexFront, pharmacyEnd)
  pharmacyShell(0, 0.72, 0x804d3f, 0.08)
  pharmacyShell(0.72, 3.4, 0xdc876d)
  pharmacyShell(3, 0.91, white, 0.1)
  pharmacyShell(4.12, 0.16, 0x694e54, 0.19)
  sign(-3.92, 0.13, 3.42, 4.93, 0.78, 'АПТЕКА', '#bd5644')
  sign(2.69, 0.13, 3.42, 7.61, 0.78, '✚ ЭКОНА  АПТЕКА', '#007b48')
  for (const u of [-5.47, -1.96, 1.94, 5.5]) glazing(side, u, 1.83, 1.78, 3, white, 2, 0.07, 2.06, true)
  const end = frame(pharmacyFront, pharmacyEnd)
  end.sign(3.21, 0.13, 3.42, 3.96, 0.76, 'АПТЕКА', '#007448')
  glazing(end, 2.37, 1.81, 0.65, 1, white, 2, 0.07, 2, true)
  glazing(end, 4.92, 1.44, 1.48, 2, white, 3, 0.07, 2.73, true)
  for (const z of [1.73, 2.39]) compressor(end, 3.48, z, 0.02)

  // Стык с аптекой со стороны Железнодорожного переулка.
  const join = -10.56
  const north = frame(pharmacyFront, storefront, PI)
  footprint(annexFront, storefront, join, streetWall)
  const span = join - annexFront,
    depth = streetWall - storefront
  north.b(-width - span / 2, -depth / 2, 2.06, span, depth, 4.12, 0xe49373)
  north.b(-width - span / 2, -depth / 2, 4.173, span, depth + 0.45, 0.133, 0x494544)
  north.b(-width - span / 2, 0.08, 3.51, span, 0.21, 0.97, white)
  north.sign(-(width + span + 1.1) / 2, 0.2, 3.51, width + span - 1.44, 0.85, 'АПТЕКА   ✚   ЭКОНА', '#007448')
  for (const u of [-2.15, -4.8, -8]) glazing(north, u, 1.82, 1.83, 3, white, 2, 0.07, 2.02, true)
}

export function annex53() {
  footprint(annexFront, streetWall, wingWest, cornerEnd)
  footprint(annexFront, cornerEnd, east, annexEnd)
  shell(0, 0, 4.15, 0xddd3c0)
  shell(0.13, 4.15, 0.16, 0x48474a)
  // Две вентиляционные трубы на низкой кровле со стороны проезда.
  for (const x of [-8.7, 1.1]) {
    cyl(x, 20.36, 4.52, 0.34, 0.47, 0x82645b)
    cyl(x, 20.36, 4.77, 0.43, 0.08, 0x67463f)
  }
  pharmacy()
  const face = frame(annexFront, 0, PI / 2)
  const { b, sign } = face
  b(-1, 0.04, 2.07, 8, 0.12, 4.14, 0xe3e1db)
  for (let i = 0; i < 64; i++) b(pharmacyEnd + 0.06 + i * 0.125, 0.116, 2.09, 0.025, 0.044, 4.1, 0xcac9c4)
  glazing(face, -2.1, 1.67, 4.34, 6, white, 1, 0.19, 1.94, true)
  glazing(face, 1.04, 1.38, 1.54, 2, white, 4, 0.19, 2.64, true)
  b(-1.22, 0.91, 2.96, 6.12, 1.86, 0.13, white, false, 0.14)
  for (let u = 3; u < annexEnd - radius; u += 0.86) b(u, 0.01, 2.08, 0.018, 0.025, 4.1, 0xb6ac9c)
  for (const u of [4.63, 9.24, 13.85]) {
    b(u, 0.028, 0.77, 3.26, 0.076, 1.52, 0xdedbd0)
    glazing(face, u, 2.39, 3.26, 4, white, 1, 0.07, 1.83, true)
  }
  b(12.1, 0.04, 3.34, 18.2, 0.052, 0.035, 0x9b9180)
  sign(17.91, 0.06, 3.03, 4.14, 0.62, 'УЛ. Т. ЯНАБИ', '#154984')
  sign(20.64, 0.06, 3.05, 1.16, 1.16, '53', '#164991', undefined, 0.92)
  b(20.64, 0.06, 2.45, 1.16, 0.04, 0.08, 0x154684)
  const end = frame(0, annexEnd)
  for (let x = annexFront + radius; x <= east - radius; x += 1.17)
    end.b(x, 0.015, 2.08, 0.019, 0.036, 4.1, 0xa9a190)
  for (const [x, w] of [
    [-11.2, 1.4],
    [-7.6, 1.4],
    [-3.4, 3.13],
    [1.68, 1.7],
  ]) {
    end.b(x, 0.045, 2.49, w, 0.094, 1.78, 0x797265)
    for (let i = 0; i < 12; i++) end.b(x, 0.106, 1.69 + i * 0.144, w - 0.06, 0.028, 0.118, 0xcac0ac)
  }
  end.b(4.44, 0.07, 1.28, 1.5, 0.15, 2.5, 0x8c8981)
  shadow(annexFront, 8, 31, 3, PI / 2)
  shadow(-3.6, annexEnd, 23, 3)
}
