import * as T from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { embedded } from './embedded.js'
import { block, shadow } from './world.js'
import model from './models/gopnik.glb'

// Gopnik, Abrazafarolas, CC BY 4.0. В игровой копии добавлены кости спины и шеи.
// Координаты на тротуаре или крыльце, высота опоры, разворот, масштаб со знаком и цвет спортивного костюма.
const spots = [
  [-23.23, 32.12, 0.081, 2.19, 1, 0],
  [-23.02, 33.25, 0.081, 0.94, -0.94, 1],
  [-23.13, 155.3, 0.084, 1.36, 1.02, 2],
  [13.95, 3.04, 0.084, -2.35, -0.98, 2],
  [15.18, 2.91, 0.084, 2.59, 1.03, 0],
  [42.18, 2.22, 0.602, 2.86, 0.96, 1],
  [8.02, 44.1, 0.13, -1.78, -0.94, 0],
  [3.97, 118.22, 0.13, -2.04, 0.98, 1],
]

// На одном атласе находятся и лицо, и ткань. Меняем только тёмные нейтральные участки,
// оставляя белые полосы, кеды и кожу в исходных цветах.
function tracksuit(map, tint) {
  const material = new T.MeshLambertMaterial({ map })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.fabric = { value: new T.Vector3(...tint) }
    shader.fragmentShader =
      'uniform vec3 fabric;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
      vec3 rgb = diffuseColor.rgb;
      float dark = 1.0 - smoothstep(.024, .11, max(max(rgb.r, rgb.g), rgb.b));
      float skin = smoothstep(.004, .02, rgb.r - rgb.b);
      diffuseColor.rgb *= mix(vec3(1.), fabric, dark * (1. - skin));`,
      )
  }
  return material
}

export async function createGopniks(scene) {
  const { scene: source } = await embedded(model)
  const map = source.getObjectByName('Gopnik').material.map
  const suits = [
    [1, 1, 1],
    [1.35, 3.4, 6.8],
    [6.8, 1.5, 1.75],
  ].map((tint) => tracksuit(map, tint))
  const locals = spots.map(([x, z, y, angle, scale, suit], i) => {
    const root = clone(source)
    const body = root.getObjectByName('Gopnik')
    body.material = suits[suit]
    body.castShadow = body.receiveShadow = true
    root.position.set(x, y, z)
    const size = Math.abs(scale)
    root.scale.set(scale, size, size)
    root.rotation.y = angle
    scene.add(root)
    block(x, z, 0.69 * size, 0.64 * size, -angle)
    shadow(x, z, 1.43 * size, 1.25 * size, -angle, y + 0.009)
    const neck = root.getObjectByName('Neck')
    const back = root.getObjectByName('Back')
    return { x, z, angle, neck, back, mirror: Math.sign(scale), phase: i * 2.4 }
  })

  let time = 0
  return (dt, px, pz) => {
    time += dt
    for (const { x, z, angle, neck, back, mirror, phase } of locals) {
      const dx = x - px,
        dz = z - pz
      const distance = Math.hypot(dx, dz)
      const delta = Math.atan2(dx, dz) - angle
      const turn = Math.atan2(Math.sin(delta), Math.cos(delta)) * mirror
      const attention =
        (1 - T.MathUtils.smoothstep(distance, 1.6, 5)) *
        (1 - T.MathUtils.smoothstep(Math.abs(turn), 1.1, 1.9))
      const glance = 0.13 * Math.sin(time * 0.89 + phase) + 0.047 * Math.sin(time * 1.72 + phase)
      const yaw = T.MathUtils.lerp(glance, T.MathUtils.clamp(turn, -0.47, 0.47), attention)
      neck.rotation.y = T.MathUtils.damp(neck.rotation.y, yaw, 5, dt)
      neck.rotation.x = T.MathUtils.damp(
        neck.rotation.x,
        0.19 * attention + 0.035 * Math.sin(time * 2 + phase),
        4,
        dt,
      )
      back.rotation.x = 0.017 * Math.sin(time * 2.35 + phase)
    }
  }
}
