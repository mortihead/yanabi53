import { MathUtils, Sphere, Vector3 } from 'three'
import { shoppers } from './people.js'

const { sin, cos, atan2, hypot, PI } = Math
// Каждые 23 секунды к переходу подходит новая группа. Последний идёт с отставанием.
const phase = 23
const prepare = phase - 3.5
const lastDelay = 4.1
const release = 11 + lastDelay + 0.1
// На обеих полосах отсчёт начинается на юге при y=231, зебра находится на y=-13.
const crossing = 231 + 13

// Время, X, Y, направление взгляда при остановке. Обратно идём по другой половине зебры.
const loop = [
  [0, -40.7, -12.34],
  [11, -25.3, -12.34],
  [14, -21.45, -12.34],
  [23, -21.45, 0.25],
  [24, -20.56, 1.04],
  [28, -15.26, 0.66, -PI / 2],
  [30, -15.26, 0.66],
  [31, -15.8, 1.96],
  [35, -22.6, 1.96],
  [44.4, -22.6, -13.68],
  [46, -25.3, -13.68],
  [57, -40.7, -13.68],
  [60.5, -45.03, -13.68],
  [70, -45.03, -25.96],
  [71.5, -46.71, -26.91, PI / 2],
  [74, -46.71, -26.91],
  [82, -46.71, -16.31],
  [83.5, -46.08, -15.52],
  [86, -46.08, -12.34],
  [90, -40.7, -12.34, -PI / 2],
  [92, -40.7, -12.34],
]

// Два ряда вдоль витрин. У дверей покупатели замедляются и поворачиваются к прилавку.
function promenade(from, to, speed) {
  const t = (to - from) / speed
  return [
    [0, -46.65, from],
    [t, -46.65, to, PI / 2],
    [t + 3, -46.65, to],
    [t + 4.25, -45.26, to],
    [t * 2 + 4.25, -45.26, from],
    [t * 2 + 5.5, -46.65, from, PI / 2],
    [t * 2 + 8, -46.65, from],
  ]
}
const near = promenade(-9.85, 9.45, 1.15)
const far = promenade(12.55, 43.92, 1.29)
const north = promenade(-48.3, -29.4, 1.07)

function walk(actor, path, time, clock, dt, paused) {
  const t = MathUtils.euclideanModulo(time, path.at(-1)[0])
  let j = 1
  while (path[j][0] < t) j++
  const [a, x, y, facing] = path[j - 1]
  const [b, u, v] = path[j]
  const k = (t - a) / (b - a)
  const speed = paused ? 0 : hypot(u - x, v - y) / (b - a)
  const angle = facing ?? atan2(x - u, y - v)
  const root = actor.root
  const delta = angle - root.rotation.y
  root.rotation.y += atan2(sin(delta), cos(delta)) * (dt ? 1 - Math.exp(-dt * 9) : 1)
  const px = MathUtils.lerp(x, u, k),
    py = MathUtils.lerp(y, v, k)
  const curb = MathUtils.smoothstep(px, -44.7, -44.24) - MathUtils.smoothstep(px, -26.73, -26.27)
  root.position.set(px, 0.093 - 0.046 * curb, py)
  actor.pose(clock, dt, speed, 0, 0, 0)
}

export async function marketCrowd(scene, regions) {
  // Общая граница для отсечения группы за пределами кадра на всём маршруте.
  const bounds = new Sphere(new Vector3(-39, 1, -2), 50)
  const { actors, draw } = await shoppers(
    scene,
    [
      [1, 1],
      [3, -1],
      [4, 1],
      [6, -1],
      [2, 1],
      [8, -1],
      [0, 1],
      [5, 0],
      [7, -1],
      [9, 1],
      [1, 0],
      [10, 1],
      [2, -1],
    ],
    bounds,
    regions,
  )
  const offsets = [0, phase, 2 * phase, 3 * phase, -3.8, phase - lastDelay]
  let time = 0,
    clock = 0
  const passing = new Set()
  function pose(dt, paused = false) {
    for (let i = 0; i < offsets.length; i++) walk(actors[i], loop, time + offsets[i], clock, dt, paused)
    walk(actors[6], near, clock + 8, clock, dt)
    walk(actors[7], near, clock + 21, clock, dt)
    walk(actors[8], near, clock + 33, clock, dt)
    walk(actors[9], far, clock + 4, clock, dt)
    walk(actors[10], far, clock + 36, clock, dt)
    walk(actors[11], north, clock + 9, clock, dt)
    walk(actors[12], north, clock + 27, clock, dt)
    draw()
  }
  // Перед выходом на зебру даём завершить проезд тем, кто уже не успеет затормозить.
  // Расстояние считаем по траектории, чтобы учитывать встречные машины ещё в повороте.
  function distance(v) {
    return (crossing - v.s) * v.direction
  }
  function reset(vehicles) {
    passing.clear()
    // При переносе игрока к остановке заново расставляем и машины, и пешеходов.
    time = vehicles.some((v) => Math.abs(distance(v)) < 18) ? release + 0.8 : 3.95
    pose(0)
  }
  function update(dt, vehicles) {
    clock += dt
    const t = time % phase
    if (t < prepare && t + dt >= prepare) {
      for (const v of vehicles) {
        const d = distance(v)
        if (d > -v.half - 2.4 && d < v.half + 3.4 + (v.speed * v.speed) / 7) passing.add(v)
      }
    }
    for (const v of passing) {
      const d = distance(v)
      if (d < -v.half - 2.4 || (v.speed < 0.05 && d > v.half + 2.4)) passing.delete(v)
    }
    const paused = t + dt >= phase && passing.size > 0
    if (!paused) time += dt
    pose(dt, paused)
  }
  function clearance(v) {
    const t = time % phase
    if ((t > release && t < prepare) || passing.has(v)) return Infinity
    const d = distance(v)
    return d < 0 ? Infinity : Math.max(0, d - v.half - 3.25)
  }
  return { reset, update, clearance }
}
