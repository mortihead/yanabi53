import * as T from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { embedded } from './embedded.js'
import { legPose, strideAt, swingBag } from './gait.js'
import modern from './models/modern_indian_woman.glb'
import maxine from './models/maxine.glb'
import woman from './models/woman.glb'

const { PI, sin, cos } = Math
const { damp, lerp, smoothstep } = T.MathUtils
const models = [
  [modern, 'Modern Indian Woman', 'outfit_top'],
  [maxine, 'Maxine', 'Topmat'],
  [woman, 'Woman', 'avaturn_look_0_material'],
]

// У каждого персонажа свой скелет. Геометрия и текстуры общие для всех остановок и рынка.
let templates
export function loadWomen() {
  return (templates ??= Promise.all(
    models.map(async ([model, name]) => {
      const { scene } = await embedded(model)
      scene.name = name
      scene.traverse((part) => {
        if (!part.isSkinnedMesh) return
        const { map, name, alphaTest } = part.material
        part.material = new T.MeshLambertMaterial({ name, map, alphaTest, side: T.DoubleSide })
        part.receiveShadow = true
        part.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 1.24)
      })
      return scene
    }),
  ).catch((error) => {
    templates = undefined
    throw error
  }))
}

// Перекат кеда с пятки на носок. Координаты крайних точек подошвы относительно щиколотки
// у Modern Indian Woman отличаются от двух других моделей.
function sneakerStep(leg, step, down, halfStep, motion, climb, seated, sway) {
  const k = step / PI
  const lift = Math.max(0, sin(step)) ** 2
  // Скорость переноса в начале и конце совпадает со скоростью опоры.
  const stride = k < 1 ? 4 * smoothstep(k, 0, 1) - 1 - 2 * k : 3 - 2 * k
  const heel = 1 - smoothstep(Math.abs(k - 0.94), 0, 0.28)
  const toe = 1 - smoothstep(Math.min(Math.abs(k - 0.17), 2.17 - k), 0, 0.43)
  const pitch = (0.25 * heel - 0.39 * toe) * motion * (1 - climb)
  const roll = Math.max(-0.2 * sin(pitch), 0.045 * sin(pitch))
  const height = down - roll - lift * motion * (0.043 + 0.19 * climb)
  // Компенсируем движение таза, чтобы опорная стопа не ездила поперёк тротуара.
  const tilt = ((leg.s * (0.012 * lift - 0.044) - sway) * motion) / height
  leg.thigh.rotation.z = tilt
  leg.ankle.rotation.z = -tilt
  legPose(leg, height / cos(tilt), halfStep * stride * motion + leg.upper * seated, pitch)
}

// В положении привязки большой палец отведён, а остальные пальцы растопырены.
// Для пустой ладони сводим пальцы, для сумки обхватываем ручки каждой фалангой.
function poseFingers(joint, side, holding) {
  const spread = [-0.205, -0.02, 0.145, 0.4]
  for (const [i, name] of ['Index', 'Middle', 'Ring', 'Pinky'].entries()) {
    const finger = 'Hand' + name
    joint(finger + '1').rotation.set(0, side * spread[i], -side * (holding ? 1.15 : 0.06 + i * 0.022))
    joint(finger + '2').rotation.z = -side * (holding ? 1.06 : 0.14 + i * 0.034)
    joint(finger + '3').rotation.z = -side * (holding ? 0.56 : 0.07)
  }
  joint('HandThumb1').rotation.set(0, -side * (holding ? 0.68 : 0.59), side * (holding ? -0.13 : 0.26))
  joint('HandThumb2').rotation.y = -side * 0.14
}

