import { PI, box, frame, shadow, footprints, wall, rand, canvas, plaque, cyl } from './world.js'

const steel = 0x585956
const warning = canvas(128, 112, (p) => {
  p.beginPath()
  p.moveTo(64, 5)
  p.lineTo(123, 106)
  p.lineTo(5, 106)
  p.closePath()
  p.fillStyle = '#f7d352'
  p.fill()
  p.lineWidth = 6
  p.stroke()
  p.beginPath()
  p.moveTo(70, 28)
  for (const [x, y] of [
    [46, 69],
    [68, 63],
    [58, 93],
    [86, 51],
    [61, 58],
    [80, 28],
  ])
    p.lineTo(x, y)
  p.fillStyle = '#2f2c20'
  p.fill()
})

function vents({ b }, u, z, width, n) {
  b(u, 0.05, z, width, 0.09, n * 0.063 + 0.08, steel)
  for (let i = 0; i < n; i++)
    b(u, 0.112, z + (i - (n - 1) / 2) * 0.063, width - 0.06, 0.063, 0.045, 0x93948e, false, 0.28)
}

function door(face, u, width, double, color) {
  const { b, at, angle } = face
  b(u, 0.037, 1.25, width + 0.08, 0.086, 2.24, 0x454644)
  const w = double ? width / 2 : width
  for (const s of double ? [-1, 1] : [1]) {
    const center = double ? u + (s * w) / 2 : u
    b(center, 0.088, 1.24, w - 0.022, 0.05, 2.16, color)
    for (const z of [0.48, 1.95]) b(center + s * (w / 2 - 0.022), 0.132, z, 0.051, 0.056, 0.177, steel)
    b(center - s * (w / 2 - 0.13), 0.154, 1.14, 0.043, 0.09, 0.204, 0x393735)
    for (let i = 0; i < 5; i++) b(center, 0.12, 0.32 + i * 0.05, w * 0.71, 0.033, 0.021, steel)
    plaque(...at(center, 0.12), 1.8, angle, 0.29, 0.26, warning)
    for (let i = 0; i < 8; i++)
      b(
        center + (rand() - 0.5) * w * 0.87,
        0.116,
        0.22 + rand() * 1.97,
        0.016 + rand() * 0.05,
        0.01,
        0.016 + rand() * 0.046,
        0x99978c,
      )
  }
}

// У школы кровля ступенчатая. Во дворе дома 49 над дверями лежит общая бетонная плита.
export function substation(x, y, school, at47 = false) {
  const w = at47 ? 10.6 : school ? 8.2 : 7.2,
    d = at47 ? 6.8 : school ? 4.8 : 4.6,
    a = school ? PI : -PI / 2
  const body = frame(x, y, a)
  const width = school ? w : d,
    depth = school ? d : w
  footprints.push([
    x - width / 2,
    y - depth / 2,
    width,
    depth,
    at47 ? '47Д' : '',
    at47 ? '#47d' : school ? '#parking68' : '#yard49',
  ])
  box(x, y, 1.88, width, depth, 3.76, at47 ? 0xd5c4a6 : school ? 0xc1c4c0 : 0xe2dfd7, 0, true, wall)
  body.b(0, 0, 0.165, w + 0.09, d + 0.09, 0.33, 0x89857a)
  shadow(x, y, width * 1.65, depth * 1.62)
  if (school) {
    body.b(0, 0, 3.84, w + 0.22, d + 0.22, 0.19, steel)
    body.b(0, 1.18, 4, w + 0.28, 2.77, 0.27, 0xa7a8a2)
    body.b(0, 1.18, 4.14, w + 0.33, 2.82, 0.066, 0x656861)
  } else {
    body.b(0, 0, 3.83, w + 0.56, d + 0.56, 0.29, 0xada99d)
    body.b(0, 0, 4, w + 0.59, d + 0.59, 0.066, 0x64645b)
  }
  for (const s of [-1, 1]) {
    const front = frame(...body.at(0, (s * d) / 2), a + (s < 0 ? PI : 0))
    const end = frame(...body.at((s * w) / 2, 0), a - (s * PI) / 2)
    for (const [f, l] of [
      [front, w],
      [end, d],
    ]) {
      for (let j = 1; j < 4; j++) f.b(l * (j / 4 - 0.5), 0.004, 1.95, 0.018, 0.012, 3.48, 0x98948c)
      for (let i = 0; i < 19; i++) {
        const h = 0.09 + rand() * 0.56
        f.b(
          (rand() - 0.5) * l,
          0.009,
          3.68 - h / 2,
          rand() * 0.072 + 0.012,
          0.013,
          h,
          i % 3 ? 0xb7b2a7 : 0xa69c87,
        )
      }
    }
    if (at47) {
      if (s < 0) continue
      door(front, -3.94, 1.88, true, 0x848582)
      vents(front, -3.94, 3, 1.96, 18)
      vents(front, -3.94, 0.45, 1.92, 7)
      door(front, -1.08, 1.03, false, 0x858688)
      door(front, 2.69, 1.86, true, 0x777979)
      front.sign(3.14, 0.126, 1.43, 0.59, 0.21, 'ТП-1274', '#292d30', '#777979')
      front.sign(4.62, 0.03, 2.61, 0.74, 0.39, '47Д', 'white', '#245482')
    } else if (school) {
      for (const u of [-2.7, -1.34, 0.02, 1.38, 2.74]) door(front, u, 1.24, false, 0xb6bbb7)
      vents(end, 1.12, 3, 1.55, 17)
      vents(end, 1.12, 0.73, 1.55, 9)
      end.b(-0.4, 0.15, 1.48, 0.67, 0.31, 1.13, 0x787c77)
      plaque(...end.at(-0.4, 0.314), 1.72, end.angle, 0.27, 0.24, warning)
      end.b(-0.4, 0.05, 2.98, 0.061, 0.083, 1.92, steel)
      end.sign(-1.51, 0.03, 2.92, 0.41, 0.25, 'ТП', '#eeeeee', '#426d91')
    } else {
      door(front, -2.61, 1.43, true, 0x777871)
      vents(front, -2.61, 3, 1.52, 18)
      door(front, -0.73, 0.92, false, 0x696b68)
      door(front, 1.85, 1.33, true, 0x666762)
      front.sign(3.12, 0.029, 1.45, 0.53, 0.2, 'ТП', '#eee8d8', '#353632')
      for (const u of [-1.93, -0.16]) {
        cyl(...end.at(u, 0.13), 1.58, 0.052, 3.16, 0xd19a29)
        end.b(u, 0.13, 1.31, 0.16, 0.15, 0.062, steel)
      }
      end.b(-1.045, 0.13, 3.12, 1.88, 0.1, 0.1, 0xd19a29)
    }
  }
}
