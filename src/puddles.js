import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { rain, clock, flash } from './weather.js'
import { night } from './night.js'
import { PI, rand, scene, shadow } from './world.js'

// Все лужи на грунтовке лежат в одной плоскости и используют одно отражение.
// Для него достаточно силуэтов ближних объектов без теней и мелких деталей.
function surroundings(cx, cy) {
  const local = new T.Scene()
  const material = new T.MeshBasicMaterial({ color: 0xb0aba6 })
  const m = new T.Matrix4(),
    tint = new T.Color()
  for (const mesh of scene.children) {
    if (!mesh.isInstancedMesh || !mesh.castShadow || !mesh.instanceColor) continue
    const indices = []
    for (let i = 0; i < mesh.count; i++) {
      const data = mesh.instanceMatrix.array,
        k = i * 16
      if (Math.abs(data[k + 12] - cx) > 21 || Math.abs(data[k + 14] - cy) > 21 || data[k + 13] < 0.12)
        continue
      if (Math.max(Math.abs(data[k]), Math.abs(data[k + 5]), Math.abs(data[k + 10])) < 0.18) continue
      indices.push(i)
    }
    if (!indices.length) continue
    const copy = new T.InstancedMesh(mesh.geometry, material, indices.length)
    indices.forEach((i, j) => {
      mesh.getMatrixAt(i, m)
      mesh.getColorAt(i, tint)
      copy.setMatrixAt(j, m)
      copy.setColorAt(j, tint)
    })
    local.add(copy)
  }
  return local
}

export function puddles() {
  const school = pool(90, 111, 'Лужи у школьного забора', [
    [85.3, 108.7, 1.14, 1.66],
    [84.3, 111.06, 0.38, 0.76],
    [86.6, 107.8, 0.34, 0.86],
    [88.23, 105.6, 0.68, 0.44],
    [92, 106, 1.34, 0.57],
    [85.84, 117.05, 1.24, 0.49],
    [86.4, 118.72, 0.46, 0.58],
    [82.4, 112.3, 0.42, 0.25],
    [98.5, 105.3, 0.87, 0.28],
  ])
  const yard = pool(221, 15, 'Лужи во дворе 20/1', [
    [220.14, 13.43, 0.46, 1.05],
    [220.49, 14.95, 0.32, 0.38],
    [221.73, 12.41, 0.29, 0.45],
    [221.94, 14.96, 0.55, 0.88],
    [223.46, 15.43, 0.48, 0.21],
    [218.18, 13.16, 0.85, 0.39],
    [217.72, 13.86, 0.34, 0.19],
    [224.37, 12.9, 0.52, 0.67],
  ])
  const lane = pool(
    46,
    135,
    'Лужи у дома 49/3',
    [
      [45.26, 108.5, 0.66, 1.52],
      [45.51, 110.36, 0.3, 0.37],
      [47.32, 112.95, 0.48, 0.92],
      [44.19, 116.9, 0.54, 1.34],
      [44.51, 118.56, 0.26, 0.38],
      [46.56, 124.3, 0.71, 1.21],
      [47.86, 130.51, 0.48, 0.87],
      [44.57, 141.7, 0.7, 1.46],
      [46.58, 153.7, 0.53, 1.12],
      [48.35, 166.1, 0.68, 0.53],
    ],
    0.069,
  )
  return (x, y) => {
    const toSchool = Math.hypot(x - 90, y - 111)
    const toLane = Math.hypot(x - 46, y - 135)
    school.visible = toSchool < 47 && toSchool <= toLane
    lane.visible = toLane < 47 && toLane < toSchool
    yard.visible = Math.hypot(x - 221, y - 15) < 47
  }
}

function pool(cx, cy, name, spots, level = 0.054) {
  const shapes = []
  for (const [x, y, w, d] of spots) {
    const points = []
    for (let j = 0; j < 68; j++) {
      const a = (j * PI) / 34,
        r = 0.84 + 0.12 * Math.sin(5 * a + x) + 0.11 * Math.cos(3 * a + y) + rand() * 0.16
      points.push(new T.Vector2(x + w * r * Math.cos(a), -y + d * r * Math.sin(a)))
    }
    shapes.push(new T.Shape(points))
    shadow(x, y, w * 3.67, d * 3.41, 0, level - 0.006)
  }
  const water = new Reflector(new T.ShapeGeometry(shapes), {
    textureWidth: 512,
    textureHeight: 320,
    multisample: 0,
    shader: {
      uniforms: Reflector.ReflectorShader.uniforms,
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 projected;
        varying vec2 ground;
        void main(){
          projected=textureMatrix*vec4(position,1.);
          ground=vec2(position.x,-position.y);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float clock,rain,flash;
        uniform bool night;
        varying vec4 projected;
        varying vec2 ground;
        float noise(vec2 p){return fract(sin(dot(p,vec2(57.34,93.14)))*2718.28);}
        void main(){
          vec2 uv=projected.xy/projected.w;
          float grit=noise(floor(ground*94.));
          float rings=0.;
          if(rain>0.){
            vec2 tile=ground*2.7;
            float seed=noise(floor(tile));
            float age=fract(clock*(1.55+rain*.37)+seed);
            float r=length(fract(tile)-vec2(.31+seed*.38,.35+fract(seed*9.)*.3));
            rings=(1.-smoothstep(.0,.049,abs(r-.31*age)))*(1.-age);
          }
          uv.y+=(grit-.5)*.004+rings*.017;
          vec3 reflected=texture2D(tDiffuse,uv).rgb;
          float grazing=1.-normalize(cameraPosition-vec3(ground.x,.05,ground.y)).y;
          vec3 mud=vec3(.11,.084,.061)*(night?.26:1.);
          vec3 col=mix(mud,reflected*(night?.17:1.),.19+.55*grazing);
          col+=vec3(.11*rings+flash*.17);
          gl_FragColor=vec4(col*(.85+.22*grit),1.);
          #include <colorspace_fragment>
        }`,
    },
  })
  water.name = name
  water.rotation.x = -PI / 2
  water.position.y = level
  water.getRenderTarget().texture.type = T.UnsignedByteType
  Object.assign(water.material.uniforms, { rain, clock, flash, night })
  const reflect = water.onBeforeRender
  // В отражаемой сцене только неподвижные объекты. Рябь и вспышки рисует
  // шейдер воды, для них не нужно заново отрисовывать весь двор.
  const view = new T.Matrix4()
  const projection = new T.Matrix4()
  const sky = new T.Color()
  let local
  water.onBeforeRender = (renderer, world, camera) => {
    if (
      local &&
      !water.forceUpdate &&
      view.equals(camera.matrixWorld) &&
      projection.equals(camera.projectionMatrix) &&
      sky.equals(world.fog.color)
    )
      return
    view.copy(camera.matrixWorld)
    projection.copy(camera.projectionMatrix)
    sky.copy(world.fog.color)
    local ??= surroundings(cx, cy)
    local.background = world.fog.color
    reflect.call(water, renderer, local, camera)
  }
  scene.add(water)
  return water
}
