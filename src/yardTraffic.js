import { MathUtils } from 'three'
import { ring } from './ring.js'
import { driveY, drive49Y, drive49Width } from './layout53.js'

const { PI, sin, cos, atan2, hypot, min, max, sqrt } = Math
const north = -PI / 2

// Координаты центра припаркованного кузова и машины в начале прогулки.
const yards = [
  {
    gate: driveY,
    row: 7.64,
    delay: 2,
    spaces: [
      [27.16, 11.64, 'lanos', 0xebece8],
      [38.05, 11.98, 'vaz2110', 0x374965],
    ],
  },
  {
    gate: drive49Y,
    row: drive49Y,
    delay: 6,
    spaces: [
      [22.23, drive49Y + 4.26, 'niva', 0x3f6282],
      [14.78, drive49Y + 5.39, 'granta', 0x823234],
    ],
  },
]

// Траектория центра кузова в метрах. Касательные на концах поворотов
// совпадают с направлением проезда и с направлением полосы на бульваре.
function route(yard, space, entering) {
  const { gate, row } = yard
  const [x, y] = space
  const points = []
  let length = 0,
    stop = Infinity,
    junction
  function add(u, v, a, limit) {
    const prev = points.at(-1)
    if (prev) {
      const d = hypot(u - prev.x, v - prev.y)
      if (d < 0.001) return
      length += d
      a = prev.a + atan2(sin(a - prev.a), cos(a - prev.a))
    }
    points.push({ x: u, y: v, a, limit, s: length })
  }
  function line(u, v, limit = 4.8) {
    const p = points.at(-1)
    const n = Math.ceil(hypot(u - p.x, v - p.y) / 0.35)
    for (let i = 1; i <= n; i++) add(p.x + ((u - p.x) * i) / n, p.y + ((v - p.y) * i) / n, p.a, limit)
  }
  function bend(u, v, a, r) {
    const p = points.at(-1)
    const dx = r * cos(p.a),
      dy = r * sin(p.a),
      ex = r * cos(a),
      ey = r * sin(a)
    for (let i = 1; i <= 32; i++) {
      const t = i / 32,
        k = 1 - t,
        f = t * t * (3 - 2 * t)
      const coord = (b, c, d, e) => b + (c - b) * f + 3 * k * t * (k * d - t * e)
      const tangent = (b, c, d, e) => 2 * t * k * (c - b) + (k * k - 2 * k * t) * d + (t * t - 2 * k * t) * e
      add(
        coord(p.x, u, dx, ex),
        coord(p.y, v, dy, ey),
        atan2(tangent(p.y, v, dy, ey), tangent(p.x, u, dx, ex)),
        2.9,
      )
    }
  }
  const corner = gate === driveY
  // У дома 49 держимся правой стороны, перед парковкой возвращаемся на ось манёвра.
  const laneY = corner ? gate : gate + (entering ? 1 : -1) * drive49Width / 4
  const roadS = 231 - laneY + (entering ? (corner ? -3.9 : -4.8) : corner ? 6.7 : 4.8)
  const [rx, ry, angle] = ring.pose(roadS)
  const roadAngle = north - angle
  // Поворот у места строим по задней оси. При заезде проезжаем место,
  // останавливаемся и сдаём назад. При выезде сразу идём носом к выезду.
  const radius = 3.45,
    rear = 1.2
  function parkingTurn() {
    for (let i = 0; i <= 36; i++) {
      const t = (PI / 72) * (entering ? 36 - i : i)
      const side = entering ? 1 : -1
      const a = north + side * t
      add(
        x + side * radius * (1 - cos(t)) + rear * cos(a),
        row + radius * (1 - sin(t)) + rear * sin(a),
        a,
        entering ? 1.45 : 2.1,
      )
    }
  }
  if (entering) {
    add(rx, ry, roadAngle, 2.9)
    bend(-24.6, laneY, 0, corner ? 2.05 : 2.8)
    junction = length
    if (corner) {
      line(7.5, gate)
      bend(12, gate - 4.5, north, 2.48)
      line(12, row + 4.5)
      bend(16.5, row, 0, 2.48)
    } else {
      line(-4, laneY)
      bend(7, row, 0, 3.6)
    }
    line(x + radius + rear, row, 3.55)
    stop = length
    parkingTurn()
    line(x, y, 1.25)
  } else {
    add(x, y, north, 1.65)
    line(x, row + radius - rear, 1.75)
    parkingTurn()
    if (corner) {
      line(16.5, row, 3.55)
      bend(12, row + 4.5, PI / 2, 2.48)
      line(12, gate - 4.5)
      bend(7.5, gate, PI, 2.48)
    } else {
      line(7, row, 3.55)
      bend(-4, laneY, PI, 3.6)
    }
    line(-22.8, laneY)
    junction = length
    bend(rx, ry, roadAngle, corner ? 4.7 : 3.1)
  }
  // Заблаговременно сбрасываем скорость перед поворотами.
  for (let i = points.length - 2; i >= 0; i--) {
    const p = points[i],
      n = points[i + 1]
    p.limit = min(p.limit, sqrt(n.limit * n.limit + 4 * (n.s - p.s)))
  }
  function pose(s) {
    let lo = 0,
      hi = points.length - 1
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (points[mid].s <= s) lo = mid
      else hi = mid
    }
    const p = points[lo],
      q = points[hi],
      t = (s - p.s) / (q.s - p.s)
    return [p.x + t * (q.x - p.x), p.y + t * (q.y - p.y), PI / 2 - p.a - t * (q.a - p.a), p.limit]
  }
  return { pose, roadS, length, stop, junction, entering }
}

