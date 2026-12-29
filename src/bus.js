import { driver } from './driver.js'
import { busCrowd } from './busCrowd.js'
import { wetGlass } from './weather.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { canvas, ao, barriers } from './world.js'
import { bulb, night } from './night.js'

const { PI, sin, cos } = Math
const red = 0xcd302c,
  cream = 0xefe9d8,
  seal = 0x24252a,
  silver = 0xbbbdbb,
  blue = 0x39536a
const paint = new T.MeshPhongMaterial({ vertexColors: true, shininess: 29, specular: 0x36312c })
// Тёплая подсветка от потолочных плафонов действует внутри салона.
const cabinPaint = paint.clone()
cabinPaint.onBeforeCompile = (shader) => {
  shader.uniforms.night = night
  shader.vertexShader =
    'varying vec3 cabin;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n cabin=position;')
  shader.fragmentShader =
    'varying vec3 cabin;uniform bool night;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    if(night && abs(cabin.x)<1.186 && abs(cabin.z)<5.05 && cabin.y>1.){
      outgoingLight+=diffuseColor.rgb*vec3(.39,.27,.15)*smoothstep(.95,1.72,cabin.y);
    }
    #include <opaque_fragment>`,
    )
}
const glass = new T.MeshPhongMaterial({
  color: 0x789bb0,
  transparent: true,
  opacity: 0.43,
  depthWrite: false,
  shininess: 46,
  side: T.DoubleSide,
})

glass.onBeforeCompile = wetGlass

// Локальная ось X направлена к дверям, Y вверх, перед автобуса смотрит вдоль -Z.
// Неподвижные детали каждой сборки объединены в одну геометрию.
function assembly(parent, material = paint) {
  const group = new T.Group()
  parent.add(group)
  const parts = []
  function part(geometry, color, x, y, z, rx = 0, ry = 0, rz = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z)
    const rgb = new T.Color(color)
    const colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts.push(g)
  }
  function box(x, y, z, w, h, d, c, r = 0, rx = 0, ry = 0, rz = 0) {
    part(r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz)
  }
  function disc(x, y, z, r, d, c, side = false) {
    part(new T.CylinderGeometry(r, r, d, 24), c, x, y, z, side ? 0 : PI / 2, 0, side ? PI / 2 : 0)
  }
  function finish() {
    const mesh = new T.Mesh(mergeGeometries(parts), material)
    mesh.receiveShadow = true
    group.add(mesh)
    parts.length = 0
    return group
  }
  return { part, box, disc, finish }
}

function board(parent, text, x, y, z, w, h, angle, fg = '#20262c', bg = '#fff4d6') {
  const map = canvas(Math.round((144 * w) / h), 144, (p, width, height) => {
    p.beginPath()
    p.roundRect(4, 4, width - 8, height - 8, 20)
    p.fillStyle = bg
    p.fill()
    p.lineWidth = 9
    p.strokeStyle = '#282328'
    p.stroke()
    p.fillStyle = fg
    p.font = 'bold 99px Arial'
    p.textAlign = 'center'
    p.textBaseline = 'middle'
    p.fillText(text, width / 2, height * 0.54, width - 29)
  })
  const sign = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, alphaTest: 0.5 }))
  sign.position.set(x, y, z)
  sign.rotation.y = angle
  parent.add(sign)
}

const axles = [-3.45, 1.72]
function wheel(parent, side, z) {
  const mount = new T.Group()
  parent.add(mount)
  mount.position.set(side * 1.065, 0.522, z)
  const { disc, finish } = assembly(mount)
  disc(0, 0, 0, 0.505, 0.286, 0x1e1f21, true)
  disc(side * 0.139, 0, 0, 0.419, 0.03, 0x2d2b29, true)
  disc(side * 0.154, 0, 0, 0.31, 0.033, silver, true)
  disc(side * 0.174, 0, 0, 0.266, 0.034, 0x595753, true)
  disc(side * 0.195, 0, 0, 0.153, 0.065, 0x949390, true)
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4
    disc(side * 0.194, 0.215 * cos(a), 0.215 * sin(a), 0.032, 0.012, seal, true)
    disc(side * 0.232, 0.114 * cos(a), 0.114 * sin(a), 0.017, 0.015, seal, true)
  }
  return { mount, hub: finish(), front: z < 0 }
}

