import * as T from 'three'
import { suitPassenger } from './suit.js'

const { sin, cos } = Math
const vector = (x, y, z) => new T.Vector3(x, y, z)

const uniform = { jacket: 0x325782, hair: 0x574e46, tie: 0x832a28, gripBoth: true }

// Обод вращается в наклонной плоскости. Решаем положение локтя по длинам плеча и предплечья.
function grip(arm, elbow, side) {
  const upper = elbow.position.clone()
  const lower = vector(side * 0.009, -0.337, -0.034)
  const a = upper.length(),
    b = lower.length()
  upper.normalize()
  lower.normalize()
  const reach = vector(),
    bend = vector(),
    forearm = vector()
  const inverse = new T.Quaternion()
  return (target) => {
    reach.subVectors(target, arm.position)
    const d = reach.length()
    reach.normalize()
    const along = (a * a + d * d - b * b) / (2 * d)
    bend.set(side * 0.45, -1, 0)
    bend.addScaledVector(reach, -bend.dot(reach)).setLength(Math.sqrt(Math.max(0, a * a - along * along)))
    bend.addScaledVector(reach, along)
    forearm.copy(reach).multiplyScalar(d).sub(bend).normalize()
    arm.quaternion.setFromUnitVectors(upper, bend.normalize())
    forearm.applyQuaternion(inverse.copy(arm.quaternion).invert())
    elbow.quaternion.setFromUnitVectors(lower, forearm)
  }
}

export async function driver(parent, assembly) {
  const { root, pose } = await suitPassenger(uniform)
  root.name = 'Водитель ЛиАЗа'
  root.position.set(-0.58, 1.025, -4.1)
  parent.add(root)
  pose(0, 0, 0, 1, 1, 0)
  const mesh = root.getObjectByName('Suit')
  const bone = (name) => mesh.skeleton.getBoneByName(name)
  const head = bone('head'),
    chest = bone('chest'),
    hips = bone('hips')
  hips.position.x = 0
  chest.rotation.x = -0.055
  const cap = assembly(head)
  const navy = 0x20344e,
    brass = 0xd3a35b
  cap.part(new T.CylinderGeometry(0.113, 0.1, 0.068, 24).scale(1, 1, 1.14), navy, 0, 0.23, -0.007)
  cap.part(new T.SphereGeometry(1, 24, 10).scale(0.121, 0.043, 0.139), 0x365985, 0, 0.257, -0.014)
  cap.part(new T.SphereGeometry(1, 24, 8).scale(0.101, 0.009, 0.085), 0x152333, 0, 0.194, -0.096, -0.105)
  cap.disc(0, 0.229, -0.133, 0.017, 0.007, brass)
  cap.disc(0, 0.229, -0.138, 0.009, 0.005, navy)
  for (const s of [-1, 1]) {
    cap.part(
      new T.SphereGeometry(1, 12, 7).scale(0.025, 0.008, 0.007),
      0x483a32,
      s * 0.018,
      0.079,
      -0.124,
      0,
      s * 0.37,
      -s * 0.18,
    )
    cap.disc(s * 0.097, 0.216, -0.056, 0.006, 0.008, brass, true)
  }
  cap.finish()
  const wheel = assembly(parent)
  wheel.part(new T.TorusGeometry(0.212, 0.014, 9, 48), 0x232322, 0, 0, 0)
  wheel.disc(0, 0, 0, 0.058, 0.051, 0x353639)
  wheel.disc(0, 0, 0.029, 0.035, 0.01, 0x99978c)
  for (const s of [-1, 1]) wheel.box(s * 0.122, 0, 0, 0.176, 0.027, 0.02, 0x343436, 0.006)
  wheel.box(0, -0.125, 0, 0.027, 0.17, 0.02, 0x343436, 0.006)
  const rim = wheel.finish()
  rim.name = 'Руль'
  rim.position.set(-0.58, 1.843, -4.535)
  rim.rotation.x = -0.96
  const hands = ['L', 'R'].map((side, i) => grip(bone('arm' + side), bone('elbow' + side), i ? 1 : -1))
  const target = vector()
  root.updateMatrix()
  hips.updateMatrix()
  chest.updateMatrix()
  const toChest = root.matrix.clone().multiply(hips.matrix).multiply(chest.matrix).invert()
  let t = 0
  return (dt, turn, doors) => {
    if (!dt) {
      t = 0
      rim.rotation.z = 0
    }
    t += dt
    rim.rotation.z = T.MathUtils.damp(rim.rotation.z, turn * 0.48, 5, dt)
    rim.updateMatrix()
    for (const [i, hold] of hands.entries()) {
      target
        .set(i ? 0.21 : -0.21, 0.03, 0)
        .applyMatrix4(rim.matrix)
        .applyMatrix4(toChest)
      hold(target)
    }
    head.rotation.y = 0.054 * sin(t * 1.17) + rim.rotation.z * 0.61 - doors * (0.62 + 0.18 * cos(t * 1.3))
    head.rotation.x = 0.064 + 0.022 * sin(t * 1.7) - doors * 0.09
  }
}
