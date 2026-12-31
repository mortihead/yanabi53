import * as T from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { catFactory } from './cats.js'
import { embedded } from './embedded.js'
import model from './models/pigeon.glb'
import { ao, PI } from './world.js'

const { sin, cos } = Math
const { clamp, smoothstep } = T.MathUtils
const asphalt = 0.04

async function pigeonFactory(scene, shadow) {
  const { scene: source, animations } = await embedded(model)
  const map = source.getObjectByName('Pigeon').material.map
  const coats = [0xffffff, 0xbec9da, 0xe9e2dd].map(
    (color) => new T.MeshLambertMaterial({ map, color, side: T.DoubleSide }),
  )
  return (index, home, away, delay) => {
    const body = new T.Group()
    const rig = clone(source)
    const mesh = rig.getObjectByName('Pigeon')
    mesh.material = coats[index % coats.length]
    mesh.receiveShadow = true
    const scale = 1.32 + (index % 4) * 0.035
    rig.scale.setScalar(scale)
    rig.position.y = 0.002
    body.add(rig)
    scene.add(body)
    const mixer = new T.AnimationMixer(rig)
    const actions = {}
    for (const clip of animations) {
      const action = mixer.clipAction(clip).play()
      action.paused = true
      action.weight = 0
      actions[clip.name] = action
    }
    const allActions = Object.values(actions)
    function pose(action, phase, weight = 1) {
      action.time = clamp(phase, 0, 1) * action.getClip().duration
      action.weight = weight
    }
    // Фазы привязаны к пути лап и моменту касания, а не к частоте кадров.
    let stride = index * 0.17
    function ground(cycle, weight) {
      const walk = smoothstep(cycle, 0, 0.13) * (1 - smoothstep(cycle, 2.47, 2.6))
      pose(actions.Walk, stride % 1, walk * weight)
      pose(actions.Peck, (cycle - 2.6) / 1.8, (1 - walk) * weight)
    }
    const shade = shadow(0.44, 0.255)
    const feet = ['L_foot_079_90', 'R_foot_099_110'].map((name) => ({
      bone: rig.getObjectByName(name),
      contact: shadow(0.09, 0.055),
    }))
    const pos = body.position.set(...home)
    body.rotation.y = index * 2.35 + 1.6
    let base = home,
      flight = null,
      elapsed = 0,
      offset = index * 0.55
    function update(dt, time, px, py, cats) {
      elapsed += dt
      const range = Number.isFinite(px) ? Math.hypot(pos.x - px, pos.z - py) : Infinity
      const startled =
        pos.y < 2.5 && (range < 2.05 || cats.some(({ body }) => body.position.distanceTo(pos) < 1.17))
      const cycle = (elapsed + offset) % 4.4
      if (!flight && (elapsed >= delay || startled)) {
        base = base === home ? away : home
        const end = new T.Vector3(...base)
        const turn = -Math.atan2(end.z - pos.z, end.x - pos.x) - body.rotation.y
        flight = {
          start: pos.clone(),
          end,
          duration: 1.15 + pos.distanceTo(end) / 6.7,
          yaw: body.rotation.y,
          turn: Math.atan2(sin(turn), cos(turn)),
          cycle,
        }
        elapsed = 0
      }
      for (const action of allActions) action.weight = 0
      if (flight) {
        const { start, end, duration, yaw, turn } = flight
        // После приседа отрываемся от опоры. Последние 34 кадра посадки складываем крылья на месте.
        const t = clamp((elapsed - 0.15) / (duration - 0.15), 0, 1)
        const lift = sin(PI * t) * (1 - 0.85 * smoothstep(t, 0.9, 1))
        pos.lerpVectors(start, end, smoothstep(t, 0, 1))
        pos.y += lift * (3.25 + index * 0.24)
        body.rotation.y = yaw + turn * smoothstep(elapsed, 0, 0.3)
        body.rotation.z = 0.26 * cos(PI * t) * Math.min(1, lift * 6)
        const cruise = duration - 0.6 - 0.59
        if (elapsed < 0.6) {
          const weight = smoothstep(elapsed, 0, 0.11)
          ground(flight.cycle, 1 - weight)
          pose(actions.Takeoff, elapsed / 0.6, weight)
        } else if (elapsed < duration - 0.59) {
          // Целое число взмахов, чтобы посадка всегда начиналась с поднятых крыльев.
          const beats = Math.round(cruise * (4.6 + (index % 3) * 0.13))
          pose(actions.Fly, (((elapsed - 0.6) / cruise) * beats) % 1)
        } else {
          pose(actions.Land, (elapsed - duration + 0.59) / 0.96)
        }
        if (elapsed >= duration + 0.37) {
          flight = null
          elapsed = offset = 0
          delay = 6.7 + index * 1.13
        }
      } else {
        if (cycle < 2.6) {
          const angle = -body.rotation.y
          const dx = pos.x - base[0],
            dy = pos.z - base[2]
          // На парапете птицы держатся на узкой кромке.
          const roof = pos.y > 1
          const direction = roof ? (cos(elapsed * 1.5) > 0 ? PI / 2 : -PI / 2) : Math.atan2(-dy, -dx)
          if (roof || Math.hypot(dx, dy) > 0.55) {
            const diff = direction - angle
            body.rotation.y -= Math.atan2(sin(diff), cos(diff)) * dt * 4
          } else body.rotation.y += dt * 0.68 * sin(time * 1.94)
          const distance = dt * (roof ? 0.155 : 0.32)
          if (!roof) {
            pos.x += cos(angle) * distance
            pos.z += sin(angle) * distance
          } else pos.z = clamp(pos.z + sin(angle) * distance, base[2] - 0.16, base[2] + 0.16)
          stride += distance / (0.175 * scale)
        }
        ground(cycle, 1)
      }
      body.visible = range < 75 || range === Infinity
      if (body.visible) mixer.update(0)
      shade.visible = body.visible && (!flight || elapsed < 0.15 || elapsed >= flight.duration)
      shade.position.copy(pos)
      shade.position.y += 0.009
      shade.rotation.z = body.rotation.y
      for (const { bone, contact } of feet) {
        contact.visible = shade.visible && (range < 12 || range === Infinity)
        if (!contact.visible) continue
        bone.getWorldPosition(contact.position)
        contact.visible = contact.position.y - pos.y < 0.018
        contact.position.y = pos.y + 0.01
        contact.rotation.z = body.rotation.y
      }
    }
    return {
      body,
      update,
      kind: 'pigeon',
      pitch: 0.91 + 0.035 * (index % 4),
      get flying() {
        return flight !== null
      },
    }
  }
}

