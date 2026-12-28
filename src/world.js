import { rain, flash, clock, wetRoad } from './weather.js'
import { windMaterial } from './wind.js'
import * as T from 'three'
import { bulb, halo, illuminate, lightPool, night, setNight, windowMaterial } from './night.js'
export const scene = new T.Scene(),
  sun = new T.DirectionalLight(),
  hemi = new T.HemisphereLight()
export const camera = new T.PerspectiveCamera(68, 1, 0.16, 460)
export const PI = Math.PI
let seed = 53
export function setSeed(value) {
  seed = value
}
export function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
export const pick = (a) => a[Math.floor(rand() * a.length)]
export const barriers = [],
  footprints = [],
  roads = []
const cube = new T.BoxGeometry(),
  ball = new T.IcosahedronGeometry(0.5, 0),
  bush = new T.IcosahedronGeometry(0.5, 1)
const pole = new T.CylinderGeometry(0.5, 0.5, 1, 10),
  batches = new Map()
const mat = new T.MeshLambertMaterial(),
  bark = new T.MeshLambertMaterial({ flatShading: true })
mat.onBeforeCompile = illuminate
const vec = new T.Vector3(),
  obj = new T.Object3D()
export function instance(g, m, color, x, y, z, w, d, h, a = 0, tilt = 0, roll = 0, casts = true) {
  m = windMaterial(m)
  obj.position.set(x, z, y)
  obj.scale.set(w, h, d)
  obj.rotation.set(tilt, -a, roll, 'YXZ')
  obj.updateMatrix()
  let key = g.id + '/' + m.id + '/' + casts
  if (!batches.has(key)) batches.set(key, { g, m, casts, items: [] })
  batches.get(key).items.push([obj.matrix.clone(), new T.Color(color)])
}
export function extrude(contour, base, depth, color) {
  contour.closePath()
  const shape = new T.ExtrudeGeometry(contour, { depth, bevelEnabled: false, curveSegments: 8 })
  instance(shape, wall, color, 0, 0, base, 1, 1, 1, 0, -PI / 2)
}

