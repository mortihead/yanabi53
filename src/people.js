import { createWoman, loadWomen } from './women.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { suitPassenger } from './suit.js'
import { coolPassenger } from './coolMan.js'
import { ao } from './world.js'

const { PI } = Math
const round = new T.SphereGeometry(0.5, 10, 7)
const soft = new RoundedBoxGeometry(1, 1, 1, 1, 0.21)
const cloth = new T.MeshLambertMaterial({ flatShading: true })
const profiles = [
  { model: 0 },
  { model: 1 },
  { model: 2 },
  { suit: { jacket: 0x356762, pants: 0x303443, tie: 0xd0a367, hair: 0x482c23 } },
  { model: 0, tint: 0xffaaa4 },
  { coat: { top: 0x6896cc, jeans: [2, 1.5, 1.2], glasses: true } },
  { coat: { top: 0x629e91, jeans: [1.4, 2.5, 4.8] } },
  { model: 2, tint: 0x92cab6 },
  { suit: { jacket: 0x966847, pants: 0x443938, tie: 0x753237, hair: 0x786f65 } },
  { model: 1, tint: 0xc3b3ff },
]
const marketProfiles = [...profiles, { coat: { top: 0xc05364, jeans: [3.8, 3.2, 2.65], glasses: true } }]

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
function person(women, part, { model, tint, suit, coat }, bagSide = 0, index = 0) {
  const makeBag = (hand) => shoppingBag(hand, part, index)
  if (suit) return suitPassenger(suit, bagSide, makeBag)
  if (coat) return coolPassenger(coat, bagSide, makeBag)
  return createWoman(women, model, tint, bagSide, makeBag)
}

export async function people(scene, extra) {
  const { part, batch } = crowd(scene)
  const [man, cool, women] = await Promise.all([suitPassenger(), coolPassenger(), loadWomen()])
  const queue = profiles.map((profile) => person(women, part, profile))
  // Первые пассажиры у дверей сохраняют исходные образы и приветствие.
  queue.unshift(man)
  queue.splice(2, 0, cool)
  for (let i = 0; i < extra; i++) queue.push(person(women, part, profiles[(i * 3 + 1) % profiles.length]))
  return batch(await Promise.all(queue), 'Тени пассажиров на тротуаре')
}

export async function shoppers(scene, styles, bounds) {
  const women = await loadWomen()
  const { part, batch } = crowd(scene)
  const actors = await Promise.all(
    styles.map(([index, side]) => person(women, part, marketProfiles[index], side, index)),
  )
  return batch(actors, 'Тени покупателей Юрматы', bounds)
}

// У пассажиров и покупателей общие формы, но отдельные наборы матриц.
function crowd(scene) {
  const parts = new Map()
  function part(parent, shape, color, x, y, z, w, h, d) {
    const node = joint(parent, x, y, z)
    node.scale.set(w, h, d)
    node.updateMatrix()
    node.matrixAutoUpdate = false
    if (!parts.has(shape)) parts.set(shape, [])
    parts.get(shape).push([node, new T.Color(color)])
  }
  function batch(actors, name, bounds) {
    for (const { root } of actors) scene.add(root)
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
  return { part, batch }
}
