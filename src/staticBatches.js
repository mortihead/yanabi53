import { InstancedMesh } from 'three'

const distantGeometry = new Map()
const details = []

export function distantVersion(near, far) {
  distantGeometry.set(near, far)
}

export function updateDetail(x, y) {
  for (const { mesh, near, far, bounds } of details) {
    const dx = Math.max(bounds.min.x - x, 0, x - bounds.max.x)
    const dy = Math.max(bounds.min.z - y, 0, y - bounds.max.z)
    mesh.geometry = dx * dx + dy * dy > 45 * 45 ? far : near
  }
}

// Для больших серий границы одной группы охватывали весь квартал.
// Делим их по земле, чтобы и камера, и карта теней отсекали невидимые участки.
function spatialGroups(items, g) {
  const vertices = g.index?.count ?? g.attributes.position.count
  if (items.length * vertices < 250000 && !distantGeometry.has(g)) return [items]
  const groups = new Map()
  const size = 54
  for (const item of items) {
    const { elements } = item[0]
    const key = Math.floor(elements[12] / size) + '/' + Math.floor(elements[14] / size)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(item)
  }
  return groups.values()
}

export function addStaticBatches(scene, batches) {
  for (const { g, m, casts, items } of batches.values()) {
    for (const group of spatialGroups(items, g)) {
      const mesh = new InstancedMesh(g, m, group.length)
      group.forEach(([matrix, c], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, c)
      })
      mesh.matrixAutoUpdate = false
      if (distantGeometry.has(g)) {
        // Границы берём по полной модели. Меняем только геометрию, все матрицы остаются общими.
        mesh.computeBoundingBox()
        mesh.computeBoundingSphere()
        details.push({ mesh, near: g, far: distantGeometry.get(g), bounds: mesh.boundingBox })
      }
      mesh.castShadow = casts
      mesh.receiveShadow = true
      scene.add(mesh)
    }
  }
}
