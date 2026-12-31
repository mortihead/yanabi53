import * as T from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { embedded } from './embedded.js'
import model from './models/cat_walk.glb'

const { sin, cos, atan2, PI } = Math
const { clamp, damp, smoothstep } = T.MathUtils

// На атласе Cat Walk шерсть, глаза, усы и подушечки лап лежат рядом.
// Перекрашиваем только тёмный мех, сохраняя белую грудку и нос.
function coat(map, ginger) {
  const canvas = document.createElement('canvas')
  const w = (canvas.width = map.image.width)
  const h = (canvas.height = map.image.height)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(map.image, 0, 0)
  const pixels = ctx.getImageData(0, 0, w, h)
  const data = pixels.data
  for (let i = 0; i < data.length; i += 4) {
    const x = ((i / 4) % w) / w
    const y = Math.floor(i / 4 / w) / h
    // Подсветка радужки оставляет вертикальный зрачок тёмным.
    if (x > 0.79 && y < 0.16 && data[i] > data[i + 2] + 8) {
      data[i] *= 2.6
      data[i + 1] *= 3
      continue
    }
    const face = y > 0.65 && x < 0.39
    const tail = y > 0.62 && x > 0.39 && x < 0.62
    const body = y <= 0.65 && (x < 0.77 || (y > 0.155 && y < 0.31) || (y > 0.5 && y < 0.62))
    if (!face && !tail && !body) continue
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2]
    if (r > g + 12 || g > b + 12) continue
    const fur = 1 - smoothstep(Math.max(r, g, b), 28, 158)
    if (!ginger) {
      data[i] += 29 * fur
      data[i + 1] += 29 * fur
      data[i + 2] += 36 * fur
      continue
    }
    const streak = face ? 39 * x + 15 * y : 83 * y + 3 * cos(13 * x) + sin(33 * y)
    const stripe = smoothstep(cos(streak), 0.14, 0.99) * (face ? 0.17 : 0.24)
    const tone = fur * (1 - stripe) * (0.84 + Math.min(g, 26) / 95)
    data[i] = r * (1 - fur) + 225 * tone
    data[i + 1] = g * (1 - fur) + 133 * tone
    data[i + 2] = b * (1 - fur) + 61 * tone
  }
  ctx.putImageData(pixels, 0, 0)
  const texture = new T.CanvasTexture(canvas)
  texture.flipY = false
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

// В исходном клипе всегда поднята хотя бы одна лапа. Для стойки берём каждую
// конечность в середине её собственной фазы опоры.
function standingPose(walk) {
  const tracks = walk.tracks.map((track) => {
    const leg = /-([LR])-(.+)_/.exec(track.name)
    let phase = 0.01
    if (leg) {
      const hind = /Thigh|Calf|Foot|Toe/.test(leg[2])
      phase = hind ? 0.755 : 0.994
      if (leg[1] === 'R') phase -= 0.5
    }
    const value = track.createInterpolant().evaluate(phase * walk.duration)
    // При ходьбе кошка ставит лапы почти в одну линию. В стойке разводим их на ширину плеч.
    if (leg && track.name.endsWith('.quaternion') && /UpperArm|Thigh/.test(leg[2])) {
      const q = new T.Quaternion().fromArray(value)
      const spread = new T.Quaternion()
      if (leg[2] === 'Thigh') spread.setFromAxisAngle(new T.Vector3(1, 0, 0), leg[1] === 'L' ? 0.13 : -0.1)
      else spread.setFromAxisAngle(new T.Vector3(0, 0, 1), leg[1] === 'L' ? 0.17 : 0.13)
      q.premultiply(spread).toArray(value)
    }
    return new track.constructor(track.name, [0], value)
  })
  return new T.AnimationClip('Stand', 1, tracks)
}