export function yardTraffic(makeCar) {
  const lots = yards.map((yard) => {
    const spaces = yard.spaces.map((space) => ({
      initial: makeCar(space[2], space[3]),
      out: route(yard, space, false),
      into: route(yard, space, true),
    }))
    return { ...yard, spaces, entry: spaces[0].into.roadS, exit: spaces[0].out.roadS }
  })
  let clock = 0
  function reset() {
    clock = 0
    for (const lot of lots) {
      lot.timer = lot.delay
      lot.active = null
      lot.next = 0
      for (const slot of lot.spaces) {
        const v = slot.initial
        slot.car = v
        v.lane = null
        v.lights.set(0, 0, 0)
        v.speed = 0
        v.s = -1
        v.place(0, slot.out.pose(0))
      }
    }
  }

  // Встречные машины не разъедутся у ворот. Весь проезд занят до конца манёвра.
  function schedule(lot, cars) {
    const vacant = lot.spaces.find((s) => !s.car)
    if (vacant) {
      let nearest = null,
        distance = 42
      for (const v of cars) {
        const d = lot.entry - v.s
        // Длинная Волга, фургон и автобус не помещаются на дуге между соседями.
        if (v.lane === ring && v.half < 2.17 && d > 0 && d < distance && d >= (v.speed * v.speed) / 7) {
          nearest = v
          distance = d
        }
      }
      if (nearest) {
        lot.active = { v: nearest, slot: vacant, path: vacant.into, approach: true, d: 0 }
        return
      }
    }
    if (vacant || lot.timer > 0) return
    const slot = lot.spaces[lot.next]
    if (!slot.car) return
    lot.active = { v: slot.car, slot, path: slot.out, d: 0 }
    slot.car = null
    lot.next = 1 - lot.next
  }
  function approach(v) {
    for (const lot of lots) {
      if (lot.active?.approach && lot.active.v === v) return max(0, lot.entry - v.s)
    }
    return Infinity
  }

  // Перед выездом пропускаем поток, включая автобус и его задний свес.
  function free(lot, vehicles) {
    for (const other of vehicles) {
      if (other.direction < 0 || other.lane === null) continue
      const behind = lot.entry - other.s - other.half
      if (other.s - other.half < lot.exit + 3 && behind < 3 + other.speed * 1.3 + other.speed ** 2 / 7)
        return false
    }
    return true
  }
  function nearCar(pos) {
    return lots.some(({ active }) => active && hypot(active.v.hull[0] - pos.x, active.v.hull[1] - pos.z) < 6)
  }
  function update(dt, px, py, cars, vehicles) {
    clock += dt
    for (const lot of lots) {
      lot.timer -= dt
      if (!lot.active) schedule(lot, cars)
      const move = lot.active
      if (!move) continue
      const { v, slot, path, d } = move
      v.lights.x = 1
      const turnSide = path.entering || d > path.junction - 9 ? -1 : 1
      const signal = path.entering ? d < path.junction || d > path.stop - 7 : d < 7 || d > path.junction - 9
      v.lights.z = signal && clock % 0.8 < 0.4 ? turnSide : 0
      if (move.approach) {
        if (v.s < lot.entry - 0.001) continue
        move.approach = false
      }
      if (move.wait > 0) {
        move.wait -= dt
        continue
      }
      const { entering, pose, junction, length, stop } = path
      const reverse = entering && d >= stop
      const end = entering && !reverse ? stop : length
      let room = entering ? end - d : Infinity
      const joining = !entering && d > junction
      if (!entering && !joining && !free(lot, vehicles)) room = min(room, junction - d)
      // Проверяем габариты вдоль будущей дуги, в том числе при движении задним ходом.
      if (hypot(px - v.hull[0], py - v.hull[1]) < 10) {
        for (let l = 0; l <= min(6, room, end - d); l += 0.2) {
          const [x, y, a] = pose(d + l)
          const dx = px - x,
            dy = py - y
          if (
            Math.abs(dx * cos(a) - dy * sin(a)) < v.hull[2] + 0.48 &&
            Math.abs(dx * sin(a) + dy * cos(a)) < v.half + 0.65
          ) {
            room = max(0, l - 0.3)
            break
          }
        }
      }
      const target = min(pose(d)[3], sqrt(4 * room))
      v.lights.y = target < v.speed - 0.15 || room < 0.1 ? 1 : 0
      v.speed = MathUtils.clamp(target, v.speed - 3 * dt, v.speed + 1.85 * dt)
      const step = min(room, end - d, v.speed * dt)
      if (step === room) v.speed = 0
      move.d = d + step
      const p = pose(move.d)
      const turn = pose(min(end, move.d + 1.6))[2] - p[2]
      v.place(reverse ? -step : step, p, MathUtils.clamp((reverse ? -1 : 1) * sin(turn) * 1.45, -0.62, 0.62))
      // Пока кузов занимает часть полосы, следующие машины видят его в общем расчёте дистанции.
      v.lane = (entering ? move.d < junction : move.d > junction) ? ring : null
      v.s = v.lane ? (entering ? lot.entry : max(lot.entry, 231 - p[1])) : -1
      if (move.d >= end) {
        if (entering && !reverse) {
          move.d = stop
          v.lights.y = 1
          move.wait = 0.85
          continue
        }
        v.lights.set(entering ? 0 : 1, 0, 0)
        if (entering) slot.car = v
        else v.s = lot.exit
        lot.active = null
        lot.timer = 5
      }
    }
  }
  return {
    reset,
    update,
    approach,
    nearCar,
    driving: (v) => lots.some((l) => l.active?.v === v && !l.active.approach),
  }
}
