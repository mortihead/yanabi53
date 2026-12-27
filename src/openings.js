// Лицевая плоскость стены задаётся в координатах фасада. У каждого ряда
// проёмов свои отметки, в том числе у окон между лестничными маршами.
export function panelWall(face, left, right, bottom, top, front, depth, color, openings) {
  const columns = new Map()
  for (const [u, z, width, height] of openings) {
    if (!columns.has(u)) columns.set(u, { width, gaps: [] })
    const column = columns.get(u)
    if (column.width !== width) throw Error('Разная ширина окон в одном ряду')
    column.gaps.push([z - height / 2, z + height / 2])
  }
  function panel(a, b, low, high) {
    if (b < a - 0.001 || high < low - 0.001) throw Error('Пересечение проёмов на фасаде')
    if (b - a < 0.001 || high - low < 0.001) return
    face.b((a + b) / 2, front - depth / 2, (low + high) / 2, b - a, depth, high - low, color)
  }
  let edge = left
  for (const [u, { width, gaps }] of [...columns].sort(([a], [b]) => a - b)) {
    const a = u - width / 2,
      b = u + width / 2
    panel(edge, a, bottom, top)
    let sill = bottom
    for (const [low, high] of gaps.sort(([a], [b]) => a - b)) {
      panel(a, b, sill, low)
      sill = high
    }
    panel(a, b, sill, top)
    edge = b
  }
  panel(edge, right, bottom, top)
}
