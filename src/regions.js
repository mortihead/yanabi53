import { Group } from 'three'

// Координаты людей и транспорта обновляются независимо от готовности моделей.
// Дальний район сохраняем для возврата, но исключаем из отрисовки и анимации.
export function createRegions(scene, changed) {
  const regions = []
  function add(near, radius, build) {
    const group = new Group()
    group.visible = false
    regions.push({ group, near, radius, build, ready: false, pending: null, retry: 0 })
    return group
  }

  function show(zone) {
    const { group, active } = zone
    if (group.visible === active) return
    group.visible = active
    if (active) scene.add(group)
    else group.removeFromParent()
    changed()
  }

  function update(x, y, wait = false) {
    const jobs = wait ? [] : null
    for (const zone of regions) {
      const { group, near, radius } = zone
      zone.active = near(x, y, radius + (zone.active ? 15 : 0))
      if (zone.ready) {
        show(zone)
        continue
      }
      if (!zone.active || performance.now() < zone.retry) continue
      if (!zone.pending) {
        zone.pending = zone
          .build(group)
          .then(() => {
            zone.ready = true
            show(zone)
          })
          .catch((error) => {
            group.clear()
            zone.retry = performance.now() + 5000
            console.warn('Не удалось загрузить район', error)
          })
          .finally(() => {
            zone.pending = null
          })
      }
      jobs?.push(zone.pending)
    }
    if (wait) return Promise.all(jobs)
  }
  return { add, update }
}
