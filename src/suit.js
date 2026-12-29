import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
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

const { sin, cos, PI, hypot, atan2, acos } = Math
const { lerp, damp, clamp } = T.MathUtils

// Длины берём из привязки модели. Колено сгибается, пока опорная стопа остаётся на земле.
function legPose({ thigh, knee, ankle, upper, lower }, down, forward, toe) {
  const reach = clamp(hypot(down, forward), Math.abs(upper - lower) + 0.001, upper + lower)
  const angle = acos(clamp((reach * reach - upper * upper - lower * lower) / (2 * upper * lower), -1, 1))
  thigh.rotation.x = atan2(forward, down) + atan2(lower * sin(angle), upper + lower * cos(angle))
  knee.rotation.x = -angle
  ankle.rotation.x = toe - thigh.rotation.x - knee.rotation.x
}

export async function suitPassenger() {
  const mesh = await loadSuit()
  const root = new T.Group()
  root.name = 'Пассажир в костюме'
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
      // Во время опоры стопа идёт назад с той же скоростью, что и корпус вперёд.
      const k = (step % PI) / PI
      const stride = step < PI ? 2 * T.MathUtils.smoothstep(k, 0, 1) - 1 : 1 - 2 * k
      const forward = halfStep * stride * motion + 0.405 * seated
      const down = hips.position.y - 0.085 - lift * (0.094 + 0.16 * climb)
      legPose(leg, down, forward, -0.18 * lift)
      arm.rotation.x = -0.32 * stride * motion + 0.07 * seated + 0.014 * breath
      arm.rotation.z = s * (0.02 + 0.04 * motion)
      elbow.rotation.x = 0.065 + 0.17 * motion + 0.88 * seated
      elbow.rotation.z = -s * 0.34 * seated
    }
  }
  return { root, pose }
}
