import { ShaderChunk } from 'three'

export const windTime = { value: 0 }
const materials = new Map()
let moving = false

// Выбираем дерево целиком по основанию ствола при сборке сцены.
export function yardTree(build) {
  return (x, y, ...rest) => {
    if (x < 8 || x > 79 || y < 1 || y > 35) return build(x, y, ...rest)
    moving = true
    try {
      return build(x, y, ...rest)
    } finally {
      moving = false
    }
  }
}

// Изгиб считаем после перехода в общие координаты. В точках соединения
// ствол, ветка и лист получают одинаковое смещение, корни остаются на месте.
const projection = ShaderChunk.project_vertex.replace(
  'mvPosition = instanceMatrix * mvPosition;',
  `
    mvPosition = instanceMatrix * mvPosition;
    vec3 p = mvPosition.xyz;
    float t = windTime - dot(p.xz, vec2(.085, .035));
    float gust = smoothstep(.1, .95, .64*sin(.92*t) + .47*sin(.53*t + 1.2));
    float flex = pow(clamp((p.y - .35) / 11., 0., 1.25), 2.);
    float sway = .028*sin(2.1*t) + gust*(.15 + .09*sin(2.7*t) + .032*sin(4.3*t + .5*p.y));
    mvPosition.xz += flex * vec2(sway, .42*sway + .035*sin(1.7*t));
  `,
)

export function windMaterial(base) {
  if (!moving || !base.isMeshLambertMaterial) return base
  if (!materials.has(base)) {
    const m = base.clone()
    m.onBeforeCompile = (shader, renderer) => {
      base.onBeforeCompile(shader, renderer)
      shader.uniforms.windTime = windTime
      shader.vertexShader =
        'uniform float windTime;\n' + shader.vertexShader.replace('#include <project_vertex>', projection)
    }
    m.customProgramCacheKey = () => 'wind-' + base.customProgramCacheKey()
    materials.set(base, m)
  }
  return materials.get(base)
}
