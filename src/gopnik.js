import * as T from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { embedded } from './embedded.js'
import { block, shadow } from './world.js'
import model from './models/gopnik.glb'
import hey from './sounds/gopnik-hey.mp3'
import find from './sounds/gopnik-find.mp3'
import bus from './sounds/gopnik-bus.mp3'
import rode from './sounds/gopnik-rode.mp3'
import seeds from './sounds/gopnik-seeds.mp3'
import pavement from './sounds/gopnik-pavement.mp3'

// Gopnik, Abrazafarolas, CC BY 4.0. В игровой копии разделены рукав и колено, добавлены скелет и анимация глотка.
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

const { smoothstep, damp, clamp, lerp } = T.MathUtils
const greeting = [
  { text: 'Эй, есть сигаретка?', recording: hey },
  { text: 'А если найду?', recording: find },
]
const conversations = [
  [
    { text: 'Слышь, сто десятый ушёл?', recording: bus },
    { text: 'Да мы ж на нём приехали!', recording: rode },
  ],
  [
    { text: 'Семки остались?', recording: seeds },
    { text: 'Ага. Вон, на асфальте.', recording: pavement },
  ],
]

function smokeTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, '#f4f6ff')
  gradient.addColorStop(0.42, '#e1ecff73')
  gradient.addColorStop(1, '#d6e8ff00')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(canvas)
}

function cigarette(root, jaw, map) {
  const paper = new T.Mesh(
    new T.CylinderGeometry(0.0044, 0.0044, 0.083, 8).translate(0, -0.0415, 0),
    new T.MeshLambertMaterial({ color: 0xeee4d0 }),
  )
  paper.name = 'Сигарета'
  paper.rotation.x = 0.94
  paper.position.set(-0.006, -0.011, -0.084)
  jaw.add(paper)
  const ember = new T.Mesh(new T.SphereGeometry(0.005, 8, 6), new T.MeshBasicMaterial())
  ember.position.y = -0.083
  paper.add(ember)
  // После выдоха дым поднимается независимо от поворота головы.
  const trail = new T.Group()
  trail.name = 'Дым'
  trail.visible = false
  root.add(trail)
  const wisps = Array.from({ length: 10 }, () => {
    const puff = new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false }))
    puff.raycast = () => {} // Дым не мешает проверке видимости объектов.
    trail.add(puff)
    return { puff, origin: new T.Vector3(), drift: new T.Vector3(), age: Infinity }
  })
  const direction = new T.Vector3(),
    origin = new T.Vector3()
  return (t, near) => {
    const inhale = smoothstep(t, 0, 1.15) * (1 - smoothstep(t, 1.3, 1.85))
    paper.rotation.x = 0.94 + 0.32 * inhale
    ember.material.color.setRGB(0.46 + 0.54 * inhale, 0.025 + 0.36 * inhale, 0.005)
    trail.visible = near && t > 1.65 && t < 4.2
    if (!trail.visible) return
    root.worldToLocal(paper.getWorldPosition(origin))
    root.worldToLocal(ember.getWorldPosition(direction)).sub(origin)
    direction.y = 0
    direction.normalize()
    wisps.forEach((wisp, i) => {
      const { puff } = wisp
      const age = (t - 1.65 - i * 0.07) / 1.9
      puff.visible = age > 0 && age < 1
      if (!puff.visible) return
      if (age < wisp.age) {
        wisp.origin.copy(origin)
        wisp.drift.copy(direction)
      }
      wisp.age = age
      puff.position.copy(wisp.origin).addScaledVector(wisp.drift, 0.055 + 0.38 * (1 - (1 - age) ** 3))
      puff.position.x += age * (0.13 + 0.055 * Math.sin(i + age * 8))
      puff.position.y += age * (0.18 + 0.26 * age + 0.04 * Math.cos(i))
      puff.scale.setScalar(0.052 + 0.34 * age)
      puff.material.opacity = 0.32 * (1 - age) ** 1.4
    })
  }
}

function drink(root, clip) {
  const mixer = new T.AnimationMixer(root)
  const action = mixer.clipAction(clip)
  action.setLoop(T.LoopOnce)
  action.clampWhenFinished = true
  action.play()
  let sip = 0
  return (t, dt) => {
    const target = smoothstep(t, 0, 1.6) * (1 - smoothstep(t, 2.25, 3.8))
    sip += clamp(target - sip, -dt, dt)
    // Клип включает наклон головы. На время глотка он заменяет взгляд на прохожего.
    action.time = sip * clip.duration
    mixer.update(0)
    return smoothstep(sip, 0, 0.56)
  }
}

function turnTo(person, x, z) {
  const delta = Math.atan2(person.x - x, person.z - z) - person.angle
  return Math.atan2(Math.sin(delta), Math.cos(delta)) * person.mirror
}

