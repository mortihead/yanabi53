import * as T from 'three'
import { embedded } from './embedded.js'
import { night } from './night.js'
import { ao } from './world.js'
import vaz2110 from './models/vaz2110.glb'
import granta from './models/granta.glb'
import vaz2107 from './models/vaz2107.glb'
import volga from './models/volga.glb'
import etalon from './models/etalon.glb'
import gazelle from './models/gazelle.glb'
import lanos from './models/lanos.glb'
import defender from './models/defender.glb'

// Полуширина по кузову без зеркал и два варианта окраски для каждой модели.
const fleet = [
  [vaz2110, 'ВАЗ-2110', 0.85, 0x547b91, 0xbfc6c9],
  [granta, 'Lada Granta', 0.86, 0xe9e5d9, 0x8d2834],
  [vaz2107, 'ВАЗ-2107', 0.84, 0x8e3026, 0x214734],
  [volga, 'ГАЗ-24 Волга', 0.91, 0x20232b, 0xdac6a0],
  [etalon, 'Эталон А079', 1.18, 0xf2b42c, 0x39a292],
  [gazelle, 'ГАЗель', 1.07, 0xe0ded4, 0x2f61a2],
  [lanos, 'Daewoo Lanos', 0.86, 0x304568, 0xa2ada9],
  [defender, 'Land Rover Defender 90', 0.94, 0x58613d, 0x8b8e94],
]
const shade = new T.PlaneGeometry().rotateX(-Math.PI / 2)
const rubber = new T.MeshPhongMaterial({ vertexColors: true, shininess: 21 })

// В игровых копиях GLB атрибут _SURFACE различает краску, стёкла, фары и задние фонари.
// Все поверхности кузова рисуются за один вызов, цвет отделки берётся из вершин.
function finish(color) {
  const material = new T.MeshPhongMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    shininess: 52,
    specular: 0x444444,
  })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.paint = { value: new T.Color(color) }
    shader.uniforms.night = night
    shader.vertexShader =
      'attribute float _surface; varying float surface;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsurface = _surface;')
    shader.fragmentShader =
      'varying float surface; uniform vec3 paint; uniform bool night;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      if (abs(surface - 1.) < .5) diffuseColor.rgb = paint;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      if (surface > .5 && surface < 2.5) {
        vec3 ray = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
        float sky = smoothstep(-.08, .42, ray.y);
        float rim = pow(1. - clamp(dot(normal,normalize(vViewPosition)),0.,1.), 3.);
        outgoingLight += (night ? .07 : 1.) * (sky + rim) *
          (surface > 1.5 ? vec3(.105,.156,.21) : vec3(.047,.064,.078));
      }
      if (night && surface > 2.5) outgoingLight += surface > 3.5 ? vec3(.6,.015,.004) : vec3(1.,.88,.59);
      #include <opaque_fragment>`,
        )
  }
  return material
}

export async function loadFleet() {
  const models = await Promise.all(fleet.map(([model]) => embedded(model)))
  return (index) => {
    const type = index % fleet.length
    const [, name, width, first, second] = fleet[type]
    const template = models[type].scene
    const root = new T.Group()
    root.name = name
    const body = template.getObjectByName('body').clone()
    const { length, axles } = body.userData
    body.receiveShadow = true
    root.userData.paint = index < fleet.length ? first : second
    body.material = finish(root.userData.paint)
    root.add(body)
    const wheels = []
    axles.forEach(([x, radius, z], axle) => {
      const source = (axle && template.getObjectByName('rear')) || template.getObjectByName('wheel')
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
    return { root, wheels, width, half: length / 2, radius: axles[0][1] }
  }
}
