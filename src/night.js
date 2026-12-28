import * as T from 'three'

export const night = { value: false }
export const bulb = new T.MeshLambertMaterial({ emissive: 0xffe6aa, emissiveIntensity: 0 })
const windows = new Map()

// Все створки одного окна получают один оттенок, даже при повторном переключении времени.
export function windowMaterial(base, [x, y], z) {
  const seed = Math.sin(x * 13.7 + y * 37.1 + z * 81.9) * 43758.5453
  const n = seed - Math.floor(seed)
  if (n > (z < 3 ? 0.52 : 0.29)) return base
  const color = n < 0.06 ? 0xffd286 : n < 0.16 ? 0xd69558 : n < 0.23 ? 0x9c6137 : 0xacc5d5
  const key = base.id + '/' + color
  if (!windows.has(key)) {
    const m = base.clone()
    m.onBeforeCompile = base.onBeforeCompile
    m.emissive.set(color)
    m.emissiveIntensity = 0
    windows.set(key, m)
  }
  return windows.get(key)
}

// На общей карте квартала красный канал хранит свет фонарей, зелёный - козырьков.
const map = document.createElement('canvas')
map.width = map.height = 1024
const ctx = map.getContext('2d')
const pools = { value: new T.CanvasTexture(map) }
pools.value.flipY = false
// Непрозрачный фон сохраняет спад яркости в RGB даже на краю светового пятна.
ctx.fillRect(0, 0, map.width, map.height)
ctx.globalCompositeOperation = 'lighter'
export function lightPool(x, y, street) {
  const r = street ? 13 : 4.7
  ctx.save()
  ctx.setTransform(2, 0, 0, 2, 2 * (x + 96), 2 * (y + 96))
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r)
  const color = street ? '255,0,0' : '0,255,0'
  for (const [stop, alpha] of [
    [0, 1],
    [0.24, 0.82],
    [0.55, 0.31],
    [0.8, 0.06],
    [1, 0],
  ])
    g.addColorStop(stop, 'rgba(' + color + ',' + alpha + ')')
  ctx.fillStyle = g
  ctx.fillRect(-r, -r, 2 * r, 2 * r)
  ctx.restore()
}

export function illuminate(shader) {
  shader.uniforms.night = night
  shader.uniforms.pools = pools
  shader.vertexShader =
    'varying vec3 worldPos;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nworldPos=(instanceMatrix*vec4(position,1.)).xyz;',
    )
  shader.fragmentShader =
    'varying vec3 worldPos; uniform sampler2D pools; uniform bool night;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    if(night){
      vec2 lightMap=texture2D(pools,(worldPos.xz+96.)/512.).rg;
      vec3 streetLight=vec3(.75,.42,.18)*lightMap.r*(1.-smoothstep(1.,10.,worldPos.y));
      vec3 porchLight=vec3(.80,.56,.31)*lightMap.g*(1.-smoothstep(2.6,4.,worldPos.y));
      outgoingLight+=diffuseColor.rgb*(streetLight+porchLight);
    }
    #include <opaque_fragment>`,
    )
}

export const halo = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  vertexShader: `
    varying vec2 offset;
    void main(){
      offset=position.xy*2.;
      vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      center.xy+=position.xy*instanceMatrix[0].x;
      gl_Position=projectionMatrix*center;
    }`,
  fragmentShader: `
    varying vec2 offset;
    void main(){
      float r=length(offset);
      float glow=.34*exp(-5.*r)+.7*exp(-22.*r);
      gl_FragColor=vec4(1.,.75,.39,glow*(1.-smoothstep(.65,1.,r)));
    }`,
})
export function setNight(active) {
  night.value = active
  halo.visible = active
  bulb.emissiveIntensity = active ? 1.7 : 0
  for (const m of windows.values()) m.emissiveIntensity = active ? 1 : 0
}
