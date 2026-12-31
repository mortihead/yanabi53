import { stops } from './ring.js'
import { MathUtils } from 'three'
import { people } from './people.js'

const { sin, cos, atan2, hypot } = Math
const { lerp, smoothstep } = MathUtils
const pavement = 0.086
const seat = (row) => -3.48 + row * 0.753

// Путь задан относительно остановившегося автобуса. Высоты совпадают со
// ступенями и полом, места игрока и проход к дверям остаются свободными.
function route(door, row, second, rear) {
  const z = seat(row)
  const waitX = second ? (rear ? 4.55 : 4.08) : 2.96
  const waitZ = door + (rear ? -1 : 1) * (second ? (rear ? 1.38 : 1.74) : 1.04)
  const line = [waitX, waitZ, pavement]
  const chair = [-0.835, z, 1, 1]
  const aisle = [-0.16, z, 1]
  const step = [
    [0.16, door, 1],
    [0.63, door, 1],
    [0.759, door, 0.92],
    [0.952, door, 0.717],
    [1.15, door, 0.507],
    [1.68, door, pavement],
  ]
  const path = [
    [0, ...chair],
    [0.6, ...chair],
    [1.14, -0.735, z, 1],
    [1.7, ...aisle],
    [2.26, ...step[0]],
    [2.65, ...step[1]],
    [2.86, ...step[2]],
    [3.09, ...step[3]],
    [3.31, ...step[4]],
    [3.66, ...step[5]],
    [4.02, 2.12, door, pavement],
  ]
  // Обходим очередь вдоль бордюра, оставляя проход под навесом.
  const side = rear ? 1 : -1
  const end = second ? 7.3 : 6.1
  path.push(
    [6, 2.38, side * 5.2, pavement],
    [8.6, 3.2, side * end, pavement],
    [16, 3.2, side * end, pavement],
    [19, 2.36, side * 4.4, pavement],
    [23, ...line],
  )
  const enter = [
    [0, ...line],
    [5.1, ...line],
    [6.26, 2.26, door, pavement],
    [6.76, ...step[5]],
    [7.13, ...step[4]],
    [7.37, ...step[3]],
    [7.6, ...step[2]],
    [7.82, ...step[1]],
    [8.24, ...step[0]],
    [8.87, ...aisle],
    [9.46, -0.735, z, 1],
    [10.1, ...chair],
  ]
  return { exit: path, enter, delay: second ? 1.54 : 0, waiting: atan2(waitX, waitZ - door) }
}

function follow(actor, path, time, dt, facing) {
  let j = 1
  while (j < path.length - 1 && path[j][0] < time) j++
  const [t, x, z, h, s = 0] = path[j - 1]
  const [end, x1, z1, h1, s1 = 0] = path[j]
  const k = MathUtils.clamp((time - t) / (end - t), 0, 1)
  const seated = lerp(s, s1, smoothstep(k, 0, 1))
  const length = hypot(x1 - x, z1 - z)
  const speed = k > 0 && k < 1 ? length / (end - t) : 0
  let angle = time >= path.at(-1)[0] || time <= path[1][0] ? facing : atan2(x - x1, z - z1)
  if (seated > 0 || s === 1 || s1 === 1) angle = 0
  const delta = angle - actor.heading
  actor.heading += atan2(sin(delta), cos(delta)) * Math.min(1, dt * 11)
  return [lerp(x, x1, k), lerp(z, z1, k), lerp(h, h1, k), seated, speed, actor.heading]
}

export async function busCrowd(scene, root, doors, regions) {
  const { actors, draw } = await people(scene, (stops.length - 1) * 4, regions)
  const paths = [
    route(doors[0], 2, false, false),
    route(doors[0], 3, true, false),
    route(doors[1], 9, false, true),
    route(doors[1], 10, true, true),
  ]
  const regulars = [
    [-1, 4],
    [1, 4],
    [-1, 7],
    [1, 6],
  ]
  // На каждой платформе своя очередь. При обмене меняем цели групп, а не координаты людей.
  let time = 0,
    onboard = 1
  const queues = []
  function reset(index) {
    onboard = 1
    const order = [0, ...stops.slice(1).map((_, i) => i + 3)]
    stops.forEach((stop, i) => {
      const group = order[(i - index + stops.length) % stops.length]
      queues[i] = group
      actors.slice(group * 4, group * 4 + 4).forEach((a, j) => {
        a.stop = stop
        a.elapsed = Infinity
        a.heading = paths[j].waiting
        a.offset = 0
      })
    })
    for (const a of actors.slice(4, 12)) {
      a.stop = stops[index]
      a.elapsed = Infinity
      a.heading = a.offset = 0
    }
  }
  function arrive(index) {
    const exiting = onboard
    onboard = queues[index]
    queues[index] = exiting
    for (const group of [exiting, onboard]) {
      for (const actor of actors.slice(group * 4, group * 4 + 4)) {
        actor.stop = stops[index]
        actor.elapsed = 0
      }
    }
  }
  function update(dt, px = Infinity, py = Infinity) {
    time += dt
    const a = root.rotation.y,
      c = cos(a),
      s = sin(a)
    for (const [i, actor] of actors.entries()) {
      let pose
      if (i < 8 || i >= 12) {
        const { enter, exit, waiting, delay } = paths[i % 4]
        const boarding = Math.floor(i / 4) === onboard
        actor.elapsed += dt
        pose = follow(actor, boarding ? enter : exit, actor.elapsed - delay, dt, waiting)
      } else {
        const [side, row] = regulars[i - 8]
        pose = [side * 0.835, seat(row), 1, 1, 0, 0]
      }
      const [x, z, h, sit, speed, angle] = pose
      const inside = smoothstep(h, 0.12, 0.98)
      const steps = h > 0.1 && h < 0.99
      if (h >= 1) {
        actor.root.position.set(root.position.x + c * x + s * z, h, root.position.z + c * z - s * x)
        actor.root.rotation.y = a + angle
      } else {
        // Если игрок стоит на пути вышедшего человека, обходим его по тротуару.
        const [u, v] = actor.stop.local(px, py)
        const lateral = u - x
        const around = 1 - smoothstep(Math.abs(v - z), 0.18, 1.43)
        const offset = (lateral > 0.18 ? -1 : 1) * Math.max(0, 0.76 - Math.abs(lateral))
        const target =
          Number.isFinite(u) && h === pavement && x > 1.82 && speed > 0
            ? Math.max(1.84 - x, around * offset)
            : 0
        actor.offset = MathUtils.damp(actor.offset, target, 12, dt)
        const [wx, wy] = actor.stop.at(x + actor.offset, z)
        actor.root.position.set(wx, h, wy)
        actor.root.rotation.y = actor.stop.angle + angle
      }
      actor.pose(time, dt, speed, sit, inside, steps ? 1 : 0)
    }
    draw()
  }
  return { reset, arrive, update }
}
