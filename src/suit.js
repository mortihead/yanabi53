import { legPose, strideAt, swingBag } from './gait.js'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import suit from './models/man_in_suit.glb'

// Man In Suit, jetsu, CC BY 4.0. Ссылки и описание изменений в README и на карте игры.
async function loadSuit() {
  const { scene } = await new GLTFLoader().parseAsync(suit.buffer, '')
  const mesh = scene.getObjectByName('Suit')
  mesh.material = new T.MeshLambertMaterial({ vertexColors: true })
  mesh.receiveShadow = true
  // Общая граница для всех поз, чтобы не пересчитывать вершины при каждом шаге.
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 1.24)
  return mesh
}

const { sin, cos, PI } = Math
const { lerp, damp } = T.MathUtils

let template, pants
const wardrobe = new Map()

// У пиджака и брюк одинаковый цвет, а полы пиджака перекрывают пояс.
// Находим брюки по связанным треугольникам, начиная от штанин ниже пиджака.
function trouserVertices({ attributes: { position }, index }) {
  const pants = new Set()
  const adjacent = Array.from({ length: position.count }, () => [])
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i),
      b = index.getX(i + 1),
      c = index.getX(i + 2)
    adjacent[a].push(b)
    adjacent[b].push(c)
    adjacent[c].push(a)
  }
  for (let i = 0; i < position.count; i++) if (position.getY(i) < 0.8) pants.add(i)
  for (const i of pants) for (const n of adjacent[i]) pants.add(n)
  return pants
}

function dress(geometry, outfit, bagSide) {
  const variants = wardrobe.get(outfit) ?? new Map()
  if (variants.has(bagSide)) return variants.get(bagSide)
  const dressed = geometry.clone()
  const { color, position } = dressed.attributes
  pants ??= trouserVertices(geometry)
  const shade = new T.Color()
  for (let i = 0; i < color.count; i++) {
    const original = shade.fromBufferAttribute(color, i).getHex(T.LinearSRGBColorSpace)
    if (original === 0x08090f) {
      const fly = position.getY(i) < 0.97 && Math.abs(position.getX(i)) < 0.016
      if (pants.has(i) || fly) {
        if (!outfit.pants) continue
        shade.setHex(outfit.pants)
      } else shade.setHex(outfit.jacket)
    } else if (original === 0x12091a) shade.setHex(outfit.tie)
    else if (original === 0x090502) shade.setHex(outfit.hair)
    else if (original === 0xbc6e4c) {
      // Сгибаем пальцы вокруг ручки сумки или обода руля.
      const y = position.getY(i),
        x = position.getX(i)
      if (y < 0.825 && (outfit.gripBoth || Math.sign(x) === bagSide)) {
        const angle = Math.min(2.55, (0.825 - y) / 0.034)
        const radius = Math.max(0.018, Math.abs(x) - 0.214)
        position.setY(i, 0.825 - sin(angle) * radius)
        position.setX(i, x - Math.sign(x) * radius * (1 - cos(angle)))
      }
      continue
    } else continue
    color.setXYZ(i, shade.r, shade.g, shade.b)
  }
  if (outfit.gripBoth || bagSide) dressed.computeVertexNormals()
  variants.set(bagSide, dressed)
  wardrobe.set(outfit, variants)
  return dressed
}

export async function suitPassenger(outfit, bagSide, makeBag) {
  const mesh = clone(await (template ??= loadSuit()))
  if (outfit) mesh.geometry = dress(mesh.geometry, outfit, bagSide)
  const root = new T.Group()
  root.name = outfit ? 'Man In Suit' : 'Пассажир в костюме'
  root.add(mesh)
  const bone = (name) => mesh.skeleton.getBoneByName(name)
  const hips = bone('hips'),
    chest = bone('chest'),
    head = bone('head')
  const legs = ['L', 'R'].map((side, i) => {
    const knee = bone('knee' + side),
      ankle = bone('ankle' + side)
    return {
      s: i === 0 ? -1 : 1,
      thigh: bone('thigh' + side),
      knee,
      ankle,
      upper: -knee.position.y,
      lower: -ankle.position.y,
      arm: bone('arm' + side),
      elbow: bone('elbow' + side),
    }
  })
  // У этой модели кисть и предплечье привязаны к одной кости.
  const bag = bagSide ? makeBag(bone(bagSide < 0 ? 'elbowL' : 'elbowR')) : null
  if (bag) bag.position.set(-bagSide * 0.005, -0.34, -0.034)
  let phase = 0,
    walk = 0,
    climb = 0
  function pose(t, dt, speed, seated, inside, stairs) {
    if (!dt) phase = walk = climb = 0
    walk = damp(walk, Math.min(1, speed / 0.9), 12, dt)
    climb = damp(climb, stairs, 15, dt)
    const motion = walk * (1 - seated)
    const halfStep = lerp(0.285, 0.145, climb)
    phase = (phase + (dt * speed * PI) / (2 * halfStep)) % (2 * PI)
    const breath = sin(t * 2.3)
    const sway = sin(phase) * motion
    // Высота прохода в салоне 1,59 м. Сгибаем колени и наклоняем спину.
    const duck = T.MathUtils.smoothstep(inside, 0.32, 1) * (1 - seated)
    const crouch = sin(PI * seated)
    const drop = motion * (0.014 + 0.046 * cos(phase) ** 2 + 0.045 * climb)
    hips.position.y = lerp(0.898 - drop - 0.166 * duck, 0.575, seated)
    hips.position.x = -0.024 * sway + 0.008 * sin(t * 1.3) * (1 - motion)
    chest.rotation.x = -0.02 + 0.013 * breath - 0.068 * motion - 0.24 * crouch - 0.43 * duck
    chest.rotation.y = -0.08 * cos(phase) * motion
    head.rotation.y = (0.24 * sin(t * 0.97) + 0.085 * sin(t * 1.65)) * (1 - motion * 0.85)
    head.rotation.x = 0.025 * breath - 0.13 * climb + 0.13 * crouch + 0.19 * duck
    for (const leg of legs) {
      const { s, arm, elbow } = leg
      const step = (phase + (s === 1 ? 0 : PI)) % (2 * PI)
      const lift = Math.max(0, sin(step)) ** 2 * motion
      const stride = strideAt(step)
      const forward = halfStep * stride * motion + 0.405 * seated
      const down = hips.position.y - 0.085 - lift * (0.094 + 0.16 * climb)
      legPose(leg, down, forward, -0.18 * lift)
      if (bag && bagSide === s) {
        arm.rotation.set(-0.115 * stride * motion, 0, s * 0.22)
        elbow.rotation.x = 0.11
        swingBag(bag, root, s, 0.09 * s * cos(phase) * motion)
        continue
      }
      arm.rotation.x = -0.32 * stride * motion + 0.07 * seated + 0.014 * breath
      arm.rotation.z = s * (0.02 + 0.04 * motion)
      elbow.rotation.x = 0.065 + 0.17 * motion + 0.88 * seated
      elbow.rotation.z = -s * 0.34 * seated
    }
  }
  return { root, pose }
}
