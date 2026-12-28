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
  function canBoard(x, y) {
    return bus.doors === 1 && x >= -26.65 && x <= -20 && y >= 27 && y <= 43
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
    else bus.update(dt, bus.position.x, bus.position.z)
    if (requested && bus.doors === 1) leave()
  }
  return {
    leave,
    action,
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
