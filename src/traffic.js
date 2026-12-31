import * as T from 'three'
import { marketCrowd } from './marketCrowd.js'
import { embedded } from './embedded.js'
import { ring, oppositeLane } from './ring.js'
import { ao, barriers } from './world.js'
import { night } from './night.js'
import sedan from './models/sedan.glb'
import suv from './models/suv.glb'
import van from './models/van.glb'

const { PI, sin, cos, sqrt } = Math
const paint = [0xe8e6db, 0x842f33, 0x324764, 0xacb4ba, 0x2a2a31, 0xc09846, 0x405c55]
const shade = new T.PlaneGeometry(3.55, 6.6).rotateX(-PI / 2)
const lamp = new T.BoxGeometry(0.37, 0.14, 0.08)
const headlights = new T.MeshLambertMaterial({ color: 0xfff0cc, emissive: 0xffe6aa })

// В палитре Kenney кузов седана красный, внедорожника зелёный, фургона синий.
// Меняем только краску, сохраняя светотень, стекло и отделку.
function repaint(mesh, type, color) {
  const img = mesh.material.map.image
  const canvas = document.createElement('canvas')
  canvas.width = img.width
  canvas.height = img.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const pixels = ctx.getImageData(0, 0, img.width, img.height)
  const data = pixels.data
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2]
    const painted =
      type === 0
        ? r > g * 1.7 && g > b && g > 65
        : type === 1
          ? g > r * 1.6 && g > b * 1.15
          : b > r * 1.55 && b > g * 1.4
    if (painted) {
      const light = type === 0 ? r / 232 : type === 1 ? g / 172 : b / 203
      for (let j = 0; j < 3; j++) data[i + j] = ((color >> (16 - j * 8)) & 255) * light
    }
  }
  ctx.putImageData(pixels, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.flipY = false
  map.colorSpace = T.SRGBColorSpace
  mesh.material = new T.MeshPhongMaterial({ map, shininess: 27 })
}
function car(scene, template, type, index, direction) {
  const root = new T.Group()
  const shell = template.clone()
  scene.add(root)
  root.add(shell)
  root.name = ['Седан', 'Внедорожник', 'Фургон'][type]
  const body = shell.getObjectByName('body')
  repaint(body, type, paint[index % paint.length])
  const stretch = [1.68, 1.66, 1.76][type]
  const height = [1.16, 1.3, 1.43][type]
  body.scale.set(1.25, height, stretch)
  body.position.multiply(body.scale)
  const wheels = shell.children.filter((o) => o.name.startsWith('wheel-'))
  for (const w of wheels) {
    w.position.set(w.position.x * 1.25, 0.36, w.position.z * stretch)
    w.scale.set(1.25, 1.2, 1.2)
  }
  shell.traverse((o) => {
    if (o.isMesh) o.receiveShadow = true
  })
  for (const side of [-1, 1]) {
    const light = new T.Mesh(lamp, headlights)
    light.position.set(side * 0.61, 0.62, (type === 0 ? 1.25 : 1.35) * stretch)
    shell.add(light)
  }
  const shadow = new T.Mesh(shade, ao)
  shadow.position.y = 0.07
  root.add(shadow)
  shell.position.y = 0.056
  const half = type === 2 ? 2.54 : 2.27
  const hull = [0, 0, 0.96, half, 1, 0]
  barriers.push(hull)
  const lane = direction > 0 ? ring : oppositeLane
  const vehicle = { hull, half, lane, direction, s: 0, speed: 0, limit: 10 + (index % 4), place }
  let spin = 0
  function place(delta) {
    const [x, y, a] = lane.pose(vehicle.s)
    const angle = a + (direction > 0 ? PI : 0)
    root.position.set(x, 0, y)
    root.rotation.y = angle
    hull[0] = x
    hull[1] = y
    hull[4] = cos(angle)
    hull[5] = -sin(angle)
    spin += delta / 0.36
    const turn = lane.pose(vehicle.s + direction * 2)[2] - a
    for (const wheel of wheels)
      wheel.rotation.set(spin, wheel.name.includes('front') ? sin(turn) * 1.25 : 0, 0, 'YXZ')
  }
  return vehicle
}

export async function traffic(scene) {
  const templates = await Promise.all([sedan, suv, van].map(embedded))
  const cars = Array.from({ length: 16 }, (_, i) => {
    const type = [0, 1, 0, 2, 0, 1, 0, 0][i % 8]
    return car(scene, templates[type].scene, type, i, i < 6 ? 1 : -1)
  })
  const market = await marketCrowd(scene)
  const bus = { s: 0, speed: 0, direction: 1, half: 5.345 }
  const vehicles = [...cars, bus]
  function reset(s) {
    cars.forEach((v, i) => {
      v.s = v.lane.wrap(
        v.direction > 0 ? s + 45 + (i * ring.length) / 6 : s + 29 + ((i - 6) * v.lane.length) / 10,
      )
      v.speed = 8
      v.place(0)
    })
    bus.s = s
    market.reset(vehicles)
  }
  // Дистанция до ближайшего бампера считается вдоль полосы, включая стык круга.
  function gap(lane, s, half, direction) {
    let space = Infinity
    for (const other of cars) {
      if (other.lane !== lane || other.s === s) continue
      space = Math.min(space, lane.wrap((other.s - s) * direction) - half - other.half - 2.2)
    }
    return Math.max(0, space)
  }
  function update(dt, px, py, busS) {
    headlights.emissiveIntensity = night.value ? 1.6 : 0.05
    for (const v of cars) {
      const { lane, direction, s, half, hull } = v
      const dx = px - hull[0],
        dy = py - hull[1]
      // У моделей Kenney капот направлен вдоль локальной оси +Z.
      const ahead = dy * hull[4] - dx * hull[5]
      let space = Math.min(gap(lane, s, half, direction), market.clearance(v))
      if (direction > 0) space = Math.min(space, ring.wrap(busS - s) - half - 7.6)
      if (ahead > 0 && Math.abs(dx * hull[4] + dy * hull[5]) < 1.6)
        space = Math.min(space, ahead - half - 1.25)
      space = Math.max(0, space)
      const curve = lane.pose(s + direction * 12)[2] - lane.pose(s)[2]
      const target = Math.min(v.limit, sqrt(6 * space), 13 - 7 * Math.abs(sin(curve)))
      v.speed = T.MathUtils.clamp(target, v.speed - 4 * dt, v.speed + 2.6 * dt)
      const delta = Math.min(space, v.speed * dt)
      if (delta === space) v.speed = 0
      v.s = lane.wrap(s + direction * delta)
      v.place(delta)
    }
  }
  function beginStep(s, speed, dt) {
    bus.s = s
    bus.speed = speed
    market.update(dt, vehicles)
    return Math.min(gap(ring, s, bus.half, 1), market.clearance(bus))
  }
  return { reset, update, beginStep }
}