export async function catFactory() {
  const {
    scene: source,
    animations: [walk],
  } = await embedded(model)
  const stand = standingPose(walk)
  const map = source.getObjectByName('Object_7').material.map
  const gingerFur = new T.MeshLambertMaterial({ map: coat(map, true) })
  const blackFur = new T.MeshLambertMaterial({ map: coat(map, false) })
  const eyes = new T.MeshLambertMaterial({
    map: source.getObjectByName('Object_16').material.map,
    transparent: true,
    depthWrite: false,
  })

  return (scene, shadow, ginger, route) => {
    const body = new T.Group()
    const cat = clone(source)
    const scale = ginger ? 0.0105 : 0.0099
    cat.scale.setScalar(scale)
    cat.rotation.y = PI / 2
    cat.position.set(-18 * scale, 0.006, 0)
    cat.traverse((part) => {
      if (!part.isMesh) return
      part.material = part.name === 'Object_16' ? eyes : ginger ? gingerFur : blackFur
      part.receiveShadow = true
    })
    body.add(cat)
    scene.add(body)
    const mixer = new T.AnimationMixer(cat)
    const walking = mixer.clipAction(walk).play()
    const resting = mixer.clipAction(stand).play()
    const head = cat.getObjectByName('cat_bip-Head_9')
    const tail = cat.getObjectByName('cat_bip-Tail1_56')
    const headBase = head.quaternion.clone()
    const tailBase = tail.quaternion.clone()
    const paws = ['L-Finger0_33', 'R-Finger0_41', 'L-Toe0_48', 'R-Toe0_53'].map((name) => ({
      bone: cat.getObjectByName('cat_bip-' + name),
      contact: shadow(0.13, 0.105),
    }))
    const shade = shadow(0.94, 0.44)
    shade.rotation.order = 'YXZ'
    body.position.set(...route[0])
    body.rotation.y = ginger ? -2.35 : 2.55
    let target = 1,
      pause = ginger ? 1.95 : 2.45,
      weight = 0
    function update(dt, time) {
      const [x, , z] = route[target]
      const pos = body.position
      const dx = x - pos.x,
        dz = z - pos.z
      const distance = Math.hypot(dx, dz)
      const turn = -atan2(dz, dx) - body.rotation.y
      const angle = atan2(sin(turn), cos(turn))
      pause -= dt
      const rotation = pause < 0.45 ? clamp(angle, -dt * 3.6, dt * 3.6) : 0
      body.rotation.y += rotation
      const step = pause <= 0 && Math.abs(angle) < 0.45 ? Math.min(distance, dt * (ginger ? 0.61 : 0.48)) : 0
      if (step > 0) {
        pos.x += (step * dx) / distance
        pos.z += (step * dz) / distance
      }
      if (distance < 0.025) {
        target = (target + 1) % route.length
        pause = 1.6 + target * 0.55
      }
      shade.position.copy(pos)
      shade.position.y += 0.009
      shade.rotation.y = body.rotation.y

      // За полный цикл опорная лапа проходит 50 единиц модели. При повороте
      // считаем путь лапы по дуге, чтобы кошка переступала на месте.
      const travel = Math.max(step, Math.abs(rotation) * 0.15)
      weight = damp(weight, travel > 0.00001 ? 1 : 0, 14, dt)
      walking.setEffectiveWeight(weight)
      resting.setEffectiveWeight(1 - weight)
      head.quaternion.copy(headBase)
      tail.quaternion.copy(tailBase)
      mixer.update((travel * walk.duration) / (50 * scale))
      headBase.copy(head.quaternion)
      tailBase.copy(tail.quaternion)
      head.rotateX((1 - weight) * 0.39 * sin(time * 1.6))
      head.rotateZ((1 - weight) * 0.092 * sin(time * 2.35))
      tail.rotateY((1 - weight) * 0.42 * sin(time * 2.1))
      for (const { bone, contact } of paws) {
        bone.getWorldPosition(contact.position)
        const lift = smoothstep(contact.position.y - pos.y, 0.014, 0.047)
        contact.visible = lift < 1
        contact.scale.set(0.13 * (1 - lift), 0.105 * (1 - lift), 1)
        contact.position.y = pos.y + 0.01
      }
    }
    return { body, update, kind: 'cat', pitch: ginger ? 1.01 : 0.88 }
  }
}
