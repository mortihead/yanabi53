import { Vector3 } from 'three'

// Координаты относительно салона и направление взгляда при смене места.
const seats = [
  [0.58, -3.58, 0.09],
  [0.78, 2.44, 1.18],
  [-0.76, 0.96, -1.15],
]

export function passenger(bus) {
  const position = new Vector3()
  let seat = -1,
    requested = false
  function leave() {
    seat = -1
    requested = false
  }
  function nearestDoor(x, y) {
    if (seat >= 0 || !bus.atStop) return null
    const [u, v] = bus.station.local(x, y)
    if (u < 1.25 || u > 9.25) return null
    const [front, rear] = bus.doorOffsets
    const z = Math.abs(v - front) < Math.abs(v - rear) ? front : rear
    const distance = Math.hypot(u - 1.25, v - z)
    const [dx, dy] = bus.station.at(1.25, z)
    return distance <= 9
      ? { x: dx, y: dy, distance, reachable: distance <= 2.35 && Math.abs(v - z) < 1.9 }
      : null
  }
  function canBoard(x, y) {
    return bus.doors === 1 && nearestDoor(x, y)?.reachable
  }
  function action(x, y) {
    if (seat < 0) return canBoard(x, y) ? 'Сесть в ЛиАЗ' : ''
    if (bus.doors === 1) return 'Выйти'
    return requested ? 'Отменить выход' : 'Выйти на остановке'
  }
  function interact(x, y) {
    if (seat < 0) {
      if (!canBoard(x, y)) return
      seat = 0
    } else if (bus.doors === 1) leave()
    else requested = !requested
  }
  function update(dt, x, y) {
    // Собственный пассажир не является пешеходом перед автобусом.
    if (seat < 0) bus.update(dt, x, y)
    else bus.update(dt, Infinity, Infinity)
    if (requested && bus.doors === 1) leave()
  }
  return {
    leave,
    action,
    nearestDoor,
    interact,
    update,
    get aboard() {
      return seat >= 0
    },
    get requested() {
      return requested
    },
    changeSeat() {
      if (seat >= 0) seat = (seat + 1) % seats.length
    },
    get viewAngle() {
      return seats[seat][2]
    },
    get position() {
      const [x, z] = seats[seat]
      position.set(x, 2.14, z).applyAxisAngle(up, bus.angle).add(bus.position)
      return position
    },
  }
}
const up = new Vector3(0, 1, 0)
