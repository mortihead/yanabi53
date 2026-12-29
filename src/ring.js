import { MathUtils } from 'three'

const { PI, sin, cos } = Math
// Отсчёт от юго-западного угла по часовой стрелке. Обе полосы проходят по дугам с общими центрами.
function lane(radius) {
  const left = -22,
    right = 289,
    top = -22,
    bottom = 231
  const vertical = bottom - top,
    horizontal = right - left
  const arc = (radius * PI) / 2
  const east = vertical + arc,
    south = east + horizontal + arc,
    west = south + east
  const length = south * 2
  const turns = [vertical, east + horizontal, south + vertical, west + horizontal]
  const wrap = (s) => ((s % length) + length) % length
  // На широких улицах прижимаемся к бордюру перед остановкой.
  const bay = (d) => (radius > 10 ? 0 : 2.55 * (1 - MathUtils.smoothstep(Math.abs(d), 7, 30)))
  function point(distance) {
    const s = wrap(distance)
    if (s < vertical) {
      const y = bottom - s
      return [left - radius + bay(y - 36.8) + bay(y - 163), y]
    }
    if (s < east) return corner(left, top, (s - vertical) / radius)
    if (s < turns[1]) return [left + s - east, top - radius]
    if (s < south) return corner(right, top, PI / 2 + (s - turns[1]) / radius)
    if (s < turns[2]) {
      const y = top + s - south
      return [right + radius - bay(y - 75), y]
    }
    if (s < west) return corner(right, bottom, PI + (s - turns[2]) / radius)
    if (s < turns[3]) {
      const x = right + west - s
      return [x, bottom + radius - bay(x - 134)]
    }
    return corner(left, bottom, 1.5 * PI + (s - turns[3]) / radius)
  }
  function corner(x, y, a) {
    return [x - radius * cos(a), y - radius * sin(a)]
  }
  function pose(s) {
    const [x, y] = point(s),
      [u, v] = point(s + 0.05)
    return [x, y, Math.atan2(x - u, y - v)]
  }
  function turnIn(s) {
    for (const start of turns) if (s < start + arc) return Math.max(0, start - s)
    return length - s + vertical
  }
  return { length, point, pose, wrap, turnIn, east, south, west }
}
export const ring = lane(8.6),
  oppositeLane = lane(12.5)
export const stops = [
  ['#bus', 'Бульвар Тухвата Янаби', 231 - 36.8],
  ['#stop-rail', 'Железнодорожный переулок', ring.east + 70],
  ['#stop-ferina', 'Улица Ферина', ring.south + 97],
  ['#stop-school', 'Лицей № 68', ring.west + 155],
  ['#dok', 'ДОК', 231 - 163],
].map(([hash, name, distance]) => {
  const [x, y, angle] = ring.pose(distance)
  const c = cos(angle),
    q = -sin(angle)
  // Локальные координаты от центра автобуса вправо к дверям и назад вдоль салона.
  const at = (u, v) => [x + c * u - q * v, y + q * u + c * v]
  const local = (u, v) => [(u - x) * c + (v - y) * q, (v - y) * c - (u - x) * q]
  return { hash, name, distance, x, y, angle, at, local }
})
