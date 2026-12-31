import * as T from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { swingBag } from './gait.js'
import { embedded } from './embedded.js'
import model from './models/cool_man.glb'

// Cool Man, ardhanaputra, CC BY 4.0. Ссылки и описание адаптации на карте и в README.
let template
async function loadCoolMan() {
  const gltf = await embedded(model)
  gltf.scene.traverse((part) => {
    if (!part.isSkinnedMesh) return
    part.receiveShadow = true
    part.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 1.25)
    const { name, map, color } = part.material
    part.material = new T.MeshLambertMaterial({ name, map, color })
  })
  return gltf
}

function dress(scene, outfit) {
  let skeleton
  scene.traverse((part) => {
    if (!part.isSkinnedMesh) return
    // У всех десяти частей GLB одна иерархия костей.
    skeleton ??= part.skeleton
    part.skeleton = skeleton
    if (!outfit) return
    const name = part.material.name
    if (name.startsWith('Wolf3D_Glasses')) part.visible = !!outfit.glasses
    if (name.startsWith('Wolf3D_Outfit_Top')) {
      part.material = part.material.clone()
      part.material.color.setHex(outfit.top)
    }
    if (name.startsWith('Wolf3D_Outfit_Bottom')) {
      part.material = part.material.clone()
      // На исходной текстуре почти чёрные джинсы. Сохраняем складки и высветляем ткань.
      part.material.color.setRGB(...outfit.jeans)
    }
  })
}

// Сохраняем сгиб локтя из клипа и направляем кисть с грузом вниз, чуть в сторону от бедра.
// Вращение плеча вычисляем в системе его родителя, поскольку модель развёрнута на 180 градусов.
function carry(root, side, joint, makeBag) {
  const prefix = side < 0 ? 'Left' : 'Right'
  const arm = joint(prefix + 'Arm')
  const bag = makeBag(joint(prefix + 'Hand'))
  bag.position.set(0, 0.105, 0.006)
  const direction = new T.Vector3(),
    target = new T.Vector3()
  const rotation = new T.Quaternion()
  return (swing) => {
    bag.getWorldPosition(direction)
    arm.parent.worldToLocal(direction).sub(arm.position).normalize()
    arm.parent.getWorldQuaternion(rotation).invert().multiply(root.quaternion)
    target
      .set(side * 0.34, -1, -0.07 + swing)
      .normalize()
      .applyQuaternion(rotation)
    arm.quaternion.premultiply(rotation.setFromUnitVectors(direction, target))
    swingBag(bag, root, side, swing * 0.68)
  }
}

export async function coolPassenger(outfit, bagSide, makeBag) {
  const source = await (template ??= loadCoolMan().catch((error) => {
    template = undefined
    throw error
  }))
  const scene = clone(source.scene)
  const { animations } = source
  dress(scene, outfit)
  const root = new T.Group()
  root.name = outfit ? 'Cool Man в пальто' : 'Cool Man'
  const facing = new T.Group()
  facing.rotation.y = Math.PI
  facing.add(scene)
  root.add(facing)
  const mixer = new T.AnimationMixer(scene)
  function action(name) {
    const clip = T.AnimationClip.findByName(animations, name)
    const a = mixer.clipAction(clip).play()
    a.paused = true
    return a
  }
  const greet = action('salute'),
    walk = action('walking'),
    sit = action('sit')
  const corrections = []
  function joint(name) {
    const bone = scene.getObjectByName(name)
    corrections.push({ bone, rotation: bone.quaternion.clone() })
    return bone
  }
  const spine = joint('Spine'),
    head = joint('Head')
  const legs = ['Left', 'Right'].map((side) => ({
    thigh: joint(side + 'UpLeg'),
    knee: joint(side + 'Leg'),
    foot: joint(side + 'Foot'),
  }))
  const swing = bagSide ? carry(root, bagSide, joint, makeBag) : null
  const { damp, smoothstep } = T.MathUtils
  let moving = 0,
    climbing = 0,
    idle = 0
  function pose(t, dt, speed, seated, inside, stairs) {
    if (!dt) moving = climbing = idle = walk.time = sit.time = 0
    // Отсчёт приветствия начинается заново при возвращении к павильону.
    idle = outfit || speed || inside ? 0 : idle + dt
    greet.time = Math.min(greet.getClip().duration, idle)
    moving = damp(moving, Math.min(1, speed / 0.85), 14, dt)
    climbing = damp(climbing, stairs, 15, dt)
    // В исходном цикле два шага занимают 1,685 м. По лестнице шаг короче.
    const phase = walk.getClip().duration
    walk.time = (walk.time + (speed * dt * phase) / (1.685 - climbing * 0.94)) % phase
    sit.time = seated ? (sit.time + dt) % sit.getClip().duration : 0
    walk.weight = moving * (1 - seated)
    sit.weight = seated
    greet.weight = (1 - moving) * (1 - seated)
    // Возвращаем исходные повороты до смешивания, иначе наклон накапливается на паузах.
    for (const { bone, rotation } of corrections) bone.quaternion.copy(rotation)
    mixer.update(0)
    for (const { bone, rotation } of corrections) rotation.copy(bone.quaternion)
    const duck = smoothstep(inside, 0.36, 1) * (1 - seated)
    const bend = Math.sin(Math.PI * seated)
    facing.position.y = -0.127 * duck + 0.004 * seated + 0.083 * bend
    spine.rotateX(0.62 * duck + 0.29 * bend)
    head.rotateX(-0.2 * duck)
    head.rotateY(Math.sin(t * 1.2) * (1 - moving) * 0.115)
    legs.forEach(({ thigh, knee, foot }, i) => {
      const lift = climbing * Math.max(0, Math.cos((2 * Math.PI * walk.time) / phase) * (i ? -1 : 1))
      const flex = 0.49 * duck + 0.29 * lift
      thigh.rotateX(flex)
      knee.rotateX(-2 * flex)
      foot.rotateX(flex)
    })
    if (swing) swing(-bagSide * 0.145 * moving * Math.sin((2 * Math.PI * walk.time) / phase))
  }
  return { root, pose }
}
