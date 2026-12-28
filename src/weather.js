import * as T from 'three'

export const rain = { value: 0 }
export const flash = { value: 0 }
export const clock = { value: 0 }
const headlamps = { value: new T.Vector4() }

// Капли зациклены в мировых координатах вокруг камеры. При повороте камеры
// и в движущемся автобусе пелена дождя остаётся привязана к улице.
function drops(bus) {
  const count = 12500
  const ends = new Float32Array(count * 6)
  for (let i = 0; i < ends.length; i += 6) {
    ends[i] = ends[i + 3] = Math.random() * 40
    ends[i + 1] = ends[i + 4] = Math.random() * 21
    ends[i + 2] = ends[i + 5] = Math.random() * 40
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(ends, 3))
  const axis = new T.Vector2()
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { clock, rain, center: { value: bus.position }, axis: { value: axis } },
    vertexShader: `
    uniform float clock,rain;
    uniform vec3 center;
    uniform vec2 axis;
    varying float alpha;
    void main() {
      float tip=float(gl_VertexID%2);
      float speed=7.+fract(position.x*.83)*3.+rain;
      vec3 velocity=vec3(1.35*rain,-speed,.43);
      vec3 size=vec3(40.,21.,40.);
      vec3 origin=vec3(cameraPosition.x-20.,max(0.,cameraPosition.y-6.),cameraPosition.z-20.);
      vec3 p=origin+mod(position-origin+velocity*clock,size);
      vec2 d=p.xz-center.xz;
      vec2 local=vec2(dot(d,axis),dot(d,vec2(-axis.y,axis.x)));
      bool dry=p.y<3.45 && ((abs(local.x)<1.32 && abs(local.y)<5.4) ||
            (abs(p.x+23.3)<1.42 && abs(p.z-35.)<3.65));
      float dist=length(p-cameraPosition);
      alpha=dry?0.:(.33-.26*tip)*(1.-smoothstep(4.,20.,dist))*smoothstep(.42,1.9,dist);
      p-=velocity*.021*tip;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `varying float alpha;
    void main(){
      gl_FragColor=vec4(.76,.85,.96,alpha);
    }`,
  })
  const mesh = new T.LineSegments(geometry, material)
  mesh.frustumCulled = false
  mesh.renderOrder = 1
  mesh.visible = false
  return { mesh, axis, count }
}

// И ручной выбор, и автоматическая смена дают полный интервал до следующей
// перемены. Считаем только время активной прогулки.
export function forecast(random = Math.random) {
  let remaining
  function reset() {
    remaining = 45 + random() * 60
  }
  reset()
  return {
    reset,
    tick(dt, current) {
      remaining -= dt
      if (remaining > 0) return current
      reset()
      // Ясная погода и дождь встречаются чаще грозы.
      const options = [
        [1, 1, 1, 2],
        [0, 0, 2, 2],
        [1, 1, 1, 0],
      ]
      return options[current][Math.floor(random() * 4)]
    },
  }
}

export function createWeather(scene, bus, thunder) {
  const { mesh, axis, count } = drops(bus)
  scene.add(mesh)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let next, rumble, age
  function set(level) {
    rain.value = level
    flash.value = 0
    age = rumble = Infinity
    next = 3.5
    mesh.visible = level > 0
    mesh.geometry.setDrawRange(0, level === 2 ? count * 2 : count)
  }
  function update(dt, aboard) {
    clock.value += dt
    axis.set(Math.cos(bus.angle), -Math.sin(bus.angle))
    headlamps.value.set(bus.position.x, bus.position.z, axis.x, axis.y)
    bus.setCabin(aboard, rain.value, clock.value)
    if (rain.value !== 2) return
    age += dt
    next -= dt
    if (next <= 0) {
      next = 11 + Math.random() * 15
      age = 0
      rumble = 0.7 + Math.random() * 2.2
    }
    if (age >= rumble && Number.isFinite(rumble)) {
      rumble = Infinity
      thunder()
    }
    flash.value = reduced.matches ? 0 : Math.exp(-age * 6)
  }
  set(0)
  return { set, update }
}

// На мокром асфальте сильнее виден отблеск неба под скользящим углом.
// Координаты поверхности и карта фонарей приходят из illuminate.
export function wetRoad(shader) {
  Object.assign(shader.uniforms, { rain, clock, flash, headlamps })
  shader.fragmentShader =
    'uniform float rain,clock,flash;uniform vec4 headlamps;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    if(rain>0. && worldPos.y<.3){
      vec2 uv=worldPos.xz;
      vec2 cell=floor(uv*1.6);
      float seed=fract(sin(dot(cell,vec2(13.71,53.42)))*2131.);
      float age=fract(clock*1.9+seed);
      float r=length(fract(uv*1.6)-.28-.44*vec2(seed,fract(seed*7.)));
      float ring=(1.-smoothstep(.005,.036,abs(r-.27*age)))*(1.-age);
      float grazing=1.-abs(normalize(cameraPosition-worldPos).y);
      float gleam=smoothstep(.22,.62,texture2D(map,vMapUv*.41).r*3.);
      vec3 tint=night?vec3(.03,.053,.085):vec3(.24,.30,.36);
      if(night) tint+=vec3(.52,.28,.09)*texture2D(pools,(uv+96.)/512.).r;
      outgoingLight=outgoingLight*.56+(tint+flash*.18)*(.1+gleam*.54)*pow(grazing,3.);
      outgoingLight+=tint*ring*.53*(1.-smoothstep(4.,13.,length(cameraPosition-worldPos)));
    }
    if(night && worldPos.y<.3){
      vec2 d=worldPos.xz-headlamps.xy;
      float ahead=dot(d,vec2(headlamps.w,-headlamps.z))-5.37;
      float across=abs(dot(d,headlamps.zw));
      float beam=smoothstep(.35,2.7,ahead)*(1.-smoothstep(3.,22.,ahead));
      float spread=.32+.23*max(ahead,0.);
      beam*=1.-smoothstep(.15*spread,spread,abs(across-.96));
      outgoingLight+=diffuseColor.rgb*vec3(1.,.79,.44)*beam*1.72;
    }
    #include <opaque_fragment>`,
    )
}

