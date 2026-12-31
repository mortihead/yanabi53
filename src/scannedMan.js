import * as T from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { embedded } from './embedded.js'
import { legPose, strideAt, swingBag } from './gait.js'
import model from './models/nathan.glb'

const { sin, cos, PI } = Math
const { damp, lerp, smoothstep } = T.MathUtils
let template

async function loadMan() {
  const { scene, animations } = await embedded(model)
  const mesh = scene.getObjectByName('Nathan')
  mesh.receiveShadow = true
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 1.24)
  mesh.material = new T.MeshLambertMaterial({ map: mesh.material.map })
  return { mesh, clip: animations[0] }
}

// Маска исключает голову, кисти и кеды. На границах рукавов сохраняем тёплый тон кожи.
// Рисунок ткани, геометрия и ключи движения общие для всех экземпляров.
function dress(mesh, outfit) {
  const material = mesh.material.clone()
  material.onBeforeCompile = (shader) => {
    shader.uniforms.shirt = { value: new T.Color(outfit.shirt) }
    shader.uniforms.jeans = { value: new T.Color(...outfit.jeans) }
    shader.vertexShader =
      'attribute float _cloth; varying float cloth;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncloth = _cloth;')
    shader.fragmentShader =
      'varying float cloth; uniform vec3 shirt, jeans;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        #include <map_fragment>
        float fabric = smoothstep(.1,.8,cloth) * smoothstep(.78,1.05,diffuseColor.b / max(.002,diffuseColor.r));
        vec3 dye = mix(jeans,shirt,smoothstep(.15,.31,diffuseColor.b));
        diffuseColor.rgb *= mix(vec3(1.),dye,fabric);
      `,
      )
  }
  material.userData.shirt = outfit.shirt
  mesh.material = material
}

export async function scannedPassenger(outfit, bagSide, makeBag) {
  const source = await (template ??= loadMan().catch((error) => {
    template = undefined
    throw error
  }))
  const mesh = clone(source.mesh)
  if (outfit) dress(mesh, outfit)
  const root = new T.Group()
  root.name = outfit ? 'Покупатель в футболке' : 'Пассажир в футболке'
  root.add(mesh)
  const bone = (name) => mesh.skeleton.getBoneByName(name)
  const hips = bone('hips'),
    spine = bone('spine'),
    head = bone('head')
  const legs = ['L', 'R'].map((side, i) => {
    const knee = bone('knee' + side),
      ankle = bone('ankle' + side)
    return {
      side: i ? 1 : -1,
      thigh: bone('thigh' + side),
      knee,
      ankle,
      upper: -knee.position.y,
      lower: -ankle.position.y,
      arm: bone('arm' + side),
      elbow: bone('elbow' + side),
      hand: bone('hand' + side),
    }
  })
  const bag = bagSide ? makeBag(legs[bagSide < 0 ? 0 : 1].hand) : null
  if (bag) {
    const side = bagSide < 0 ? 'L' : 'R'
    bone('grip' + side).rotation.z = -bagSide * 0.48
    bone('tips' + side).rotation.z = -bagSide * 0.63
    bag.position.set(bagSide < 0 ? -0.014 : 0, -0.106, bagSide < 0 ? -0.02 : -0.036)
  }
  const direction = new T.Vector3(),
    target = new T.Vector3(),
    inverse = new T.Quaternion()
  const tracks = source.clip.tracks.map((track) => {
    const [name, property] = track.name.split('.')
    const target = bone(name)[property]
    return { target, base: target.clone(), sample: target.clone(), curve: track.createInterpolant() }
  })
  let distance = 0,
    motion = 0,
    climb = 0
  function pose(t, dt, speed, seated, inside, stairs) {
    if (!dt) distance = motion = climb = 0
    motion = damp(motion, Math.min(1, speed / 0.85), 14, dt)
    climb = damp(climb, stairs, 15, dt)
    // Ключи цикла привязаны к пройденным метрам. Горизонтальный перенос задаёт маршрут.
    const cycle = source.clip.duration
    distance = (distance + speed * dt * (1 + climb)) % cycle
    const phase = (2 * PI * distance) / cycle
    const duck = smoothstep(inside, 0.26, 0.99) * (1 - seated)
    const transfer = Math.max(duck, climb, seated)
    const walk = motion * (1 - seated) * (1 - Math.max(duck, climb))
    for (const { target, base, sample, curve } of tracks) {
      target.copy(base)
      if (!walk) continue
      sample.fromArray(curve.evaluate(distance))
      if (target.isQuaternion) target.slerp(sample, walk)
      else target.lerp(sample, walk)
    }
    const breath = sin(t * 2.15)
    const bend = sin(PI * seated)
    spine.rotateX(-0.02 + 0.012 * breath - 0.43 * duck - 0.28 * bend)
    head.rotateX(0.018 * breath + 0.17 * duck + 0.11 * bend)
    head.rotateY(0.24 * sin(t * 0.97) * (1 - 0.9 * motion))
    hips.position.y = lerp(hips.position.y - 0.166 * duck - 0.03 * climb, 0.565, seated)
    for (const leg of legs) {
      const { side, arm, elbow } = leg
      // На ступенях и в низком салоне меняем длину шага и положение коленей.
      const step = (phase + (side === 1 ? PI : 0)) % (2 * PI)
      if (transfer > 0.001) {
        const { thigh, knee, ankle } = leg
        const a = thigh.rotation.x,
          b = knee.rotation.x,
          c = ankle.rotation.x
        const lift = Math.max(0, sin(step)) ** 2 * motion * (1 - seated)
        const forward = 0.145 * strideAt(step) * motion * (1 - seated) + 0.407 * seated
        legPose(leg, hips.position.y - 0.086 - lift * (0.08 + 0.135 * climb), forward, -0.17 * lift)
        thigh.rotation.x = lerp(a, thigh.rotation.x, transfer)
        knee.rotation.x = lerp(b, knee.rotation.x, transfer)
        ankle.rotation.x = lerp(c, ankle.rotation.x, transfer)
      }
      if (bag && side === bagSide) {
        arm.rotation.set(-0.065 * strideAt(step) * motion, 0, 0)
        elbow.rotation.set(0.05, 0, 0)
        bag.getWorldPosition(direction)
        arm.parent.worldToLocal(direction).sub(arm.position).normalize()
        arm.parent.getWorldQuaternion(inverse).invert().multiply(root.quaternion)
        target
          .set(side * 0.31, -1, -0.08 + 0.085 * strideAt(step) * motion)
          .normalize()
          .applyQuaternion(inverse)
        arm.quaternion.premultiply(inverse.setFromUnitVectors(direction, target))
        swingBag(bag, root, side, 0.075 * side * cos(phase) * motion)
      } else {
        arm.rotateZ(-side * (0.15 + 0.16 * seated) * (1 - walk))
        arm.rotateX((0.012 * breath + 0.015 * seated) * (1 - walk))
        elbow.rotateX(0.64 * seated)
        elbow.rotateZ(-side * 0.28 * seated)
      }
    }
  }
  return { root, pose }
}
