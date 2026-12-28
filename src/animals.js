import * as T from 'three'
import { ao, PI } from './world.js'

const { sin, cos } = Math
const sides = [-1, 1]
const white = 0xf5ebd6
const asphalt = 0.04

// В локальных координатах зверь смотрит вдоль X, вертикаль Three.js направлена по Y.
function joint(parent, x = 0, y = 0, z = 0) {
  const node = new T.Object3D()
  node.position.set(x, y, z)
  parent.add(node)
  return node
}

// Подвижные детали собираем отдельно от статичных теней квартала.
function models(scene) {
  const root = new T.Group()
  const parts = []
  function part(parent, color, x, y, z, w, h, d) {
    const node = joint(parent, x, y, z)
    node.scale.set(w, h, d)
    parts.push({ node, color })
    return node
  }
  const shade = new T.PlaneGeometry()
  function shadow(w, d) {
    const mesh = new T.Mesh(shade, ao)
    mesh.scale.set(w, d, 1)
    mesh.rotation.x = -PI / 2
    scene.add(mesh)
    return mesh
  }
  function finish() {
    const mesh = new T.InstancedMesh(
      new T.IcosahedronGeometry(0.5, 1),
      new T.MeshLambertMaterial({ flatShading: true }),
      parts.length,
    )
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.receiveShadow = true
    // Общая сфера меняется при перелёте между проездом и крышей.
    mesh.frustumCulled = false
    parts.forEach(({ color }, i) => mesh.setColorAt(i, new T.Color(color)))
    scene.add(mesh)
    return () => {
      root.updateMatrixWorld()
      parts.forEach(({ node }, i) => mesh.setMatrixAt(i, node.matrixWorld))
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  return { root, part, shadow, finish }
}

function cat({ root, part, shadow }, ginger, route) {
  const fur = ginger ? 0xd58139 : 0x292935,
    stripe = ginger ? 0x924724 : 0x191922
  const body = joint(root),
    head = joint(body, 0.227, 0.332),
    shade = shadow(0.94, 0.44)
  part(body, fur, 0, 0.244, 0, 0.55, 0.211, 0.185)
  part(body, white, 0.174, 0.241, 0, 0.164, 0.186, 0.173)
  part(head, fur, 0, 0, 0, 0.195, 0.181, 0.19)
  part(head, white, 0.07, -0.024, 0, 0.104, 0.085, 0.134)
  part(head, 0x985e57, 0.12, -0.011, 0, 0.026, 0.018, 0.033)
  const legs = []
  for (const s of sides) {
    const ear = joint(head, -0.015, 0.072, s * 0.059)
    ear.rotation.x = s * 0.28
    for (let i = 0; i < 4; i++) part(ear, fur, 0, i * 0.018, 0, 0.066 - i * 0.015, 0.056, 0.075 - i * 0.018)
    part(ear, 0xd78e81, 0.022, 0.021, 0, 0.022, 0.061, 0.041)
    part(head, 0xe5ca6c, 0.081, 0.013, s * 0.047, 0.029, 0.033, 0.031)
    part(head, 0x141418, 0.093, 0.014, s * 0.048, 0.013, 0.028, 0.012)
    for (const front of sides) {
      const leg = joint(body, front * 0.16, 0.226, s * 0.054)
      part(leg, fur, -0.008, -0.064, 0, front === 1 ? 0.069 : 0.097, 0.187, 0.072)
      part(leg, fur, 0, -0.149, 0, 0.05, 0.135, 0.05)
      part(leg, white, 0.015, -0.205, 0, 0.082, 0.046, 0.054)
      legs.push({ leg, phase: (s === 1 ? PI : 0) + (front === 1 ? 0 : 1.75) })
    }
  }
  if (ginger) for (let i = -2; i <= 2; i++) part(body, stripe, i * 0.063, 0.304, 0, 0.028, 0.093, 0.167)
  const tail = []
  let link = joint(body, -0.208, 0.26)
  for (let i = 0; i < 8; i++) {
    part(link, i === 7 ? white : i % 2 ? stripe : fur, -0.026, 0, 0, 0.083, 0.05, 0.05)
    tail.push(link)
    link = joint(link, -0.049)
  }
  body.position.set(...route[0])
  let target = 1,
    pause = ginger ? 0.75 : 1.4,
    stride = 0
  body.rotation.y = ginger ? -1.98 : 2.55
  function update(dt, time) {
    const [x, , y] = route[target],
      pos = body.position
    const dx = x - pos.x,
      dy = y - pos.z,
      distance = Math.hypot(dx, dy)
    const turn = -Math.atan2(dy, dx) - body.rotation.y
    const angle = Math.atan2(sin(turn), cos(turn))
    pause -= dt
    if (pause < 0.45) body.rotation.y += T.MathUtils.clamp(angle, -dt * 3.6, dt * 3.6)
    const step = pause <= 0 && Math.abs(angle) < 0.45 ? Math.min(distance, dt * (ginger ? 0.61 : 0.48)) : 0
    if (step > 0) {
      pos.x += (step * dx) / distance
      pos.z += (step * dy) / distance
      stride += step * 14
    }
    if (distance < 0.025) {
      target = (target + 1) % route.length
      pause = 1.6 + target * 0.55
    }
    shade.position.copy(pos)
    shade.position.y += 0.009
    shade.rotation.y = body.rotation.y
    shade.rotation.order = 'YXZ'
    for (const { leg, phase } of legs) {
      const swing = step ? 0.34 * sin(stride + phase) : 0
      leg.rotation.z = T.MathUtils.damp(leg.rotation.z, swing, 32, dt)
      leg.position.y = 0.226 + (step ? 0.029 * Math.max(0, cos(stride + phase)) : 0)
    }
    head.rotation.y = (step ? 0.09 : 0.47) * sin(time * 1.6)
    head.rotation.z = step ? 0.05 * cos(stride * 2) : 0.085 * sin(time * 2.35)
    tail.forEach((node, i) => {
      node.rotation.z = i === 0 ? -0.63 : i < 5 ? -0.18 : 0.32
      node.rotation.y = 0.17 * sin(time * 2 - i * 0.47)
    })
  }
  return { body, update, kind: 'cat', pitch: ginger ? 1.01 : 0.88 }
}

function pigeon({ root, part, shadow }, index, home, away, delay) {
  const body = joint(root),
    neck = joint(body, 0.057, 0.146),
    shade = shadow(0.53, 0.295)
  const dark = 0x343b4e,
    feather = index % 2 ? 0x85909c : 0x626e80
  part(body, feather, 0, 0.126, 0, 0.26, 0.148, 0.149).rotation.z = 0.22
  part(body, dark, -0.147, 0.128, 0, 0.19, 0.04, 0.098).rotation.z = -0.2
  part(neck, 0x305854, 0.026, 0.039, 0, 0.109, 0.148, 0.102).rotation.z = -0.37
  part(neck, dark, 0.061, 0.115, 0, 0.111, 0.101, 0.099)
  part(neck, 0x473b32, 0.125, 0.11, 0, 0.074, 0.028, 0.026).rotation.z = -0.22
  const wings = []
  for (const s of sides) {
    part(neck, 0xe39c4d, 0.078, 0.124, s * 0.046, 0.018, 0.018, 0.01)
    part(neck, 0x11151c, 0.079, 0.124, s * 0.051, 0.01, 0.01, 0.006)
    const wing = joint(body, 0.015, 0.15, s * 0.053)
    part(wing, feather, 0, 0, s * 0.081, 0.186, 0.05, 0.19)
    part(wing, dark, -0.018, 0, s * 0.218, 0.135, 0.027, 0.175)
    for (const d of [0.086, 0.115]) part(wing, dark, 0, 0.018, s * d, 0.156, 0.016, 0.018)
    const foot = joint(body, 0, 0.095, s * 0.03)
    part(foot, 0xbb6154, 0, -0.041, 0, 0.015, 0.104, 0.015)
    part(foot, 0xbb6154, 0.015, -0.089, 0, 0.059, 0.013, 0.018)
    wings.push({ s, wing, foot })
  }
  body.position.set(...home)
  body.rotation.y = index * 2.35 + 1.6
  let base = home,
    flight = null,
    elapsed = 0
  function update(dt, time, px, py, cats) {
    const pos = body.position
    elapsed += dt
    const startled =
      pos.y < 2.5 &&
      (Math.hypot(pos.x - px, pos.z - py) < 2.05 ||
        cats.some(({ body }) => body.position.distanceTo(pos) < 1.17))
    if (!flight && (elapsed >= delay || startled)) {
      base = base === home ? away : home
      const end = new T.Vector3(...base)
      flight = { start: pos.clone(), end, duration: 1.15 + pos.distanceTo(end) / 6.7 }
      elapsed = 0
    }
    let spread = 0,
      walking = false
    if (flight) {
      const { start, end, duration } = flight
      const t = Math.min(1, elapsed / duration)
      const lift = sin(PI * t)
      pos.lerpVectors(start, end, t * t * (3 - 2 * t))
      pos.y += lift * (3.25 + index * 0.24)
      body.rotation.y = -Math.atan2(end.z - start.z, end.x - start.x)
      body.rotation.z = 0.32 * cos(PI * t) * Math.min(1, lift * 6)
      neck.rotation.z = -0.67 * lift
      spread = Math.min(1, lift * 9)
      if (t === 1) {
        flight = null
        elapsed = 0
        delay = 6.7 + index * 1.13
      }
    } else {
      const cycle = (elapsed + index * 0.55) % 4.4
      walking = cycle < 2.6
      if (walking) {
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
        if (!roof) {
          pos.x += cos(angle) * dt * 0.32
          pos.z += sin(angle) * dt * 0.32
        } else pos.z = T.MathUtils.clamp(pos.z + sin(angle) * dt * 0.155, base[2] - 0.16, base[2] + 0.16)
      }
      neck.rotation.z = walking
        ? 0.155 * sin(time * 16)
        : -1.62 * Math.pow(sin(((cycle - 2.6) * PI) / 0.9), 6)
      body.rotation.z = walking ? 0.04 * sin(time * 16) : neck.rotation.z * 0.065
    }
    for (const { s, wing, foot } of wings) {
      wing.rotation.y = -s * 1.53 * (1 - spread)
      wing.rotation.x = -s * (1.23 * (1 - spread) + spread * 1.07 * sin(37 * time))
      wing.scale.set(1, 1, 0.62 + 0.38 * spread)
      foot.rotation.z = flight ? -1.32 * spread : walking ? s * 0.51 * sin(16 * time) : 0
    }
    shade.visible = !flight && pos.y < 1
    shade.position.copy(pos)
    shade.position.y += 0.009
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

export function createAnimals(scene) {
  const shapes = models(scene)
  const cats = [
    cat(shapes, true, [
      [18.28, asphalt, 6.51],
      [19.9, asphalt, 7.68],
      [27, asphalt, 6.39],
      [34.6, asphalt, 7.36],
      [25.2, asphalt, 8.52],
    ]),
    cat(shapes, false, [
      [39.87, 0.08, 15.64],
      [35, 0.08, 15.82],
      [32, 0.08, 15.48],
      [38, 0.08, 15.91],
      [42.75, 0.08, 15.52],
    ]),
    cat(shapes, true, [
      [206.9, 0.05, 12.28],
      [203.4, 0.05, 11.68],
      [200.5, 0.05, 10.54],
      [207.9, 0.05, 10.74],
    ]),
    cat(shapes, true, [
      [27.05, 0.058, 111.58],
      [31.35, 0.058, 111.53],
      [30.68, 0.058, 110.26],
      [26.42, 0.058, 110.32],
    ]),
    cat(shapes, false, [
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
  ].map(([home, away, delay], i) => pigeon(shapes, i, home, away, delay))
  const draw = shapes.finish()
  let time = 0
  function update(dt, px, py) {
    time += dt
    cats.forEach((animal, i) => animal.update(dt, time + i))
    birds.forEach((animal, i) => animal.update(dt, time + i, px, py, cats))
    draw()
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
