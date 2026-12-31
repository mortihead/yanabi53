import * as T from 'three'
import { catFactory } from './cats.js'
import { pigeonFactory } from './pigeons.js'
import { ao, PI } from './world.js'

const asphalt = 0.04

export async function createAnimals(scene) {
  const plane = new T.PlaneGeometry()
  function shadow(w, d) {
    const mesh = new T.Mesh(plane, ao)
    mesh.scale.set(w, d, 1)
    mesh.rotation.x = -PI / 2
    scene.add(mesh)
    return mesh
  }
  const [cat, pigeon] = await Promise.all([catFactory(scene, shadow), pigeonFactory(scene, shadow)])
  const cats = [
    cat(true, [
      [18.28, asphalt, 6.51],
      [19.9, asphalt, 7.68],
      [27, asphalt, 6.39],
      [34.6, asphalt, 7.36],
      [25.2, asphalt, 8.52],
    ]),
    cat(false, [
      [39.87, 0.08, 15.64],
      [35, 0.08, 15.82],
      [32, 0.08, 15.48],
      [38, 0.08, 15.91],
      [42.75, 0.08, 15.52],
    ]),
    cat(true, [
      [206.9, 0.05, 12.28],
      [203.4, 0.05, 11.68],
      [200.5, 0.05, 10.54],
      [207.9, 0.05, 10.74],
    ]),
    cat(true, [
      [27.05, 0.058, 111.58],
      [31.35, 0.058, 111.53],
      [30.68, 0.058, 110.26],
      [26.42, 0.058, 110.32],
    ]),
    cat(false, [
      [28.95, 0.058, 110.36],
      [26.97, 0.058, 108.94],
      [21.45, 0.058, 109.02],
      [27.61, 0.058, 107.85],
      [31.28, 0.058, 108.53],
    ]),
  ]
  const birds = [
    [[19.59, asphalt, 6.63], [34, asphalt, 7.64], 7],
    [[20.34, asphalt, 7.13], [39, asphalt, 7.16], 9],
    [[19.38, asphalt, 8.07], [31.15, asphalt, 8.07], 4.7],
    [[21.1, asphalt, 6.66], [47, asphalt, 7.42], 13],
    [[32, asphalt, 7.23], [22.08, asphalt, 7.04], 3.7],
    [[70.74, 4.95, 15.89], [72.31, asphalt, 8.21], 8.6],
    [[70.74, 4.95, 14.79], [74.63, asphalt, 9.37], 12.1],
    [[204.8, 0.05, 11.77], [213, 0.05, 9.2], 9],
    [[204.1, 0.05, 11.32], [214.6, 0.05, 8.48], 11],
    [[203.42, 0.05, 12.03], [212.47, 0.05, 10.17], 13],
    [[26.59, 2.24, 112.83], [27.7, 0.006, 119.54], 8],
    [[27.73, 2.24, 112.81], [29.51, 0.006, 119.35], 10],
    [[29.29, 2.24, 113.02], [31.2, 0.006, 118.9], 12],
    [[30.98, 2.24, 112.81], [30.15, 0.006, 118.46], 14],
  ].map(([home, away, delay], i) => pigeon(i, home, away, delay))
  let time = 0
  function update(dt, px, py) {
    time += dt
    cats.forEach((animal, i) => animal.update(dt, time + i))
    birds.forEach((animal, i) => animal.update(dt, time + i, px, py, cats))
  }
  const greeted = new Set()
  let nextCoo = 0
  function listen(now, x, y) {
    // Два порога, чтобы кошка не реагировала на каждый шаг у границы слышимости.
    for (const cat of cats) {
      const p = cat.body.position
      const d = Math.hypot(p.x - x, p.z - y)
      if (d > 6) greeted.delete(cat)
      if (d < 3.8 && !greeted.has(cat)) {
        greeted.add(cat)
        nextCoo = Math.max(nextCoo, now + 1.05)
        return cat
      }
    }
    if (now < nextCoo) return
    // В стае воркует один голубь, пока он на земле или на парапете.
    let nearest,
      range = 6.5
    for (const bird of birds) {
      if (bird.flying) continue
      const p = bird.body.position,
        d = Math.hypot(p.x - x, p.z - y, p.y)
      if (d < range) {
        nearest = bird
        range = d
      }
    }
    if (nearest) nextCoo = now + 3.4 + Math.random() * 2.8
    return nearest
  }
  update(0, Infinity, Infinity)
  return { cats, birds, update, listen }
}
