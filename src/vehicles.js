import { licensePlates } from './plates.js'
import * as T from 'three'
import { embedded } from './embedded.js'
import { illuminate, night } from './night.js'
import { ao } from './world.js'
import vaz2110 from './models/vaz2110.glb'
import granta from './models/granta.glb'
import vaz2107 from './models/vaz2107.glb'
import volga from './models/volga.glb'
import etalon from './models/etalon.glb'
import gazelle from './models/gazelle.glb'
import lanos from './models/lanos.glb'
import logan from './models/logan.glb'
import niva from './models/niva.glb'
import defender from './models/defender.glb'

// Полуширина по кузову без зеркал и два варианта окраски для каждой модели.
const fleet = {
  vaz2110: [vaz2110, 'ВАЗ-2110', 0.85, 0x547b91, 0xbfc6c9],
  granta: [granta, 'Lada Granta', 0.86, 0xe9e5d9, 0x8d2834],
  vaz2107: [vaz2107, 'ВАЗ-2107', 0.84, 0x8e3026, 0x214734],
  volga: [volga, 'ГАЗ-24 Волга', 0.91, 0x20232b, 0xdac6a0],
  etalon: [etalon, 'Эталон А079', 1.18, 0xf2b42c, 0x39a292],
  gazelle: [gazelle, 'ГАЗель', 1.07, 0xe0ded4, 0x2f61a2],
  lanos: [lanos, 'Daewoo Lanos', 0.86, 0x304568, 0xa2ada9],
  defender: [defender, 'Land Rover Defender 90', 0.94, 0x58613d, 0x8b8e94],
  niva: [niva, 'Lada Niva', 0.82, 0x586844, 0xe7dfc9],
  logan: [logan, 'Dacia Logan', 0.87, 0x8c2630, 0xb9c3c6],
}
const shade = new T.PlaneGeometry().rotateX(-Math.PI / 2)
export const rubber = new T.MeshPhongMaterial({ vertexColors: true, shininess: 21 })

// В игровых копиях GLB атрибут _SURFACE различает краску, стёкла, фары и задние фонари.
// Все поверхности кузова рисуются за один вызов, цвет отделки берётся из вершин.
function finish(color, lights) {
  const material = new T.MeshPhongMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    shininess: 52,
    specular: 0x444444,
  })
  material.onBeforeCompile = (shader) => {
    const parked = color === undefined
    if (parked) illuminate(shader)
    else {
      shader.uniforms.night = night
      shader.uniforms.lights = { value: lights }
      shader.uniforms.paint = { value: new T.Color(color) }
    }
    // Для стоянок берём краску из атрибута экземпляра. У стёкол, фар и отделки сохраняем цвет вершин.
    shader.vertexShader =
      'attribute float _surface; varying float surface; varying float sideX;\n' +
      (parked ? '' : 'uniform vec3 paint;\n') +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        `surface = _surface; sideX = position.x;
        vColor = abs(surface - 1.) < .5 ? ${parked ? 'instanceColor' : 'paint'} : color;`,
      )
    shader.fragmentShader =
      'varying float surface; varying float sideX;\n' +
      (parked ? '' : 'uniform bool night; uniform vec3 lights;\n') +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      if (surface > .5 && surface < 2.5) {
        vec3 ray = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
        float sky = smoothstep(-.08, .42, ray.y);
        float rim = pow(1. - clamp(dot(normal,normalize(vViewPosition)),0.,1.), 3.);
        outgoingLight += (night ? .07 : 1.) * (sky + rim) *
          (surface > 1.5 ? vec3(.105,.156,.21) : vec3(.047,.064,.078));
      }
      ${
        parked
          ? ''
          : `
      if (surface > 2.5) {
        if (night && lights.x > .5) outgoingLight += surface > 3.5 ? vec3(.6,.015,.004) : vec3(1.,.88,.59);
        if (surface > 3.5) outgoingLight += lights.y * vec3(.92,.035,.01);
        if (sideX * lights.z > .125) outgoingLight = vec3(1.,.37,.01);
      }`
      }
      #include <opaque_fragment>`,
      )
  }
  return material
}

export const parkedFinish = finish()
const types = Object.keys(fleet)
let loading

// И стоянки, и поток используют одни и те же буферы кузовов и колёс.
export function loadFleet() {
  return (loading ??= Promise.all(
    types.map(async (type) => {
      const [file, name, width, first, second] = fleet[type]
      const { scene } = await embedded(file)
      const body = scene.getObjectByName('body')
      const wheel = scene.getObjectByName('wheel')
      const rear = scene.getObjectByName('rear') || wheel
      return [type, { name, width, first, second, body, wheel, rear }]
    }),
  ).then(Object.fromEntries))
}

export async function loadTraffic() {
  const models = await loadFleet()
  let nextId = 1
  return (index, paint) => {
    const type = paint === undefined ? types[index % types.length] : index
    const { name, width, first, second, body: sourceBody, wheel: front, rear } = models[type]
    const root = new T.Group()
    root.name = name
    const body = sourceBody.clone()
    const { length, axles } = body.userData
    body.receiveShadow = true
    root.userData.paint = paint ?? (index < types.length ? first : second)
    // Двигатель, стоп-сигналы, сторона включённого поворотника.
    const lights = new T.Vector3(1, 0, 0)
    body.material = finish(root.userData.paint, lights)
    root.add(body, licensePlates(type, nextId))
    nextId += 2
    const wheels = []
    axles.forEach(([x, radius, z], axle) => {
      const source = axle ? rear : front
      for (const side of [-1, 1]) {
        const wheel = source.clone()
        wheel.material = rubber
        wheel.name = 'wheel-' + (axle ? 'rear' : 'front') + (side > 0 ? '-left' : '-right')
        wheel.position.set(side * x, radius, z)
        wheel.scale.x *= side
        wheel.receiveShadow = true
        root.add(wheel)
        wheels.push(wheel)
      }
    })
    const shadow = new T.Mesh(shade, ao)
    shadow.position.y = 0.014
    shadow.scale.set(width * 3.85, 1, length * 1.5)
    root.add(shadow)
    return { root, wheels, lights, width, half: length / 2, radius: axles[0][1] }
  }
}
