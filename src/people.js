import { createWoman, loadWomen } from './women.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { suitPassenger } from './suit.js'
import { coolPassenger } from './coolMan.js'
import { ao } from './world.js'

const { sin, cos, PI } = Math
const round = new T.SphereGeometry(0.5, 10, 7)
const soft = new RoundedBoxGeometry(1, 1, 1, 1, 0.21)
const taper = new T.CylinderGeometry(0.5, 0.41, 1, 10)
const cloth = new T.MeshLambertMaterial({ flatShading: true })
const profiles = [
  // У моделей из GLB указаны номер и оттенок одежды.
  // У остальных заданы куртка, брюки, волосы, кожа, отделка, рост и аксессуары.
  { model: 0 },
  { model: 1 },
  { model: 2 },
  [0x278281, 0x383d50, 0x201c20, 0xc38b69, 0xeee7d6, 1.04, 'pack'],
  { model: 0, tint: 0xffaaa4 },
  [0x4777a6, 0x4a3834, 0x362b24, 0xd69d76, 0xefd387, 1.025, 'cap'],
  [0x467c7e, 0x435266, 0x433832, 0xe3a980, 0xe4ded3, 0.99, 'glasses'],
  { model: 2, tint: 0x92cab6 },
  [0x395781, 0x453533, 0x958980, 0xebbb95, 0xb4bbd3, 1, 'cap'],
  { model: 1, tint: 0xc3b3ff },
]

function joint(parent, x = 0, y = 0, z = 0) {
  const node = new T.Group()
  node.position.set(x, y, z)
  parent.add(node)
  return node
}

// Ручки сходятся в ладони. Сумка висит под кистью независимо от сгиба локтя.
function shoppingBag(parent, part, index) {
  const bag = joint(parent)
  bag.name = 'Сумка с покупками'
  const color = [0xe8c98c, 0x468f74, 0xad4951, 0x4c79ab, 0xe5e2ce][index % 5]
  const trim = index % 5 === 4 ? 0x38558a : 0xf6eac9
  for (const s of [-1, 1]) {
    const handle = joint(bag, 0, -0.074, s * 0.059)
    handle.rotation.x = -s * 0.66
    part(handle, soft, trim, 0, 0, 0, 0.026, 0.196, 0.025)
  }
  part(bag, soft, color, 0, -0.307, 0, 0.175, 0.332, 0.352)
  part(bag, soft, trim, 0, -0.155, 0, 0.18, 0.027, 0.358)
  if (index % 2) {
    for (const z of [-0.118, -0.06, 0.06, 0.118]) part(bag, soft, trim, 0, -0.309, z, 0.179, 0.31, 0.015)
    for (const h of [-0.402, -0.239]) part(bag, soft, trim, 0, h, 0, 0.181, 0.013, 0.35)
  } else {
    part(bag, soft, trim, 0, -0.394, 0, 0.181, 0.042, 0.354)
    for (const s of [-1, 1]) {
      part(bag, round, s > 0 ? 0xc95830 : 0x91a34c, 0, -0.15, 0.095 * s, 0.122, 0.119, 0.135)
    }
    const loaf = joint(bag, 0.032, -0.14, 0.038)
    loaf.rotation.x = 0.43
    part(loaf, round, 0xd3984b, 0, 0, 0, 0.081, 0.217, 0.082)
  }
  return bag
}

