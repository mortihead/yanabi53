import { MathUtils } from 'three'

const { PI, sin, cos, hypot, atan2, acos } = Math
const { clamp, smoothstep } = MathUtils

// На опоре стопа смещается назад со скоростью корпуса.
export function strideAt(step) {
  const k = (step % PI) / PI
  return step < PI ? 2 * smoothstep(k, 0, 1) - 1 : 1 - 2 * k
}

// Длины берём из привязки модели. Колено сгибается, пока опорная стопа остаётся на земле.
export function legPose({ thigh, knee, ankle, upper, lower }, down, forward, toe) {
  const reach = clamp(hypot(down, forward), Math.abs(upper - lower) + 0.001, upper + lower)
  const angle = acos(clamp((reach * reach - upper * upper - lower * lower) / (2 * upper * lower), -1, 1))
  thigh.rotation.x = atan2(forward, down) + atan2(lower * sin(angle), upper + lower * cos(angle))
  knee.rotation.x = -angle
  ankle.rotation.x = toe - thigh.rotation.x - knee.rotation.x
}

// Ручки следуют за кистью, а сумка остаётся вертикальной и слегка раскачивается.
export function swingBag(bag, root, side, swing) {
  bag.parent.getWorldQuaternion(bag.quaternion).invert().multiply(root.quaternion)
  bag.rotateX(swing)
  bag.rotateZ(side * 0.045)
  bag.updateWorldMatrix(false, true)
}
