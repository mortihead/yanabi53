import { MathUtils } from 'three'
import { yardTraffic } from './yardTraffic.js'
import { loadTraffic } from './vehicles.js'
import { marketCrowd } from './marketCrowd.js'
import { ring, oppositeLane } from './ring.js'
import { barriers } from './world.js'

const { PI, sin, cos, sqrt } = Math
// Интервалы в метрах относительно ЛиАЗа. На внутренней полосе оставляем
// промежутки для выезда, легковые машины распределяем по всему кольцу.
const offsets = [45, -355, -537, 190, 410, -96, -700, -848, -223, 295]
function car(scene, model, index, direction) {
  const { root, width, half, wheels, radius, lights } = model
  scene.add(root)
  const hull = [0, 0, width, half, 1, 0]
  barriers.push(hull)
  const lane = direction > 0 ? ring : oppositeLane
  const vehicle = { hull, lights, half, lane, direction, s: 0, speed: 0, limit: 10 + (index % 4), place }
  let spin = 0
  function place(delta, pose, steering) {
    const [x, y, a] = pose || lane.pose(vehicle.s)
    const angle = pose ? a : a + (direction > 0 ? PI : 0)
    root.position.set(x, 0.056, y)
    root.rotation.y = angle
    hull[0] = x
    hull[1] = y
    hull[4] = cos(angle)
    hull[5] = -sin(angle)
    spin += delta / radius
    const turn = steering ?? (pose ? 0 : sin(lane.pose(vehicle.s + direction * 2)[2] - a) * 1.25)
    for (const wheel of wheels) wheel.rotation.set(spin, wheel.name.includes('front') ? turn : 0, 0, 'YXZ')
  }
  return vehicle
}

export async function traffic(scene, regions) {
  const vehicle = await loadTraffic()
  const initial = Array.from({ length: offsets.length * 2 }, (_, i) => car(scene, vehicle(i), i, i < offsets.length ? 1 : -1))
  const cars = [...initial]
  const yards = yardTraffic((type, paint) => {
    const v = car(scene, vehicle(type, paint), cars.length, 1)
    cars.push(v)
    return v
  })
  const market = await marketCrowd(scene, regions)
  const bus = { s: 0, speed: 0, direction: 1, half: 5.345 }
  const vehicles = [...cars, bus]
  function reset(s) {
    yards.reset()
    initial.forEach((v, i) => {
      v.lane = v.direction > 0 ? ring : oppositeLane
      v.s = v.lane.wrap(
        v.direction > 0
          ? s + offsets[i]
          : s + 29 + ((i - offsets.length) * v.lane.length) / (initial.length - offsets.length),
      )
      v.lights.set(1, 0, 0)
      v.speed = 8
      v.place(0)
    })
    bus.s = s
    market.reset(vehicles)
  }
  // Дистанция до ближайшего бампера считается вдоль полосы, включая стык круга.
  function gap(lane, s, half, direction) {
    let space = Infinity
    for (const other of cars) {
      if (other.lane !== lane || other.s === s) continue
      space = Math.min(space, lane.wrap((other.s - s) * direction) - half - other.half - 2.2)
    }
    return Math.max(0, space)
  }
  function update(dt, px, py, busS) {
    for (const v of cars) {
      if (!v.lane || yards.driving(v)) continue
      const { lane, direction, s, half, hull } = v
      const dx = px - hull[0],
        dy = py - hull[1]
      // У всех моделей капот направлен вдоль локальной оси +Z.
      const ahead = dy * hull[4] - dx * hull[5]
      let space = Math.min(gap(lane, s, half, direction), market.clearance(v))
      if (direction > 0) space = Math.min(space, ring.wrap(busS - s) - half - 7.6)
      if (ahead > 0 && Math.abs(dx * hull[4] + dy * hull[5]) < 1.6)
        space = Math.min(space, ahead - half - 1.4)
      space = Math.max(0, space)
      const curve = lane.pose(s + direction * 12)[2] - lane.pose(s)[2]
      const entry = yards.approach(v)
      const target = Math.min(
        sqrt(2.9 ** 2 + 6 * entry),
        v.limit,
        sqrt(6 * space),
        13 - 7 * Math.abs(sin(curve)),
      )
      v.lights.y = target < v.speed - 0.2 || space < 0.1 ? 1 : 0
      v.speed = MathUtils.clamp(target, v.speed - 4 * dt, v.speed + 2.6 * dt)
      const delta = Math.min(space, entry, v.speed * dt)
      if (delta === space) v.speed = 0
      v.s = lane.wrap(s + direction * delta)
      v.place(delta)
    }
    bus.s = busS
    yards.update(dt, px, py, cars, vehicles)
  }
  function beginStep(s, speed, dt) {
    bus.s = s
    bus.speed = speed
    market.update(dt, vehicles)
    return Math.min(gap(ring, s, bus.half, 1), market.clearance(bus))
  }
  return { reset, update, beginStep, nearCar: yards.nearCar }
}