// Локальный ноль у подошв, направление взгляда вдоль -Z.
function person(scene, women, parent, part, index, bagSide = 0) {
  if (profiles[index].model !== undefined) {
    const { model, tint } = profiles[index]
    const actor = createWoman(women, model, tint, bagSide, (hand) => shoppingBag(hand, part, index))
    scene.add(actor.root)
    return actor
  }
  const [coat, pants, hair, skin, trim, height, style] = profiles[index]
  const root = joint(parent),
    hips = joint(root),
    body = joint(hips),
    head = joint(body, 0, 0.683, -0.015)
  const dark = 0x29272b
  part(hips, soft, pants, 0, 0.018, 0, 0.319, 0.19, 0.218)
  part(body, taper, coat, 0, 0.305, 0, 0.419, 0.51, 0.254)
  part(body, round, coat, 0, 0.522, 0, 0.425, 0.153, 0.254)
  part(body, soft, trim, 0, 0.308, -0.123, 0.013, 0.462, 0.012)
  part(body, round, skin, 0, 0.583, 0, 0.141, 0.174, 0.144)
  part(body, round, trim, 0, 0.555, 0, 0.244, 0.082, 0.231)
  part(head, round, skin, 0, 0.04, 0, 0.237, 0.293, 0.243)
  part(head, round, hair, 0, 0.115, 0.014, 0.254, 0.185, 0.27)
  part(head, round, hair, 0, 0.052, 0.082, 0.231, 0.225, 0.147)
  part(head, round, skin, 0, 0.028, -0.118, 0.038, 0.057, 0.044)
  part(head, soft, 0x994e42, 0, -0.021, -0.11, 0.055, 0.009, 0.012)
  for (const s of [-1, 1]) {
    part(head, round, skin, s * 0.114, 0.026, 0.004, 0.039, 0.073, 0.047)
    part(head, round, dark, s * 0.045, 0.059, -0.112, 0.019, 0.02, 0.012)
    part(head, soft, hair, s * 0.046, 0.084, -0.108, 0.047, 0.01, 0.009)
    if (style === 'glasses') part(head, soft, 0x393d43, s * 0.049, 0.055, -0.119, 0.09, 0.054, 0.021)
    if (style === 'pack') part(body, soft, 0x463534, 0.135 * s, 0.396, -0.085, 0.04, 0.392, 0.052)
  }
  if (style === 'cap') {
    part(head, round, coat, 0, 0.142, 0.004, 0.282, 0.164, 0.295)
    part(head, round, coat, 0, 0.114, -0.115, 0.242, 0.029, 0.197)
  }
  if (style === 'pack') part(body, soft, 0x6a483d, 0, 0.342, 0.166, 0.33, 0.406, 0.182)
  const limbs = [-1, 1].map((s) => {
    const arm = joint(body, s * 0.205, 0.503, 0),
      forearm = joint(arm, 0, -0.295, 0)
    part(arm, round, coat, 0, -0.114, 0, 0.136, 0.363, 0.16)
    part(forearm, taper, coat, 0, -0.09, 0, 0.123, 0.259, 0.139)
    part(forearm, round, skin, 0, -0.257, 0, 0.085, 0.157, 0.102)
    const thigh = joint(hips, 0.084 * s, 0, 0),
      knee = joint(thigh, 0, -0.409, 0),
      ankle = joint(knee, 0, -0.394, 0)
    part(thigh, taper, pants, 0, -0.178, 0, 0.162, 0.473, 0.187)
    part(knee, taper, pants, 0, -0.186, 0, 0.133, 0.411, 0.15)
    part(ankle, soft, dark, 0, -0.027, -0.045, 0.133, 0.109, 0.254)
    part(ankle, soft, 0x645954, 0, -0.07, -0.046, 0.134, 0.027, 0.257)
    const bag = bagSide === s ? shoppingBag(forearm, part, index) : null
    if (bag) bag.position.y = -0.28
    return { s, arm, forearm, thigh, knee, ankle, bag }
  })
  let stride = index
  function pose(t, dt, speed, seated, inside, stairs) {
    stride += dt * speed * (5.2 + stairs * 3)
    const a = sin(stride),
      idle = sin(1.7 * t + index * 2)
    const motion = Math.min(1, speed * 1.12)
    // На верхней ступени пассажир чуть пригибается под дверным проёмом.
    const scale = height + inside * (0.89 - height) * (1 - seated)
    root.scale.set(1, scale, 1)
    hips.position.y = 0.884 + (0.58 / scale - 0.884) * seated - 0.075 * a * a * motion
    body.rotation.x = -0.02 + 0.015 * idle - 0.09 * motion - 0.3 * sin(PI * seated)
    body.rotation.y = 0.048 * a * motion
    head.rotation.y = 0.18 * sin(0.8 * t + index * 3) * (1 - 0.75 * motion)
    head.rotation.x = 0.033 * idle - stairs * 0.15
    for (const { s, arm, forearm, thigh, knee, ankle, bag } of limbs) {
      const swing = s * a * motion
      arm.rotation.x = -swing * 0.35 + 0.11 * seated
      arm.rotation.z = s * 0.07
      forearm.rotation.x = 0.18 + seated * 1.04 + 0.095 * motion
      if (bag) {
        arm.rotation.x = -0.16 * swing
        arm.rotation.z = s * 0.244
        forearm.rotation.x = 0.095
        // Компенсируем поворот плеча, оставляя небольшой запаздывающий взмах.
        bag.quaternion.copy(body.quaternion).multiply(arm.quaternion).multiply(forearm.quaternion).invert()
        bag.rotateY(body.rotation.y)
        bag.rotateX(0.097 * s * cos(stride) * motion)
        bag.rotateZ(s * (0.055 + 0.032 * idle))
      }
      const lift = Math.max(0, s * cos(stride)) * motion
      thigh.rotation.x = seated * 1.5 + swing * 0.49 + lift * (0.29 + stairs * 0.49)
      knee.rotation.x = -seated * 1.42 - lift * (0.63 + stairs * 0.54)
      ankle.rotation.x = -thigh.rotation.x - knee.rotation.x
    }
  }
  return { root, pose }
}