export function finish() {
  for (const { g, m, casts, items } of batches.values()) {
    const mesh = new T.InstancedMesh(g, m, items.length)
    items.forEach(([matrix, c], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, c)
    })
    mesh.castShadow = casts
    mesh.receiveShadow = true
    scene.add(mesh)
  }
  batches.clear()
}
export function block(x, y, w, d, a = 0) {
  barriers.push([x, y, w * 0.5, d * 0.5, Math.cos(a), Math.sin(a)])
}
export function box(x, y, z, w, d, h, c, a = 0, solid = false, m = mat, tilt = 0, roll = 0) {
  instance(cube, m, c, x, y, z, w, d, h, a, tilt, roll, h > 0.075 || z > 1.5)
  if (solid) block(x, y, w, d, a)
}
export function cyl(x, y, z, r, h, c, solid = false) {
  instance(pole, mat, c, x, y, z, 2 * r, 2 * r, h)
  if (solid) block(x, y, 2 * r, 2 * r)
}
export function blob(x, y, z, w, d, h, c, fine = false) {
  instance(fine ? bush : ball, bark, c, x, y, z, w, d, h, rand() * 6, rand() * 0.45, rand() * 0.6)
}
export function beam(x, y, z, u, v, t, r, c) {
  const l = Math.hypot(u - x, v - y, t - z)
  instance(
    cube,
    mat,
    c,
    (x + u) / 2,
    (y + v) / 2,
    (z + t) / 2,
    l,
    r,
    r,
    Math.atan2(v - y, u - x),
    0,
    Math.asin((t - z) / l),
    r > 0.048,
  )
}
export function frame(x, y, a = 0) {
  const cos = Math.cos(a),
    sin = Math.sin(a)
  const at = (u, v) => [x + u * cos - v * sin, y + u * sin + v * cos]
  const b = (u, v, z, w, d, h, c, s = false, tilt = 0) => box(...at(u, v), z, w, d, h, c, a, s, mat, tilt)
  const line = (u, v, z, i, j, k, r, c) => beam(...at(u, v), z, ...at(i, j), k, r, c)
  const sign = (u, v, z, w, h, str, fg, bg, sz = 0) => label(...at(u, v), z, a, w, h, str, fg, bg, sz)
  return { at, b, line, sign, angle: a }
}
export function canvas(w, h, draw) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  draw(cv.getContext('2d'), w, h)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
const labels = new Map()
function label(x, y, z, a, w, h, str, fg, bg, sz) {
  const k = [str, fg, bg, w, h].join()
  if (!labels.has(k)) {
    const W = Math.max(128, Math.min(1536, Math.ceil(w * 210))),
      H = Math.max(48, Math.round((W * h) / w))
    const map = canvas(W, H, (p) => {
      if (bg) {
        p.fillStyle = bg
        p.fillRect(0, 0, W, H)
      }
      p.fillStyle = fg
      p.font = 'bold ' + H * (sz || 0.74) + 'px Arial'
      p.textAlign = 'center'
      p.textBaseline = 'middle'
      p.fillText(str, W / 2, H * 0.54, W * 0.94)
    })
    labels.set(k, new T.MeshLambertMaterial({ map, emissiveMap: map, alphaTest: 0.42 }))
  }
  placeSign(x, y, z, a, w, h, labels.get(k))
}
export function plaque(x, y, z, a, w, h, map) {
  placeSign(x, y, z, a, w, h, new T.MeshLambertMaterial({ map, alphaTest: 0.42 }))
}
function placeSign(x, y, z, a, w, h, material) {
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), material)
  mesh.position.set(x, z, y)
  mesh.rotation.y = -a
  mesh.receiveShadow = true
  scene.add(mesh)
}
export const ao = new T.MeshBasicMaterial({
  transparent: true,
  opacity: 0.46,
  depthWrite: false,
  map: canvas(128, 128, (p) => {
    const g = p.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#1c1612')
    g.addColorStop(0.54, '#251e1966')
    g.addColorStop(1, '#30251e00')
    p.fillStyle = g
    p.fillRect(0, 0, 128, 128)
  }),
})
const plane = new T.PlaneGeometry()
export function lampLight(x, y, z, angle, w = 0.48, d = 0.22, h = 0.08) {
  const street = z > 6
  box(x, y, z, w, d, h, 0xece7d7, angle, false, bulb)
  const size = street ? 4.6 : 1.9
  instance(plane, halo, 0xffffff, x, y, z - h / 2 - 0.03, size, 1, size, 0, 0, 0, false)
  lightPool(x, y, street)
}
export function shadow(x, y, w, d, a = 0, z = 0.105) {
  instance(plane, ao, 0xffffff, x, y, z, w, 1, d, a, -PI / 2, 0, false)
}
export function surface(base, contrast, size, grass = false) {
  const map = canvas(512, 512, (p, w, h) => {
    p.fillStyle = base
    p.fillRect(0, 0, w, h)
    for (let s = 64; s >= 1; s /= 2)
      for (let y = 0; y < h; y += s)
        for (let x = 0; x < w; x += s) {
          p.fillStyle = rand() < 0.5 ? 'black' : 'white'
          p.globalAlpha = (rand() * contrast) / Math.pow(s, 0.36)
          p.fillRect(x, y, s, s)
        }
    if (grass)
      for (let i = 0; i < 38000; i++) {
        p.globalAlpha = 0.35 * rand()
        p.fillStyle = pick(['#29350e', '#dac975', '#a5b74d', '#5b6423'])
        p.fillRect(rand() * 512, rand() * 512, 1 + rand() * 2, 2 + rand() * 7)
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  const m = new T.MeshLambertMaterial({ map })
  m.onBeforeCompile = (s) => {
    illuminate(s)
    if (m === asphalt) wetRoad(s)
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      `#include <uv_vertex>
 vec3 P=(instanceMatrix*vec4(position,1.)).xyz;
 vec3 N=abs(normalize(mat3(instanceMatrix)*normal));
 vMapUv=(N.y>.6?P.xz:(N.x>.6?P.zy:P.xy))/${size.toFixed(2)};`,
    )
  }
  m.customProgramCacheKey = () => String(size)
  return m
}
export const grass = surface('#849547', 0.15, 5, true),
  asphalt = surface('#69696a', 0.19, 7),
  stone = surface('#d0c6b7', 0.1, 4),
  wall = surface('#fff9ec', 0.045, 8)
export function lighting() {
  scene.add(sun, sun.target, hemi)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -48, right: 48, bottom: -48, top: 48, near: 1, far: 220 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00018
  sun.shadow.normalBias = 0.035
  const sky = new T.Mesh(
    new T.SphereGeometry(390, 40, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        night,
        rain,
        flash,
        clock,
        top: { value: new T.Color() },
        low: { value: new T.Color() },
        light: { value: new T.Vector3() },
        cloud: { value: new T.Color() },
      },
      vertexShader:
        'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir;uniform vec3 top,low,light,cloud;uniform float rain,flash,clock;uniform bool night;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec3 v=normalize(dir);float t=max(v.y,0.);
 vec3 col=mix(low,top,pow(smoothstep(0.,.86,t),.39));
 vec2 uv=v.xz/(t+.08)*vec2(1.7,3.8);
 if(rain>0.)uv+=vec2(.042,.012)*clock;
 float f=.5*noise(uv)+.26*noise(uv*2.2)+.14*noise(uv*4.4)+.065*noise(uv*9.)+.035*noise(uv*18.);
 float clouds=smoothstep(.52,.78,f)*smoothstep(.025,.25,t);
 float s=max(0.,dot(v,light));
 if(rain>0.){
   col=mix(col,cloud,smoothstep(.23,.76,f)*smoothstep(0.,.26,t));
   col+=vec3(.42,.51,.73)*flash*(.38+f);
 }else if(night){
   vec2 grid=v.xz/(1.+t)*155.;
   float seed=hash(floor(grid));
   float r=length(fract(grid)-.5);
   float star=smoothstep(.97,1.,seed)*(1.-smoothstep(.015,.16,r));
   col+=vec3(.72,.82,1.)*(star*smoothstep(.04,.44,t)+.065*pow(s,85.)+.15*pow(s,650.)+smoothstep(.99976,.99984,s));
   col=mix(col,cloud,clouds*.65);
 }else{
   col=mix(col,cloud,clouds*.88);
   col+=cloud*(pow(s,8.)*.23+pow(s,200.)*.58+smoothstep(.99983,.99991,s)*2.);
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  scene.add(sky)
  scene.fog = new T.FogExp2(0xdce9ec, 0.0064)
  const u = sky.material.uniforms
  const presets = {
    day: {
      direction: [-0.83, 1.04, 0.64],
      sky: [0x2873c6, 0xe9f3f6, 0xfffefa],
      direct: [0xffecd0, 2.48],
      ambient: [0xd9eaff, 0xe0cdb9, 1.96],
    },
    evening: {
      direction: [-0.83, 0.31, 0.64],
      sky: [0x5274a7, 0xffbe88, 0xffdbb1],
      direct: [0xffac66, 3.5],
      ambient: [0xc2ccfa, 0xbc8c79, 1.26],
    },
    night: {
      direction: [0.7, 0.84, -0.55],
      sky: [0x060d24, 0x38456b, 0x253961],
      direct: [0xabc8ff, 0.49],
      ambient: [0x96b4ff, 0x656da5, 0.41],
    },
  }
  return (time, gradual = false) => {
    const start = clock.value
    const oldSun = sun.intensity,
      oldAmbient = hemi.intensity,
      oldFog = scene.fog.density
    const previous = [u.top, u.low, u.cloud].map((color) => color.value.clone())
    const {
      direction,
      sky: [top, low, cloud],
      direct: [light, strength],
      ambient: [skyColor, ground, intensity],
    } = presets[time]
    setNight(time === 'night')
    for (const m of labels.values()) m.emissive.set(night.value ? 0x999999 : 0x000000)
    const v = u.light.value.set(...direction).normalize()
    u.top.value.set(top)
    u.low.value.set(low)
    u.cloud.value.set(cloud)
    const wet = rain.value > 0
    if (wet) {
      const dim = (time === 'night' ? 0.082 : time === 'evening' ? 0.56 : 1) * (rain.value === 2 ? 0.58 : 1)
      u.top.value.set(0x47566c).multiplyScalar(dim)
      u.low.value.set(0xb4bfcb).multiplyScalar(dim)
      u.cloud.value.set(0x929eaa).multiplyScalar(dim)
    }
    scene.fog.density = wet ? 0.012 + rain.value * 0.0025 : 0.0064
    scene.fog.color.copy(u.low.value)
    sun.color.set(light)
    sun.intensity = strength * (wet ? 0.17 : 1)
    hemi.color.set(skyColor)
    hemi.groundColor.set(ground)
    const ambient = intensity * (wet ? (rain.value === 2 ? 0.67 : 0.86) : 1)
    const sunlight = sun.intensity,
      fog = scene.fog.density
    const colors = [u.top, u.low, u.cloud]
    const target = colors.map((color) => color.value.clone())
    return (x, y, moveSun = true) => {
      // При естественной смене погоды облака, туман и дневной свет меняются вместе.
      if (gradual) {
        const mix = T.MathUtils.smoothstep(clock.value - start, 0, 3.2)
        colors.forEach((color, i) => color.value.lerpColors(previous[i], target[i], mix))
        scene.fog.color.copy(u.low.value)
        scene.fog.density = T.MathUtils.lerp(oldFog, fog, mix)
        sun.intensity = T.MathUtils.lerp(oldSun, sunlight, mix)
        hemi.intensity = T.MathUtils.lerp(oldAmbient, ambient, mix)
        if (mix === 1) gradual = false
      } else hemi.intensity = ambient
      hemi.intensity += flash.value * 2.7
      sky.position.copy(camera.position)
      if (!moveSun) return
      sun.target.position.set(Math.round(x), 0, Math.round(y))
      sun.position.copy(sun.target.position).addScaledVector(v, 105)
    }
  }
}

// Градиент на стекле задан в координатах самого окна и не зависит от камеры.
const glassMaterial = new T.MeshLambertMaterial()
glassMaterial.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec2 pane;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
 pane=position.xy;`,
    )
  shader.fragmentShader =
    'varying vec2 pane;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
 float border=smoothstep(.43,.5,max(abs(pane.x),abs(pane.y)));
 diffuseColor.rgb *= (.97+.38*pane.y)*(1.-.32*border);
 diffuseColor.rgb += vec3(.012,.026,.046);`,
    )
}
glassMaterial.emissiveMap = canvas(64, 96, (p, w, h) => {
  const g = p.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.62, '#d6d6d6')
  g.addColorStop(1, '#ababab')
  p.fillStyle = g
  p.fillRect(0, 0, w, h)
  for (let i = 0; i < w; i += 5) {
    p.fillStyle = 'rgba(0,0,0,0.07)'
    p.fillRect(i, 0, 2, h)
  }
})
export function pane(x, y, a, w, h, z, color, center) {
  box(
    x,
    y,
    z,
    w,
    0.024,
    h,
    color,
    a,
    false,
    center ? windowMaterial(glassMaterial, center, z) : glassMaterial,
  )
}
