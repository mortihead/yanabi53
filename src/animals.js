import { drive49Y } from './layout53.js'
import * as T from 'three'
import { catFactory } from './cats.js'
import { pigeonFactory } from './pigeons.js'
import { ao, PI } from './world.js'

const asphalt = 0.04

const paths = [
  [
    true,
    [
      [18.28, asphalt, 6.04],
      [19.9, asphalt, 5.86],
      [27, asphalt, 5.69],
      [34.6, asphalt, 5.58],
      [25.2, asphalt, 5.97],
    ],
  ],
  [
    false,
    [
      [39.87, 0.08, 15.64],
      [35, 0.08, 15.82],
      [32, 0.08, 15.48],
      [38, 0.08, 15.91],
      [42.75, 0.08, 15.52],
    ],
  ],
  [
    true,
    [
      [206.9, 0.05, 12.28],
      [203.4, 0.05, 11.68],
      [200.5, 0.05, 10.54],
      [207.9, 0.05, 10.74],
    ],
  ],
  [
    true,
    [
      [27.05, 0.058, drive49Y + 3.28],
      [31.35, 0.058, drive49Y + 3.23],
      [30.68, 0.058, drive49Y + 1.96],
      [26.42, 0.058, drive49Y + 2.02],
    ],
  ],
  [
    false,
    [
      [28.95, 0.058, drive49Y + 2.06],
      [30.18, 0.058, drive49Y + 0.64],
      [30.1, 0.058, drive49Y - 1.18],
      [33.44, 0.058, drive49Y - 0.45],
      [31.28, 0.058, drive49Y + 0.23],
    ],
  ],
]
const flights = [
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
  [[26.59, 2.24, drive49Y + 4.53], [27.7, 0.006, drive49Y + 11.24], 8],
  [[27.73, 2.24, drive49Y + 4.51], [29.51, 0.006, drive49Y + 11.05], 10],
  [[29.29, 2.24, drive49Y + 4.72], [31.2, 0.006, drive49Y + 10.6], 12],
  [[30.98, 2.24, drive49Y + 4.51], [30.15, 0.006, drive49Y + 10.16], 14],
]

const yards = [
  { x: 18, end: 75, y: 10, cats: [0, 1], birds: [0, 1, 2, 3, 4, 5, 6] },
  { x: 200, end: 215, y: 11, cats: [2], birds: [7, 8, 9] },
  { x: 21, end: 32, y: drive49Y + 4.7, cats: [3, 4], birds: [10, 11, 12, 13] },
]

export async function createAnimals(scene, regions) {
  const plane = new T.PlaneGeometry()
  let factories
  const residents = []
  async function populate(parent, yard) {
    const [cat, pigeon] = await (factories ??= Promise.all([catFactory(), pigeonFactory()]).catch((error) => {
      factories = undefined
      throw error
    }))
    function shadow(w, d) {
      const mesh = new T.Mesh(plane, ao)
      mesh.scale.set(w, d, 1)
      mesh.rotation.x = -PI / 2
      parent.add(mesh)
      return mesh
    }

    const cats = yard.cats.map((i) => cat(parent, shadow, ...paths[i]))
    const birds = yard.birds.map((i) => pigeon(parent, shadow, i, ...flights[i]))
    const animals = flock(cats, birds)
    residents.push({ parent, animals })
    return animals
  }
  if (!regions)
    return populate(scene, {
      cats: paths.map((_, i) => i),
      birds: flights.map((_, i) => i),
    })
  for (const yard of yards) {
    const near = (x, y, r) => Math.hypot(Math.max(yard.x - x, 0, x - yard.end), y - yard.y) < r
    regions.add(near, 37, (group) => populate(group, yard))
  }
  return {
    get active() {
      return residents.some(({ parent }) => parent.visible)
    },
    update(dt, x, y, nearCar) {
      for (const { parent, animals } of residents) {
        if (parent.visible) animals.update(dt, x, y, nearCar)
      }
    },
    listen(now, x, y) {
      for (const { parent, animals } of residents) {
        const speaker = animals.listen(now, x, y)
        if (parent.visible && speaker) return speaker
      }
    },
  }
}

function flock(cats, birds) {
  let time = 0
  function update(dt, px, py, nearCar) {
    time += dt
    cats.forEach((animal, i) => animal.update(dt, time + i))
    birds.forEach((animal, i) => animal.update(dt, time + i, px, py, cats, nearCar))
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
