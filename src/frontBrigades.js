import { PI, block, box, frame, footprints, setSeed, wall } from './world.js'
import { balcony49, panelFacade, yardFacade49 } from './house49.js'
import { substation } from './substations.js'
import { leafyTree, shrubs } from './trees.js'

const pitch = 2.89,
  height = 27.84,
  base = 0x2479a9,
  joint = 0x908374

function outerFacade(face, section) {
  const panels = panelFacade(face, section * 2, height)
  for (const s of [-1, 1]) {
    const center = (s * section) / 2
    for (const dir of [-1, 1]) {
      const bay = center + dir * (section / 2 - 2.06)
      panels.window(bay, 2.1, 2.14, 1.49, 3, 4 + s)
      for (let row = 0; row < 8; row++)
        balcony49(face, panels, bay, 3.9 + pitch * row, pitch, row, 31 + row + 4 * s + dir, false)
      for (const offset of section > 30 ? [1.6, 4.7, 7.8, 10.8] : [1.52, 4.43, 6.83]) {
        const u = center + dir * offset
        for (let row = 0; row < 9; row++)
          panels.window(
            u,
            2.1 + row * pitch,
            offset < 2 ? 2.08 : 1.42,
            1.49,
            offset < 2 ? 3 : 2,
            row + dir + s + 4,
          )
      }
    }
  }
  panels.finish()
  face.b(0, 0.026, 0.44, section * 2, 0.07, 0.88, base)
}

// На глухом торце пятого дома видны две полосы утепления и ремонтные швы.
function repairs({ b, line }) {
  b(-2.87, 0.047, 18.35, 9.2, 0.078, 2.88, 0x898581)
  b(-1.28, 0.047, 6.57, 8.48, 0.078, 3.2, 0xb3b4b8)
  for (const [x, z, dx, dz] of [
    [2, 26, 4, -3],
    [3, 21, 3.8, 4],
    [2, 22, 5, -4],
    [4, 24, 3, -2],
    [2, 17, 5, 4],
    [-1, 27, 3, -3],
    [4, 22, 2, -6],
    [2, 5, 4, -4],
    [-4, 5, 3, -4],
  ]) {
    let u = x,
      h = z
    for (let i = 1; i <= 5; i++) {
      const v = x + (dx * i) / 5 + Math.sin(i * 4 + z) * 0.34,
        k = z + (dz * i) / 5
      line(u, 0.04, h, v, 0.04, k, 0.06, 0x685e54)
      u = v
      h = k
    }
  }
}

function panelHouse(id, x, y, w, d, path) {
  const vertical = id === '5'
  const length = vertical ? d : w,
    depth = vertical ? w : d
  const face = vertical ? frame(x, y + d / 2, PI / 2) : frame(x + w / 2, y, PI)
  const back = frame(...face.at(0, -depth), face.angle + PI)
  footprints.push([x, y, w, d, id])
  block(x + w / 2, y + d / 2, w, d)
  box(x + w / 2, y + d / 2, height / 2, w - 0.6, d - 0.6, height, 0xb3a38e, 0, false, wall)
  box(x + w / 2, y + d / 2, height + 0.08, w + 0.16, d + 0.16, 0.16, 0x615e59)
  yardFacade49(id, face, 2, length / 2, pitch, height, depth, path)
  outerFacade(back, length / 2)
  path(...face.at(-length / 2, 2), ...face.at(length / 2, 2), 1.85, true)
  for (const f of [face, back]) {
    for (let i = 0; i <= 8; i++) f.b(0, 0.004, 3.9 + i * pitch, length, 0.016, 0.036, joint)
    f.b(0, 0.004, height / 2, 0.045, 0.02, height, joint)
  }
  for (const s of [-1, 1]) {
    const end = frame(...face.at((s * length) / 2, -depth / 2), face.angle - (s * PI) / 2)
    end.b(0, 0.025, 0.44, depth, 0.07, 0.88, base)
    for (const u of [-0.36, 0.1, 0.29]) end.b(depth * u, 0.008, height / 2, 0.054, 0.03, height, joint)
    if (vertical && s < 0) repairs(end)
  }
}

export function frontBrigades(path) {
  setSeed(350)
  panelHouse('3', 37, 411, 46, 14, path)
  panelHouse('5', 82, 343, 15, 65, path)
  path(68, 401, 72, 404, 4.8)
  path(95, 308, 95, 341, 1.6, true)
  path(102, 288, 102, 306, 4.7)
  substation(96, 300.5, false, true)
  for (const [x, y] of [
    [40, 406],
    [56, 407],
    [77, 407],
    [79, 349],
    [79, 367],
    [79, 383],
    [80, 402],
    [98, 311],
    [105, 316],
    [101, 337],
    [109, 305],
  ]) {
    leafyTree(x, y, 7 + (x % 4))
    shrubs(x - 1, y + 0.8, 1.08)
  }
}
