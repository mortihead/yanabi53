import * as T from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { embedded } from './embedded.js'
import model from './models/pigeon.glb'

const { sin, cos, PI } = Math
const { clamp, smoothstep } = T.MathUtils

export async function pigeonFactory() {
  const { scene: source, animations } = await embedded(model)
  const map = source.getObjectByName('Pigeon').material.map
  const coats = [0xffffff, 0xbec9da, 0xe9e2dd].map(
    (color) => new T.MeshLambertMaterial({ map, color, side: T.DoubleSide }),
  )
  return (scene, shadow, index, home, away, delay) => {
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
    function update(dt, time, px, py, cats, nearCar) {
      elapsed += dt
      const range = Number.isFinite(px) ? Math.hypot(pos.x - px, pos.z - py) : Infinity
      const startled =
        pos.y < 2.5 &&
        (range < 2.05 || nearCar?.(pos) || cats.some(({ body }) => body.position.distanceTo(pos) < 1.17))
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
