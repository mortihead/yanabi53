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
  // Вышедшие расходятся в разные стороны по тротуару. Пока автобус
  // разворачивается, у павильона снова собираются ожидающие.
  const sidewalk = second ? 6.75 : 5.97
  if (rear)
    path.push(
      [5.4, 3.54, 5.08, pavement],
      [7.6, sidewalk, 5.75, pavement],
      [22, sidewalk, 24, pavement],
      [24, sidewalk + 0.43, 24, pavement],
      [39, sidewalk + 0.43, 5.5, pavement],
      [41.3, 4.52, 3.4, pavement],
    )
  else
    path.push(
      [5.8, 2.41, -4.41, pavement],
      [7.2, 2.53, -6.3, pavement],
      [10.5, sidewalk, -7.51, pavement],
      [23, sidewalk, -23, pavement],
      [25, sidewalk + 0.44, -23, pavement],
      [38.5, sidewalk + 0.44, -7.55, pavement],
      [41.6, 2.59, -6.5, pavement],
      [43, 2.48, -4.67, pavement],
    )
  path.push([46, ...line])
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

export async function busCrowd(scene, root, doors, stopX, stopZ) {
  const { actors, draw } = await people(scene)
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
  let time = 0,
    visit = 0,
    atStop = Infinity
  function reset() {
    visit = 0
    atStop = Infinity
    actors.forEach((a, i) => {
      a.heading = i < 4 ? paths[i].waiting : 0
      a.offset = 0
    })
  }
  function arrive() {
    visit = 1 - visit
    atStop = 0
  }
  function update(dt, px = Infinity, py = Infinity) {
    time += dt
    atStop += dt
    const a = root.rotation.y,
      c = cos(a),
      s = sin(a)
    for (const [i, actor] of actors.entries()) {
      let pose
      if (i < 8) {
        const { enter, exit, waiting, delay } = paths[i % 4]
        const boarding = Math.floor(i / 4) !== visit
        pose = follow(actor, boarding ? enter : exit, atStop - delay, dt, waiting)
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
        const lateral = px - stopX - x
        const around = 1 - smoothstep(Math.abs(py - stopZ - z), 0.18, 1.43)
        const offset = (lateral > 0.18 ? -1 : 1) * Math.max(0, 0.76 - Math.abs(lateral))
        const target = h === pavement && x > 1.82 && speed > 0 ? Math.max(1.84 - x, around * offset) : 0
        actor.offset = MathUtils.damp(actor.offset, target, 12, dt)
        actor.root.position.set(stopX + x + actor.offset, h, stopZ + z)
        actor.root.rotation.y = angle
      }
      actor.pose(time, dt, speed, sit, inside, steps ? 1 : 0)
    }
    draw()
  }
  return { reset, arrive, update }
}
