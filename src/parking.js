import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { licensePlates } from './plates.js'
import * as T from 'three'
import { distantVersion } from './staticBatches.js'
import { loadFleet, parkedFinish, rubber } from './vehicles.js'
import { scene, PI, instance, frame, block, shadow } from './world.js'

let models
const plates = []

// Весь неподвижный парк рисует номера за один вызов.
export function finishParking() {
  if (!plates.length) return
  const mesh = new T.Mesh(mergeGeometries(plates.map((p) => p.geometry)), plates[0].material)
  mesh.name = 'Госномера на стоянках'
  mesh.userData.numbers = plates.map((p) => p.userData.number)
  mesh.receiveShadow = true
  scene.add(mesh)
  plates.length = 0
}

// Стягиваем вершины внутри одной ячейки к общей точке. Сохраняем исходные
// нормали, цвета и границы материалов даже на стыках стекла с кузовом.
function simplify(part, step) {
  const { geometry, scale } = part
  const p = geometry.attributes.position
  const far = new T.BufferGeometry()
  for (const [name, attr] of Object.entries(geometry.attributes)) far.setAttribute(name, attr)
  const position = new T.Int16BufferAttribute(p.count * 3, 3, true)
  const cells = new Map()
  const corners = new Uint16Array(p.count)
  const v = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).multiply(scale).divideScalar(step).round()
    // Для каждой оси хватает байта при размерах автомобиля и выбранном шаге сетки.
    const key = v.x * 65536 + v.y * 256 + v.z
    if (!cells.has(key)) cells.set(key, i)
    corners[i] = cells.get(key)
    v.fromBufferAttribute(p, corners[i])
    position.setXYZ(i, v.x, v.y, v.z)
  }
  const indices = []
  const src = geometry.index.array
  for (let i = 0; i < src.length; i += 3) {
    const a = src[i],
      b = src[i + 1],
      c = src[i + 2]
    if (corners[a] !== corners[b] && corners[b] !== corners[c] && corners[c] !== corners[a])
      indices.push(a, b, c)
  }
  far.setAttribute('position', position)
  far.setIndex(indices)
  distantVersion(geometry, far)
}

export async function prepareParking() {
  models = await loadFleet()
  for (const [type, { body, wheel, rear }] of Object.entries(models)) {
    if (type === 'etalon') continue
    simplify(body, 0.135)
    simplify(wheel, 0.085)
    if (rear !== wheel) simplify(rear, 0.085)
  }
}

export function parkedCar(x, y, paint, type, angle = -PI / 2) {
  const { body, wheel, rear, width } = models[type]
  const { length, axles } = body.userData
  const { at } = frame(x, y, angle)
  // У парковочных мест продольная ось X, у моделей капот направлен вдоль Z.
  const heading = angle - PI / 2
  const ground = 0.036
  // Чётные серии отведены стоянкам, нечётные потоку, нулевая ЛиАЗу.
  const pair = licensePlates(type, 2 * (plates.length + 1))
  pair.geometry.rotateY(-heading).translate(x, ground, y)
  plates.push(pair)
  block(x, y, length + 0.05, width * 2 + 0.055, angle)
  const { scale } = body
  instance(body.geometry, parkedFinish, paint, x, y, ground, scale.x, scale.z, scale.y, heading)
  axles.forEach(([offset, radius, z], axle) => {
    const part = axle ? rear : wheel
    const s = part.scale
    // Поворот вместо отражения, чтобы матрицы экземпляров оставались правыми.
    for (const side of [-1, 1])
      instance(
        part.geometry,
        rubber,
        0xffffff,
        ...at(z, -side * offset),
        ground + radius,
        s.x,
        s.z,
        s.y,
        heading + (side < 0 ? PI : 0),
      )
  })
  shadow(x, y, length * 1.68, 3.8, angle, 0.091)
  shadow(x, y, length * 1.49, 3.11, angle, 0.092)
}

export function parking() {
  // Между рядами оставлен проход с проезда к горке и во двор.
  for (const [x, y, paint, style, turn] of [
    [21.64, 11.86, 0x60724a, 'niva', 0.019],
    [24.42, 11.49, 0x293343, 'volga', -0.04],
    [30.07, 11.69, 0x789caf, 'granta', -0.018],
    [32.68, 11.89, 0x90362d, 'vaz2107', 0.029],
    [35.34, 11.86, 0x424a55, 'volga', PI - 0.049],
    [47.9, 11.93, 0x29323e, 'lanos', 0.046],
    [50.86, 11.88, 0x2d5483, 'vaz2110', PI + 0.01],
    [53.72, 11.93, 0xb7b9b8, 'vaz2107', -0.039],
    [56.45, 11.83, 0x633f3b, 'volga', 0.023],
    [59.24, 11.82, 0x353b47, 'defender', -0.014],
    [62.96, 11.83, 0x2454a2, 'granta', PI],
    [65.6, 11.82, 0xdadcda, 'vaz2107', -0.02],
    [68.33, 11.86, 0x832c40, 'vaz2110', 0.02],
  ])
    parkedCar(x, y, paint, style, turn - PI / 2)
  parkedCar(73.46, 15.04, 0xb72627, 'granta', 0.03)
  parkedCar(73.49, 17.65, 0xdadada, 'lanos', PI - 0.05)
  parkedCar(61.46, 6.11, 0xf1f0eb, 'vaz2110', PI + 0.04)
  parkedCar(65.9, 6.08, 0x899a82, 'lanos', PI - 0.02)
}