// Каждая пара створок складывается внутрь. Свободный край скользит вдоль борта.
function door(parent, z, side) {
  const a = assembly(parent)
  a.box(0, 1.51, 0, 0.061, 2.13, 0.345, cream, 0.022)
  a.box(0.035, 1.996, 0, 0.023, 0.898, 0.263, seal, 0.011)
  a.box(0.052, 1.996, 0, 0.013, 0.82, 0.207, blue)
  a.box(0, 1.51, 0.169, 0.069, 2.12, 0.018, seal)
  a.box(0.042, 0.56, 0, 0.015, 0.044, 0.33, silver)
  const first = a.finish(),
    second = first.clone()
  parent.add(second)
  return (amount) => {
    const angle = amount * 1.437,
      offset = 0.173 * cos(angle)
    first.rotation.y = side * angle
    second.rotation.y = -side * angle
    const x = 1.22 - 0.173 * sin(angle)
    first.position.set(x, 0, z + side * (0.694 - offset))
    second.position.set(x, 0, z + side * (0.694 - 3 * offset))
  }
}

const doorOffsets = [-2.05, 3.57]
const stopDuration = 15.5
function model(root) {
  const { box, disc, part, finish } = assembly(root, cabinPaint)
  const wipers = []
  const panes = []
  function pane(x, y, z, w, h, angle = 0, tilt = 0) {
    panes.push(new T.PlaneGeometry(w, h).rotateX(tilt).rotateY(angle).translate(x, y, z))
  }
  const wheels = [],
    doors = []
  // Пол, кожухи колёс и ступени.
  box(0, 0.768, 0, 1.83, 0.43, 10.06, seal, 0.12)
  box(-0.27, 0.943, 0, 1.85, 0.115, 10.13, 0x645b50)
  for (const z of doorOffsets) {
    for (const s of [-1, 1]) {
      doors.push(door(root, z, s))
      box(1.195, 1.52, z + s * 0.727, 0.105, 2.21, 0.074, red)
      box(0.81, 1.64, z + s * 0.6, 0.034, 1.32, 0.034, silver)
    }
    for (let i = 0; i < 3; i++) {
      box(1.14 - 0.198 * i, 0.403 + 0.21 * i, z, 0.206, 0.182, 1.38, 0x474647)
      box(1.23 - 0.198 * i, 0.496 + 0.21 * i, z, 0.031, 0.023, 1.38, cream)
    }
  }
  for (const s of [-1, 1]) {
    for (const z of axles) {
      wheels.push(wheel(root, s, z))
      box(s * 0.995, 1.087, z, 0.45, 0.12, 1.28, seal)
      box(s * 1.041, 0.51, z + 0.625, 0.33, 0.68, 0.045, seal)
      for (let j = 0; j < 20; j++) {
        const a = (PI * (j + 0.5)) / 20
        box(s * 1.229, 0.521 + 0.573 * sin(a), z + 0.573 * cos(a), 0.05, 0.043, 0.097, silver, 0, PI / 2 - a)
      }
    }
    const bays =
      s === 1
        ? [
            [-5.22, -2.75],
            [-1.35, 2.87],
            [4.27, 5.19],
          ]
        : [[-5.22, 5.19]]
    for (const [a, b] of bays) {
      const shape = new T.Shape()
      shape.moveTo(a, 0.39)
      for (const z of axles) {
        if (z < a || z > b) continue
        shape.lineTo(z - 0.569, 0.39)
        shape.absarc(z, 0.52, 0.569, PI, 0, true)
        shape.lineTo(z + 0.569, 0.39)
      }
      shape.lineTo(b, 0.39)
      shape.lineTo(b, 1.15)
      shape.lineTo(a, 1.15)
      shape.closePath()
      part(
        new T.ExtrudeGeometry(shape, { depth: 0.062, bevelEnabled: false, curveSegments: 18 }),
        cream,
        s * 1.2 + 0.031,
        0,
        0,
        0,
        -PI / 2,
      )
      box(1.187 * s, 1.362, (a + b) / 2, 0.12, 0.438, b - a, red)
      for (const h of [1.146, 1.562]) box(s * 1.248, h, (a + b) / 2, 0.032, 0.032, b - a, silver)
      for (let z = a + 0.97; z < b - 0.14; z += 1.04) {
        if (axles.some((w) => Math.abs(w - z) < 0.59)) continue
        box(s * 1.234, 0.756, z, 0.011, 0.707, 0.009, 0x998e7c)
        box(s * 1.236, 1.04, z - 0.12, 0.014, 0.026, 0.116, 0x625f5a)
      }
    }
    // Разные шаги стоек на водительской и пассажирской сторонах.
    const windows =
      s === 1
        ? [
            [-5.1, -2.77, 2],
            [-1.35, 2.87, 3],
            [4.27, 5.09, 1],
          ]
        : [
            [-5.1, -4.36, 1],
            [-4.36, 5.09, 7],
          ]
    for (const [a, b, n] of windows) {
      const d = (b - a) / n
      for (let j = 0; j < n; j++) {
        const z = a + d * (j + 0.5)
        for (const t of [-1, 1]) {
          box(s * 1.201, 2.095, z + t * (d / 2 - 0.032), 0.081, 1.08, 0.065, red)
          box(s * 1.224, 2.095, z + t * (d / 2 - 0.078), 0.035, 1.066, 0.028, seal)
          box(s * 1.216, 2.095 + t * 0.493, z, 0.053, 0.041, d - 0.12, seal)
        }
        pane(1.214 * s, 2.095, z, d - 0.143, 0.99, (s * PI) / 2)
        if (j % 2 === 0 && d > 1) {
          box(1.241 * s, 2.292, z, 0.025, 0.038, d - 0.14, silver)
          box(1.241 * s, 2.43, z, 0.025, 0.278, 0.031, silver)
        }
      }
    }
    box(s * 1.17, 2.66, 0, 0.134, 0.139, 10.24, red)
    box(s * 1.245, 2.697, 0, 0.035, 0.038, 10.22, silver)
    for (const z of [-4.75, 0.4, 4.7]) box(1.248 * s, 1.315, z, 0.024, 0.081, 0.127, 0xea821e)
  }
  box(0, 2.766, 0, 2.493, 0.304, 10.44, red, 0.148)
  box(0, 2.611, 0, 2.25, 0.04, 10.11, cream)
  const lamp = new T.BoxGeometry(0.21, 0.045, 1.67)
  for (const z of [-3.1, -0.28, 2.55]) {
    const light = new T.Mesh(lamp, bulb)
    light.position.set(0, 2.578, z)
    root.add(light)
  }
  box(0, 2.886, 0, 2.265, 0.137, 10.19, 0xc7312b, 0.068)
  for (const z of [-2.94, 0.27, 3.22]) box(0, 2.973, z, 0.92, 0.063, 0.76, 0xb9342a, 0.03)
  // Две половины лобового стекла, дворники и зеркала на кронштейнах.
  box(0, 0.975, -5.117, 2.493, 1.221, 0.362, red, 0.149)
  box(0, 2.724, -5.046, 2.41, 0.335, 0.317, red, 0.092)
  box(0, 2.046, -5.222, 0.055, 1.071, 0.074, seal, 0, 0.146)
  for (const s of [-1, 1]) {
    box(s * 1.169, 2.075, -5.111, 0.147, 1.12, 0.226, red, 0.061, 0.14)
    box(s * 1.106, 2.059, -5.195, 0.044, 1.05, 0.062, seal, 0, 0.146)
    pane(s * 0.56, 2.058, -5.211, 1.087, 1.04, PI, -0.146)
    box(s * 0.578, 2.575, -5.151, 1.13, 0.045, 0.045, seal)
    box(s * 0.578, 1.568, -5.299, 1.13, 0.042, 0.043, seal)
    const pivot = new T.Group()
    pivot.position.set(s * 0.654, 1.464, -5.339)
    pivot.rotation.x = 0.146
    const arm = assembly(pivot)
    arm.box(0, 0.29, 0, 0.019, 0.61, 0.026, silver)
    arm.box(0, 0.58, -0.011, 0.027, 0.48, 0.024, seal)
    const blade = arm.finish()
    root.add(pivot)
    wipers.push((amount) => {
      blade.rotation.z = s * (0.806 - 1.42 * amount)
    })
    box(1.333 * s, 2.398, -4.967, 0.414, 0.033, 0.036, seal)
    box(1.511 * s, 2.233, -4.967, 0.043, 0.337, 0.036, seal)
    box(1.511 * s, 2.109, -4.967, 0.178, 0.317, 0.108, red, 0.048)
    box(1.511 * s, 2.109, -4.907, 0.154, 0.285, 0.019, blue)
    box(0.831 * s, 1.086, -5.301, 0.144, 0.123, 0.052, 0x5c211e, 0.022)
    box(0.831 * s, 1.09, -5.332, 0.115, 0.091, 0.028, 0xf39029, 0.013)
    disc(0.956 * s, 0.728, -5.298, 0.155, 0.095, red)
    disc(0.956 * s, 0.728, -5.351, 0.128, 0.03, silver)
    const headlight = new T.Mesh(new T.CircleGeometry(0.107, 24), bulb)
    headlight.position.set(0.956 * s, 0.728, -5.371)
    headlight.rotation.y = PI
    root.add(headlight)
    box(s * 0.531, 0.415, -5.39, 0.133, 0.237, 0.076, seal, 0.027)
    disc(s * 1.019, 2.733, -5.218, 0.057, 0.044, seal)
    disc(s * 1.019, 2.733, -5.246, 0.039, 0.025, cream)
    box(s * 0.834, 1.466, -5.314, 0.161, 0.028, 0.038, silver, 0.012)
  }
  for (const [h, w, n] of [
    [0.735, 1.566, 8],
    [1.285, 0.73, 5],
  ]) {
    box(0, h, -5.306, w, 0.034 * n, 0.02, 0x4c171b)
    for (let j = 1; j < n; j++) box(0, h + 0.034 * (j - n / 2), -5.324, w, 0.014, 0.013, 0x912120)
  }
  part(new T.TorusGeometry(0.074, 0.009, 6, 24), silver, 0, 1.045, -5.328)
  box(0, 1.045, -5.336, 0.146, 0.014, 0.014, silver, 0, 0, 0, 0.37)
  box(0, 0.412, -5.232, 2.493, 0.214, 0.304, cream, 0.062)
  // При взгляде спереди положительная сторона X находится слева.
  for (const [label, x, w] of [
    ['ДОК', 0.557, 0.693],
    ['110', 0, 0.36],
    ['АЭРОПОРТ', -0.557, 0.693],
  ]) {
    box(x, 2.728, -5.223, w + 0.012, 0.237, 0.054, seal, 0.026)
    board(root, label, x, 2.728, -5.253, w, 0.228, PI)
  }
  board(root, '110   ДОК - АЭРОПОРТ', 1.253, 1.782, -0.652, 1.2, 0.295, PI / 2)
  board(root, 'А 110 УФ  02', 0, 0.423, -5.393, 0.569, 0.139, PI)
  // Корма с парными окнами и дублирующим номером маршрута.
  box(0, 1.003, 5.093, 2.48, 1.236, 0.312, red, 0.12)
  box(0, 2.604, 5.048, 2.45, 0.263, 0.297, red, 0.108)
  board(root, 'А 110 УФ  02', 0, 0.86, 5.265, 0.569, 0.139, 0)
  box(0, 0.418, 5.193, 2.496, 0.201, 0.19, cream, 0.051)
  for (const s of [-1, 1]) {
    box(1.147 * s, 2.079, 5.092, 0.194, 1.021, 0.18, red, 0.055)
    pane(0.545 * s, 2.048, 5.149, 1.071, 0.884)
    box(0.975 * s, 0.793, 5.257, 0.161, 0.28, 0.05, 0x70191b)
    box(0.975 * s, 0.858, 5.286, 0.127, 0.106, 0.019, 0xf04e28)
    box(0.975 * s, 0.732, 5.286, 0.127, 0.096, 0.019, 0xda2123)
  }
  box(0, 2.043, 5.14, 0.074, 0.96, 0.073, red)
  board(root, '110', 0.792, 1.825, 5.195, 0.42, 0.303, 0)
  // Салон с поручнями и кабиной водителя.
  for (const s of [-1, 1]) {
    box(s * 0.53, 2.529, 0, 0.038, 0.038, 9.79, silver)
    for (let j = 0; j < 11; j++) {
      const z = -3.48 + j * 0.753
      if (s > 0 && ((z < -1.01 && j !== 0) || z > 2.61)) continue
      box(s * 0.839, 1.407, z, 0.614, 0.152, 0.517, 0x672e22, 0.056)
      box(s * 0.839, 1.699, z + 0.211, 0.614, 0.626, 0.124, 0x8a4433, 0.056, -0.092)
      box(s * 0.839, 1.193, z, 0.065, 0.37, 0.075, silver)
      if (j % 3 === 0 && !(s > 0 && j === 0)) box(s * 0.538, 1.93, z, 0.033, 1.19, 0.033, silver)
    }
  }
  // Обивка под лобовым стеклом, поручень и дефлекторы обдува.
  box(0.54, 1.298, -4.915, 1.32, 0.56, 0.091, 0xb7ac94, 0.035)
  box(0.52, 1.548, -4.932, 1.34, 0.056, 0.25, 0x443d35, 0.026)
  for (const x of [0.2, 0.88]) {
    box(x, 1.557, -4.813, 0.26, 0.046, 0.048, seal, 0.009)
    for (let i = -3; i <= 3; i++) box(x + i * 0.03, 1.557, -4.787, 0.008, 0.036, 0.006, silver)
    box(x, 1.42, -4.78, 0.033, 0.036, 0.244, silver)
  }
  box(0.54, 1.42, -4.66, 0.78, 0.041, 0.045, silver, 0.018)
  box(0.54, 1.42, -4.66, 0.56, 0.052, 0.054, seal, 0.02)
  box(-0.58, 1.562, -4.812, 1.023, 0.351, 0.427, 0x38373b, 0.064)
  box(-0.58, 1.44, -4.1, 0.55, 0.14, 0.47, 0x52342a, 0.055)
  box(-0.58, 1.775, -3.916, 0.53, 0.68, 0.118, 0x623e32, 0.048, -0.09)
  box(-0.58, 1.217, -4.1, 0.175, 0.42, 0.175, seal)
  part(new T.CylinderGeometry(0.026, 0.046, 0.48, 16), seal, -0.58, 1.646, -4.673, PI / 2 - 0.96)
  finish()
  root.add(new T.Mesh(mergeGeometries(panes), glass))
  const shade = new T.Mesh(new T.PlaneGeometry(5.5, 17), ao.clone())
  shade.material.opacity = 0.93
  shade.rotation.x = -PI / 2
  shade.position.y = 0.069
  const contact = new T.Mesh(
    new T.PlaneGeometry(2.42, 10.32),
    new T.MeshBasicMaterial({ color: 0x15141a, opacity: 0.46, transparent: true, depthWrite: false }),
  )
  contact.rotation.x = -PI / 2
  contact.position.y = 0.071
  root.add(contact)
  root.add(shade)
  return { wheels, doors, wipers }
}