export async function createAnimals(scene) {
  const plane = new T.PlaneGeometry()
  function shadow(w, d) {
    const mesh = new T.Mesh(plane, ao)
    mesh.scale.set(w, d, 1)
    mesh.rotation.x = -PI / 2
    scene.add(mesh)
    return mesh
  }
  const [cat, pigeon] = await Promise.all([catFactory(scene, shadow), pigeonFactory(scene, shadow)])
  const cats = [
    cat(true, [
      [18.28, asphalt, 6.51],
      [19.9, asphalt, 7.68],
      [27, asphalt, 6.39],
      [34.6, asphalt, 7.36],
      [25.2, asphalt, 8.52],
    ]),
    cat(false, [
      [39.87, 0.08, 15.64],
      [35, 0.08, 15.82],
      [32, 0.08, 15.48],
      [38, 0.08, 15.91],
      [42.75, 0.08, 15.52],
    ]),
    cat(true, [
      [206.9, 0.05, 12.28],
      [203.4, 0.05, 11.68],
      [200.5, 0.05, 10.54],
      [207.9, 0.05, 10.74],
    ]),
    cat(true, [
      [27.05, 0.058, 111.58],
      [31.35, 0.058, 111.53],
      [30.68, 0.058, 110.26],
      [26.42, 0.058, 110.32],
    ]),
    cat(false, [
      [28.95, 0.058, 110.36],
      [26.97, 0.058, 108.94],
      [21.45, 0.058, 109.02],
      [27.61, 0.058, 107.85],
      [31.28, 0.058, 108.53],
    ]),
  ]
  const birds = [
    [[19.59, asphalt, 6.63], [34, asphalt, 7.64], 7],
    [[20.34, asphalt, 7.13], [39, asphalt, 7.16], 9],
    [[19.38, asphalt, 8.07], [31.15, asphalt, 8.07], 4.7],
    [[21.1, asphalt, 6.66], [47, asphalt, 7.42], 13],
    [[32, asphalt, 7.23], [22.08, asphalt, 7.04], 3.7],
    [[70.74, 4.95, 15.89], [72.31, asphalt, 8.21], 8.6],
    [[70.74, 4.95, 14.79], [74.63, asphalt, 9.37], 12.1],
    [[204.8, 0.05, 11.77], [213, 0.05, 9.2], 9],
    [[204.1, 0.05, 11.32], [214.6, 0.05, 8.48], 11],
    [[203.42, 0.05, 12.03], [212.47, 0.05, 10.17], 13],
    [[26.59, 2.24, 112.83], [27.7, 0.006, 119.54], 8],
    [[27.73, 2.24, 112.81], [29.51, 0.006, 119.35], 10],
    [[29.29, 2.24, 113.02], [31.2, 0.006, 118.9], 12],
    [[30.98, 2.24, 112.81], [30.15, 0.006, 118.46], 14],
  ].map(([home, away, delay], i) => pigeon(i, home, away, delay))
  let time = 0
  function update(dt, px, py) {
    time += dt
    cats.forEach((animal, i) => animal.update(dt, time + i))
    birds.forEach((animal, i) => animal.update(dt, time + i, px, py, cats))
  }
  const greeted = new Set()
  let nextCoo = 0
  function listen(now, x, y) {
    // Два порога, чтобы кошка не реагировала на каждый шаг у границы слышимости.
    for (const cat of cats) {
      const p = cat.body.position
      const d = Math.hypot(p.x - x, p.z - y)
      if (d > 6) greeted.delete(cat)
      if (d < 3.8 && !greeted.has(cat)) {
        greeted.add(cat)
        nextCoo = Math.max(nextCoo, now + 1.05)
        return cat
      }
    }
    if (now < nextCoo) return
    // В стае воркует один голубь, пока он на земле или на парапете.
    let nearest,
      range = 6.5
    for (const bird of birds) {
      if (bird.flying) continue
      const p = bird.body.position,
        d = Math.hypot(p.x - x, p.z - y, p.y)
      if (d < range) {
        nearest = bird
        range = d
      }
    }
    if (nearest) nextCoo = now + 3.4 + Math.random() * 2.8
    return nearest
  }
  update(0, Infinity, Infinity)
  return { cats, birds, update, listen }
}