// Расстояние от оси дворника и угол хода задают очищаемый сектор.
// На боковых стёклах остаются мелкие капли и редкие вытянутые потёки.
export function wetGlass(shader) {
  Object.assign(shader.uniforms, { rain, clock })
  shader.vertexShader =
    'varying vec3 pane;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n pane=position;')
  shader.fragmentShader =
    'varying vec3 pane;uniform float rain,clock;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    if(rain>0.){
      bool side=abs(pane.x)>1.16;
      vec2 uv=vec2(side?pane.z:pane.x,pane.y);
      uv=mat2(.92,.39,-.39,.92)*uv;
      uv+=.007*vec2(sin(uv.y*52.),sin(uv.x*61.));
      vec2 cell=floor(uv*31.);
      float seed=fract(sin(dot(cell,vec2(65.48,22.69)))*1728.);
      float age=fract(clock*(.09+.22*seed)+seed*13.);
      vec2 d=fract(uv*31.)-.17-.66*vec2(fract(seed*62.),fract(seed*11.));
      d.y+=age*age*.12;
      float radius=(.016+.14*seed*seed)*smoothstep(.0,.32,age)*(1.-smoothstep(.88,1.,age));
      float dist=length(d*vec2(1.,.81));
      float bead=smoothstep(.15,.43,seed)*(1.-smoothstep(radius,radius+.035,dist));
      if(pane.z< -5.){
        vec2 arm=vec2(abs(pane.x)-.654,pane.y-1.464);
        float a=atan(-arm.x,arm.y);
        float swept=step(.34,length(arm))*step(length(arm),.82)*step(-.614,a)*step(a,.806);
        float phase=clock*(rain>1.5?5.:3.3);
        float pass=acos(clamp((a-.096)/.71,-1.,1.));
        float since=min(mod(phase-pass,6.283),mod(phase+pass,6.283));
        bead*=mix(1.,smoothstep(.1,5.,since)*.56,swept);
      }
      outgoingLight=mix(outgoingLight,vec3(.76,.87,1.)*smoothstep(-.055,.065,-d.y),bead*.86);
      diffuseColor.a+=bead*.43;
    }
    #include <opaque_fragment>`,
    )
}