export function createWoman(templates, type, tint, bagSide, makeBag) {
  const root = clone(templates[type])
  // Все части модели привязаны к одной и той же иерархии костей.
  let skeleton
  root.traverse((part) => {
    if (!part.isSkinnedMesh) return
    skeleton ??= part.skeleton
    part.skeleton = skeleton
    if (part.material.name !== models[type][2] || !tint) return
    part.material = part.material.clone()
    part.material.color.setHex(tint)
  })
  const bone = (name) => root.getObjectByName(name)
  const hips = bone('Hips'),
    spine = bone('Spine'),
    head = bone('Head')
  const height = hips.position.y
  const modern = type === 0
  const strideLength = [0.29, 0.28, 0.237][type]
  const legs = ['Left', 'Right'].map((side, i) => {
    const s = i ? 1 : -1
    const joint = (name) => bone(side + name)
    const thigh = joint('UpLeg'),
      knee = joint('Leg'),
      ankle = joint('Foot')
    if (modern) thigh.rotation.order = 'ZXY'
    const hand = joint('Hand'),
      fingers = joint('HandMiddle1')
    const bag = bagSide === s ? makeBag(hand) : null
    if (bag) {
      bag.position.copy(fingers.position)
      bag.position.y -= 0.018
    }
    if (modern) poseFingers(joint, s, !!bag)
    else {
      fingers.rotation.z = -s * (bag ? 1.2 : 0.23)
      joint('HandMiddle2').rotation.z = -s * (bag ? 1.15 : 0.2)
    }
    return {
      s,
      thigh,
      knee,
      ankle,
      upper: Math.hypot(knee.position.y, knee.position.z),
      lower: Math.hypot(ankle.position.y, ankle.position.z),
      thighAngle: Math.atan2(knee.position.z, -knee.position.y),
      shinAngle: Math.atan2(ankle.position.z, -ankle.position.y),
      arm: joint('Arm'),
      elbow: joint('ForeArm'),
      hand,
      bag,
    }
  })
  let phase = type * 2,
    walk = 0,
    climb = 0
  function pose(t, dt, speed, seated, inside, stairs) {
    if (!dt) walk = climb = 0
    walk = damp(walk, Math.min(1, speed / 0.9), 12, dt)
    climb = damp(climb, stairs, 15, dt)
    const motion = walk * (1 - seated)
    const halfStep = lerp(strideLength, 0.14, climb)
    phase = (phase + (dt * speed * PI) / (2 * halfStep)) % (2 * PI)
    const breath = sin(t * 2.1 + type)
    const duck = smoothstep(inside, 0.32, 1) * (1 - seated)
    const bend = sin(PI * seated)
    const bounce = modern ? 0.038 : halfStep ** 2 / 1.65
    const drop = motion * (0.008 + bounce * cos(phase) ** 2 + 0.045 * climb)
    hips.position.y = lerp(height - drop - 0.16 * duck, 0.57, seated)
    hips.position.x = -0.024 * sin(phase) * motion + 0.008 * breath * (1 - motion)
    spine.rotation.set(
      -0.02 + 0.012 * breath - (modern ? 0.026 : 0.065) * motion - 0.23 * bend - 0.4 * duck,
      -0.09 * cos(phase) * motion,
      0.022 * motion * sin(phase),
    )
    head.rotation.set(
      (type === 2 ? -0.1 : -0.045) + 0.024 * breath - 0.13 * climb + 0.19 * duck,
      0.24 * sin(t + type) * (1 - 0.8 * motion),
      0,
    )
    for (const leg of legs) {
      const { s, arm, elbow, hand, bag } = leg
      const step = (phase + (s === 1 ? 0 : PI)) % (2 * PI)
      const stride = (modern ? -cos(step) : strideAt(step)) * motion
      const down = leg.upper + leg.lower + hips.position.y - height
      if (modern) sneakerStep(leg, step, down, halfStep, motion, climb, seated, hips.position.x)
      else {
        const lift = Math.max(0, sin(step)) ** 2 * motion
        legPose(
          leg,
          down - lift * (0.09 + 0.15 * climb),
          halfStep * stride + leg.upper * seated,
          -0.19 * lift,
        )
      }
      // Положение колен и пяток в исходной позе различается у трёх скелетов.
      leg.thigh.rotation.x += leg.thighAngle
      leg.knee.rotation.x += leg.shinAngle - leg.thighAngle
      leg.ankle.rotation.x -= leg.shinAngle
      // В привязке руки вытянуты вдоль X. Ладонь с сумкой держим чуть дальше от бедра.
      if (modern && !bag) {
        // У этой модели в исходной позе уже есть сгиб предплечья около 17 градусов.
        // Кисть отстаёт от взмаха, а при посадке рука ложится на колени.
        arm.rotation.set(
          -0.25 * stride + lerp(-0.04, 0.1, seated),
          0,
          -s * (PI / 2 - lerp(0.125, 0.04, seated)),
        )
        elbow.rotation.set(0, s * lerp(-0.1 - 0.085 * stride, 1.07, seated), -s * 0.24 * seated)
        hand.rotation.set(
          -s * 0.18 * (1 - seated),
          s * (0.046 * (1 - seated) + 0.081 * sin(step) * motion),
          -s * 0.12 * (1 - seated),
        )
      } else {
        arm.rotation.set(
          -(bag ? 0.14 : 0.31) * stride + 0.1 * seated,
          0,
          -s * (PI / 2 - (bag ? 0.33 : 0.16) + seated * 0.12),
        )
        elbow.rotation.set(0, s * (0.14 + (bag ? 0 : 0.14 * motion) + 0.93 * seated), -s * 0.24 * seated)
      }
      if (bag) swingBag(bag, root, s, s * 0.1 * cos(phase) * motion)
    }
  }
  return { root, pose }
}