export async function createGopniks(scene) {
  const { scene: source, animations } = await embedded(model)
  const smoke = smokeTexture()
  const map = source.getObjectByName('Gopnik').material.map
  const labelMaterial = new T.MeshLambertMaterial({ map })
  const suits = [
    [1, 1, 1],
    [1.35, 3.4, 6.8],
    [6.8, 1.5, 1.75],
  ].map((tint) => tracksuit(map, tint))
  const locals = spots.map(([x, z, y, angle, scale, suit], i) => {
    const root = clone(source)
    const body = root.getObjectByName('Gopnik')
    body.material = suits[suit]
    // Этикетка вращается вместе с бутылкой, но текст читается и у зеркальных персонажей.
    const label = root.getObjectByName('Medovoe')
    label.scale.x = Math.sign(scale)
    label.material = labelMaterial
    label.receiveShadow = true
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
    const jaw = root.getObjectByName('Jaw')
    const smoker = i % 2 === 0
    return {
      x,
      z,
      angle,
      neck,
      back,
      jaw,
      mirror: Math.sign(scale),
      phase: i * 2.4,
      puff: smoker ? cigarette(root, jaw, smoke) : null,
      sip: smoker ? null : drink(root, animations[0]),
      pitch: 0,
      yaw: 0,
    }
  })
  // В каждой паре первым обращается к игроку курильщик. Остальные сидят по одному.
  const groups = [[0, 1, conversations[0]], [4, 3, conversations[1]], [2], [5], [6], [7]].map(
    ([first, second, lines], i) => ({
      first: locals[first],
      second: locals[second],
      lines,
      cycle: i * 3.2,
      ready: true,
      next: 0,
    }),
  )
  let time = 0
  return (dt, px, pz, sound = false) => {
    time += dt
    let line = null
    const range = (p) => Math.hypot(p.x - px, p.z - pz)
    for (const group of groups) {
      const { first, second, lines } = group
      const distance = Math.min(range(first), second ? range(second) : Infinity)
      if (distance > 6.5) {
        group.ready = true
        group.silent = false
      }
      if (distance > 24 && !group.near) continue
      group.near = distance <= 24
      group.cycle += dt
      // Если звук включили уже на месте, даём услышать пропущенное обращение один раз.
      if (distance < 3.4 && ((time >= group.next && group.ready) || (sound && group.silent))) {
        group.ready = false
        group.silent = !sound
        group.next = time + 16
        group.cycle = dt
      }
      const t = group.cycle % 22
      const calling = !group.ready && group.cycle < 4.65
      const chatting = second && t > 6.8 && t < 12.6
      if (distance <= 6.5) {
        if (calling) {
          if (t >= 0.4 && t < 2.57) line = { person: first, ...greeting[0] }
          if (t >= 2.95 && t < 4.55) line = { person: first, ...greeting[1] }
        } else if (chatting) {
          if (t >= 7.35 && t < 9.5) line = { person: first, ...lines[0] }
          if (t >= 9.95 && t < 12.4) line = { person: second, ...lines[1] }
        }
      }
      animate(first, second, t, chatting, line?.person === first, px, pz, dt)
      if (second) animate(second, first, t, chatting, line?.person === second, px, pz, dt)
    }
    return line
  }
}

function animate(person, friend, t, chatting, speaking, px, pz, dt) {
  const { x, z, neck, back, jaw, phase, puff, sip } = person
  const distance = Math.hypot(x - px, z - pz)
  const turn = turnTo(person, px, pz)
  const attention = (1 - smoothstep(distance, 1.6, 5)) * (1 - smoothstep(Math.abs(turn), 1.1, 1.9))
  const glance = 0.12 * Math.sin(t * 0.84 + phase) + 0.047 * Math.sin(t * 1.68 + phase)
  const yaw = chatting
    ? clamp(turnTo(person, friend.x, friend.z), -0.85, 0.85) + glance
    : lerp(glance, clamp(turn, -0.58, 0.58), attention)
  const nod = speaking ? Math.sin(t * 8) * 0.062 : 0.033 * Math.sin(t * 2.1 + phase)
  person.yaw = damp(person.yaw, yaw, 5, dt)
  person.pitch = damp(person.pitch, (chatting ? 0.04 : 0.32 * attention) + nod, 6, dt)
  const drinking = sip?.(t - (friend ? 1.2 : 5), dt) ?? 0
  neck.rotation.y = person.yaw * (1 - drinking)
  neck.rotation.x = lerp(person.pitch, neck.rotation.x, drinking)
  jaw.rotation.x = speaking ? -0.065 * (1 + Math.sin(t * 27) * Math.cos(t * 7)) : 0
  back.rotation.x = damp(
    back.rotation.x,
    0.017 * Math.sin(t * 2.51 + phase) + (speaking ? -0.035 : 0),
    7,
    dt,
  )
  puff?.(t - 4.45, distance < 12)
}