export async function people(scene, extra) {
  const { group, part, batch } = crowd(scene)
  const [man, cool, women] = await Promise.all([suitPassenger(), coolPassenger(), loadWomen()])
  scene.add(man.root, cool.root)
  // У каждой двери первым стоит пассажир со скелетной анимацией.
  const actors = profiles.map((_, i) => person(scene, women, group, part, i))
  actors.unshift(man)
  actors.splice(2, 0, cool)
  for (let i = 0; i < extra; i++)
    actors.push(person(scene, women, group, part, (i * 3 + 1) % profiles.length))
  return batch(actors, 'Тени пассажиров на тротуаре')
}

export async function shoppers(scene, styles, bounds) {
  const women = await loadWomen()
  const { group, part, batch } = crowd(scene)
  const actors = styles.map(([profile, side]) => person(scene, women, group, part, profile, side))
  return batch(actors, 'Тени покупателей Юрматы', bounds)
}

// У пассажиров и покупателей общие формы, но отдельные наборы матриц.
function crowd(scene) {
  const group = new T.Group(),
    parts = new Map()
  function part(parent, shape, color, x, y, z, w, h, d) {
    const node = joint(parent, x, y, z)
    node.scale.set(w, h, d)
    node.updateMatrix()
    node.matrixAutoUpdate = false
    if (!parts.has(shape)) parts.set(shape, [])
    parts.get(shape).push([node, new T.Color(color)])
  }
  function batch(actors, name, bounds) {
    const batches = []
    for (const [shape, list] of parts) {
      const mesh = new T.InstancedMesh(shape, cloth, list.length)
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      if (bounds) mesh.boundingSphere = bounds
      else mesh.frustumCulled = false
      mesh.receiveShadow = true
      list.forEach(([, color], i) => mesh.setColorAt(i, color))
      batches.push({ mesh, list })
      scene.add(mesh)
    }
    const shadows = new T.InstancedMesh(new T.PlaneGeometry(1.32, 1.04).rotateX(-PI / 2), ao, actors.length)
    shadows.name = name
    if (bounds) shadows.boundingSphere = bounds
    else shadows.frustumCulled = false
    scene.add(shadows)
    const matrix = new T.Matrix4()
    function draw() {
      group.updateMatrixWorld()
      for (const { mesh, list } of batches) {
        list.forEach(([node], i) => mesh.setMatrixAt(i, node.matrixWorld))
        mesh.instanceMatrix.needsUpdate = true
      }
      shadows.count = 0
      for (const { root } of actors) {
        const p = root.position
        if (p.y < 0.2)
          shadows.setMatrixAt(shadows.count++, matrix.makeTranslation(p.x, Math.max(0.099, p.y + 0.012), p.z))
      }
      shadows.instanceMatrix.needsUpdate = true
    }
    return { actors, draw }
  }
  return { group, part, batch }
}
