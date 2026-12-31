import { legPose } from './gait.js'
import * as T from 'three'
import { embedded } from './embedded.js'
import suit from './models/man_in_suit.glb'

// Man In Suit, jetsu, CC BY 4.0. Ссылки и описание изменений в README и на карте игры.
export async function seatedDriver(uniform) {
  const { scene } = await embedded(suit)
  const mesh = scene.getObjectByName('Suit')
  mesh.material = new T.MeshLambertMaterial({ vertexColors: true })
  mesh.receiveShadow = true
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 1.24)
  dress(mesh.geometry, uniform)
  const root = new T.Group()
  root.add(mesh)
  const bone = (name) => mesh.skeleton.getBoneByName(name)
  bone('hips').position.y = 0.575
  for (const side of ['L', 'R']) {
    const thigh = bone('thigh' + side),
      knee = bone('knee' + side),
      ankle = bone('ankle' + side)
    legPose({ thigh, knee, ankle, upper: -knee.position.y, lower: -ankle.position.y }, 0.49, 0.405, 0)
  }
  return root
}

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

function dress(geometry, uniform) {
  const { color, position } = geometry.attributes
  const pants = trouserVertices(geometry)
  const shade = new T.Color()
  for (let i = 0; i < color.count; i++) {
    const original = shade.fromBufferAttribute(color, i).getHex(T.LinearSRGBColorSpace)
    const x = position.getX(i),
      y = position.getY(i)
    if (original === 0x08090f) {
      if (pants.has(i) || (y < 0.97 && Math.abs(x) < 0.016)) continue
      shade.setHex(uniform.jacket)
    } else if (original === 0x12091a) shade.setHex(uniform.tie)
    else if (original === 0x090502) shade.setHex(uniform.hair)
    else if (original === 0xbc6e4c && y < 0.825) {
      // Сгибаем пальцы вокруг обода руля.
      const angle = Math.min(2.55, (0.825 - y) / 0.034)
      const radius = Math.max(0.018, Math.abs(x) - 0.214)
      position.setY(i, 0.825 - Math.sin(angle) * radius)
      position.setX(i, x - Math.sign(x) * radius * (1 - Math.cos(angle)))
      continue
    } else continue
    color.setXYZ(i, shade.r, shade.g, shade.b)
  }
  geometry.computeVertexNormals()
}