// В модели есть только участок маршрута на Янаби. На концах бульвара
// автобус разворачивается, а к павильону подъезжает дверями к тротуару.
const north = -34.5,
  south = 236,
  stop = 36.8,
  radius = 4.95
const straight = south - north,
  bend = PI * radius,
  loop = 2 * (straight + bend)
const smooth = T.MathUtils.smoothstep
function pathPoint(s) {
  if (s < straight) {
    const y = south - s
    // Объезд припаркованных перед аптекой машин.
    return [-33 + radius - 3.32 * smooth(32 - y, 0, 22) * smooth(y, -33, -19), y]
  }
  s -= straight
  if (s < bend) return [-33 + radius * cos(s / radius), north - radius * sin(s / radius)]
  s -= bend
  if (s < straight) return [-33 - radius, north + s]
  const a = (s - straight) / radius
  return [-33 - radius * cos(a), south + radius * sin(a)]
}

export async function createBus(scene) {
  const root = new T.Group()
  scene.add(root)
  const { wheels, doors, wipers } = model(root)
  const [crowd, drive] = await Promise.all([
    busCrowd(scene, root, doorOffsets, -33 + radius, stop),
    driver(root, assembly),
  ])
  const body = [0, 0, 1.26, 5.345, 1, 0]
  barriers.push(body)
  const station = south - stop
  let s = 0,
    speed = 0,
    wait = 0,
    spin = 0,
    doorAngle = 0
  function pose(dt) {
    const [x, y] = pathPoint(s)
    const [a, b] = pathPoint((s + 0.05) % loop)
    const angle = Math.atan2(x - a, y - b)
    root.position.set(x, 0, y)
    root.rotation.y = angle
    body[0] = x
    body[1] = y
    body[4] = cos(angle)
    body[5] = -sin(angle)
    doorAngle = smooth(wait, 0.38, 1.38) * smooth(stopDuration - wait, 0.45, 1.41)
    doors.forEach((set) => set(doorAngle))
    const turn = (s >= straight && s < straight + bend) || s >= loop - bend
    drive(dt, turn, doorAngle)
    for (const { mount, hub, front } of wheels) {
      hub.rotation.x = spin
      mount.rotation.y = front && turn ? 0.55 : 0
    }
  }
  function arrive(distance = 4.6) {
    s = station - distance
    speed = Math.sqrt(3.2 * distance)
    wait = 0
    pose(0)
    crowd.reset()
    crowd.update(0)
  }
  function update(dt, px, py) {
    const [x, y, , , c, q] = body
    const ahead = (px - x) * q - (py - y) * c
    const across = (px - x) * c + (py - y) * q
    if (wait > 0) wait = Math.max(0, wait - dt)
    else {
      const remaining = s < station ? station - s : loop - s + station
      const turnIn = straight - (s % (straight + bend))
      const limit = Math.min(
        11.5,
        Math.sqrt(4.1 ** 2 + 3.45 * Math.max(0, turnIn)),
        Math.sqrt(3.2 * remaining),
      )
      const clearance = Math.abs(across) < 1.9 && ahead > 0 ? Math.max(0, ahead - 6.25) : Infinity
      const target = Math.min(limit, Math.sqrt(7 * clearance))
      speed = T.MathUtils.clamp(target, speed - 3.65 * dt, speed + 1.57 * dt)
      const delta = Math.min(speed * dt, remaining, clearance)
      s = (s + delta) % loop
      spin -= delta / 0.505
      if (remaining <= delta + 0.001) {
        s = station
        speed = 0
        wait = stopDuration
        crowd.arrive()
      }
      if (clearance <= delta) speed = 0
    }
    pose(dt)
    crowd.update(dt, px, py)
  }
  arrive(25)
  return {
    arrive,
    update,
    position: root.position,
    doorOffsets,
    get atStop() {
      return wait > 0
    },
    get angle() {
      return root.rotation.y
    },
    setCabin(aboard, rain, t) {
      glass.opacity = aboard ? 0.095 : night.value ? 0.28 : 0.43
      const sweep = rain ? 0.5 - 0.5 * cos(t * (rain === 2 ? 5 : 3.3)) : 0
      for (const set of wipers) set(sweep)
    },
    get speed() {
      return speed
    },
    get doors() {
      return doorAngle
    },
  }
}
