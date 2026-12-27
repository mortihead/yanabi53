import { storeElevation51 } from './boulevard51.js'
import { fenceRuns } from './officeFence.js'
import { createAnimals } from './animals.js'
import { entry51Elevation } from './house51.js'
import * as T from 'three'
import { scene, camera, PI, finish, lighting, footprints, barriers, roads } from './world.js'
import { linkElevation, linkX, passageOffset } from './linkHouse.js'
import { shopElevation } from './frontage.js'
import { courtyardElevation } from './courtyard.js'
import { porchElevation, yardEntries } from './yardFacade.js'
import { houses } from './houses.js'
import { street } from './street.js'
import { trees } from './trees.js'
import { toggle, audioTick } from './audio.js'
const $ = (s) => document.querySelector(s),
  view = $('#view'),
  atlas = $('#atlas'),
  plan = $('#plan')
const touch = matchMedia('(pointer:coarse)').matches
const points = [
  ['Уфа-печать', -16.62, 12.4, -0.23, 0.092],
  ['Остановка', -21, 33, 2.4, 0.09],
  ['Подъезд № 1', 14.65, 8.35, -1.96, 0.29],
  ['Детская площадка', 51, 25, -1.23, 0.04],
  ['Детский сад № 262', 80.6, 45, 0, 0.14],
]
let windowView = false,
  panoramaLift = 0
let playing = false,
  started = false,
  evening = false,
  sound = false,
  renderer,
  animals,
  updateLight,
  setTime,
  dirty = true
let x = -22.2,
  y = 21,
  yaw = -0.53,
  pitch = 0.175,
  elapsed = 0,
  walked = 0,
  lastStep = 0
// Ссылки на вид с улицы сохраняют обычный старт для главной страницы.
const viewpoints = new Map([
  ['#boulevard51', [-35, 61.75, 0, 0.39]],
  ['#stores51', [-19, 55, 0.52, 0.163]],
  ['#51', [45.16, 14.19, 2.29, 0.32]],
  ['#garages', [22, 30, 0.38, 0.04]],
  ['#cars', [18.65, 7.28, 0.84, -0.175]],
  ['#yard531', [78.8, 25, -1.57, 0.51]],
  ['#entry531', [68.3, 8.54, -0.46, 0.08]],
  ['#garden51', [11.62, 26.67, 2.29, -0.107]],
  ['#51-yard', [31, 34.4, 2.95, 0.408]],
  ['#53', [-35, -5.7, 0, 0.395]],
  ['#shop', [-14.65, -26.6, 0.337, 0.234]],
  ['#railway-corner', [73, -38, 1.879, 0.447]],
  ['#shops-corner', [74, -26.5, 2.55, 0.12]],
  ['#railway', [-26, -36.5, 0.35, 0.387]],
  ['#53-1', [79, -33, PI / 2, 0.39]],
  ['#animals', [16.53, 7.87, -0.25, -0.39]],
  ['#cat', [38.24, 14.68, 0.54, -0.54]],
  ['#annex', [76.25, 8.52, 2.29, 0.06]],
  ['#drive', [14.18, 10.89, -0.094, 0.072]],
  ['#playground', [38.68, 26.1, -1.803, 0.185]],
  ['#yard', [11.2, 32.57, -1.07, 0.356]],
  ['#stairs', [25.5, 8.67, 3.38, 0.48]],
  ['#corner', [7.92, 6.28, -1.077, 0.79]],
  ['#window', [11.5, 2.1, 0.995, -0.124]],
  ['#51-1', [33, 35.9, 0.81, 0.103]],
  ['#53-2', [122, -38, PI / 2, 0.431]],
])
function openView(hash = location.hash) {
  const viewPoint = viewpoints.get(hash)
  if (!viewPoint) return
  windowView = hash === '#window'
  // Панорама снята выше глаз. При ходьбе камера плавно опускается.
  panoramaLift = hash === '#drive' ? 0.83 : hash === '#garden51' ? 0.51 : 0
  resize()
  ;[x, y, yaw, pitch] = viewPoint
  dirty = true
  if (atlas.open) atlas.close()
  clear()
  started = playing = true
  document.body.classList.add('playing')
  $('#tip').style.opacity = 0
  if (windowView)
    toast(touch ? 'Сдвиньте джойстик, чтобы выйти во двор' : 'Вид из окна · WASD для выхода во двор')
}
addEventListener('hashchange', () => openView())
const keys = new Set(),
  visited = new Set()
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.fov = windowView
    ? Math.min(87, Math.max(29, (2 * Math.atan(0.396 / camera.aspect) * 180) / PI))
    : camera.aspect < 1
      ? 79
      : 64
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, touch ? 1.35 : 1.55, Math.sqrt(2350000 / (innerWidth * innerHeight))),
  )
  renderer.setSize(innerWidth, innerHeight, false)
  dirty = true
}
function init() {
  renderer = new T.WebGLRenderer({ canvas: view, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  houses()
  street()
  trees()
  finish()
  animals = createAnimals(scene)
  setTime = lighting()
  updateLight = setTime(false)
  resize()
  addEventListener('resize', resize)
  if (!document.fullscreenEnabled) $('#full').remove()
  openView()
  frame(performance.now())
  $('#loading').remove()
}
function restorePointer() {
  if (!touch && view.requestPointerLock && !document.pointerLockElement) {
    try {
      view.requestPointerLock()?.catch(() => {})
    } catch {}
  }
}
function play() {
  document.activeElement?.blur()
  playing = true
  started = true
  document.body.classList.add('playing')
  $('#tip').textContent = touch
    ? 'Слева движение, справа обзор'
    : 'WASD  ·  мышь для обзора  ·  Shift бег  ·  M карта  ·  Esc пауза'
  $('#tip').style.opacity = 1
  clearTimeout(play.timer)
  play.timer = setTimeout(() => ($('#tip').style.opacity = 0), 5700)
  restorePointer()
}
function clear() {
  keys.clear()
  lookId = null
  stickId = null
  stickX = stickY = 0
  $('#stick i').style.transform = ''
}
function pause() {
  playing = false
  clear()
  document.exitPointerLock?.()
  document.body.classList.remove('playing')
  $('#start span').textContent = 'Продолжить'
  $('#intro').textContent = 'Найдено мест ' + visited.size + ' из ' + points.length
}
let toastTimer
function toast(text) {
  $('#toast').textContent = text
  $('#toast').style.opacity = 1
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('#toast').style.opacity = 0), 3400)
}
function visit() {
  points.forEach(([name, u, v], i) => {
    if (visited.has(i) || Math.hypot(x - u, y - v) > 3.45) return
    visited.add(i)
    $('#score').textContent = 'Места ' + visited.size + ' / ' + points.length
    toast(
      visited.size === points.length
        ? 'Все места найдены! Можно гулять дальше'
        : name + '   ·   ' + visited.size + ' из ' + points.length,
    )
  })
}
function drawMap() {
  const p = plan.getContext('2d')
  p.setTransform(1, 0, 0, 1, 0, 0)
  p.fillStyle = '#cedbb8'
  p.fillRect(0, 0, 1000, 800)
  p.setTransform(5, 0, 0, 5, 220, 220)
  for (const [u, v, i, j, w, s] of roads) {
    p.strokeStyle = s ? '#f4ecdb' : '#fffdf5'
    p.lineWidth = w
    p.beginPath()
    p.moveTo(u, v)
    p.lineTo(i, j)
    p.stroke()
  }
  p.textAlign = 'center'
  p.textBaseline = 'middle'
  for (const [u, v, w, d, id] of footprints) {
    p.fillStyle = id === '53' ? '#d18b50' : '#a9a899'
    p.fillRect(u, v, w, d)
    if (id === '53/1') {
      p.fillStyle = '#fffdf5'
      for (const s of [-1, 1]) p.fillRect(linkX + s * passageOffset - 1.63, v, 3.26, d)
    }
    p.fillStyle = '#24342c'
    p.font = 'bold 3.2px Arial'
    if (id && (w > 16 || id === '51')) p.fillText(id, u + w / 2, v + d / 2)
    if (id === '51/1') {
      p.font = '2.9px Arial'
      p.fillText('Военкомат', 55, 44.5)
    }
  }
  p.strokeStyle = '#315e45'
  p.lineWidth = 0.68
  p.beginPath()
  for (const [x, y, u, v] of fenceRuns) {
    p.moveTo(x, y)
    p.lineTo(u, v)
  }
  p.stroke()
  p.fillStyle = '#566056'
  p.font = '3.3px Arial'
  p.fillText('Железнодорожный пер.', 40, -28)
  p.save()
  p.translate(-33, 38)
  p.rotate(-PI / 2)
  p.fillText('Бульвар Тухвата Янаби', 0, 0)
  p.restore()
  points.forEach(([, u, v], i) => {
    p.fillStyle = visited.has(i) ? '#246553' : '#ffda60'
    p.strokeStyle = '#fff'
    p.lineWidth = 0.6
    p.beginPath()
    p.arc(u, v, 4.35, 0, PI * 2)
    p.fill()
    p.stroke()
    p.fillStyle = visited.has(i) ? '#fff' : '#102724'
    p.font = 'bold 4.5px Arial'
    p.fillText(i + 1, u, v + 0.23)
  })
  p.translate(x, y)
  p.rotate(yaw)
  p.fillStyle = '#1666d4'
  p.strokeStyle = 'white'
  p.lineWidth = 0.72
  p.beginPath()
  p.moveTo(4, 0)
  p.lineTo(-2.8, -2.65)
  p.lineTo(-1.6, 0)
  p.lineTo(-2.8, 2.65)
  p.closePath()
  p.fill()
  p.stroke()
}
function jump(i) {
  panoramaLift = 0
  windowView = false
  resize()
  ;[, x, y, yaw, pitch] = points[i]
  dirty = true
  atlas.close()
  play()
  visit()
}
plan.onclick = (e) => {
  const r = plan.getBoundingClientRect()
  const u = (((e.clientX - r.left) * 1000) / r.width - 220) / 5,
    v = (((e.clientY - r.top) * 800) / r.height - 220) / 5
  const i = points.findIndex(([, a, b]) => Math.hypot(a - u, b - v) < 5.2)
  if (i >= 0) jump(i)
  else if (u >= -9 && u <= 7 && v >= 26.5 && v <= 97) openView('#51')
}
function showMap() {
  if (atlas.open) {
    atlas.close()
    if (playing) restorePointer()
    return
  }
  clear()
  document.exitPointerLock?.()
  drawMap()
  $('#places').replaceChildren()
  points.forEach(([name], i) => {
    const btn = document.createElement('button')
    btn.innerHTML = '<b>' + (i + 1) + '</b>' + name
    if (visited.has(i)) btn.className = 'found'
    btn.onclick = () => jump(i)
    $('#places').append(btn)
  })
  for (const [label, hash] of [
    ['Вид вдоль дома 53', '#drive'],
    ['Вид из окна дома 53', '#window'],
    ['У карусели', '#playground'],
    ['Дом 51 с бульвара', '#boulevard51'],
    ['Магазины дома 51', '#stores51'],
    ['Гаражи со стороны дома 51', '#garages'],
    ['Автомобили у площадки', '#cars'],
    ['Лоджии 53/1 со двора', '#yard531'],
    ['Подъезд 53/1 со двора', '#entry531'],
    ['Клумбы у дома 51', '#garden51'],
    ['Кошка и голуби', '#animals'],
    ['У постройки возле 53/1', '#annex'],
  ]) {
    const button = document.createElement('button')
    button.textContent = label
    button.onclick = () => openView(hash)
    $('#places').append(button)
  }
  atlas.showModal()
}
document.querySelectorAll('.atlas,#closeMap').forEach((b) => (b.onclick = showMap))
$('#start').onclick = play
$('#pauseBtn').onclick = pause
$('#sound').onclick = () => {
  sound = !sound
  toggle(sound)
  $('#sound use').setAttribute('href', sound ? '#volume' : '#muted')
  $('#sound').title = sound ? 'Выключить звук' : 'Включить звуки двора'
}
$('#time').onclick = () => {
  evening = !evening
  updateLight = setTime(evening)
  dirty = true
  $('#time use').setAttribute('href', evening ? '#dusk' : '#sun')
  $('#time span').textContent = evening ? 'Вечер' : 'День'
}
$('#full').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
  if (e.code === 'KeyM') {
    showMap()
    return
  }
  if (atlas.open) return
  if (e.code === 'Escape' && playing) {
    pause()
    return
  }
  if (e.code === 'KeyT') $('#time').click()
  if (e.code === 'KeyV') $('#sound').click()
  if (playing) keys.add(e.code)
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => {
  clear()
  if (playing && !atlas.open) pause()
})
document.addEventListener('visibilitychange', () => {
  if (sound) toggle(!document.hidden)
})
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement && playing && !atlas.open && !touch) pause()
})
let lookId = null,
  lookX,
  lookY,
  stickId = null,
  stickX = 0,
  stickY = 0,
  originX,
  originY
function look(dx, dy, scale) {
  yaw += dx * scale
  pitch = T.MathUtils.clamp(pitch - dy * scale, -1.36, 1.44)
}
view.onpointerdown = (e) => {
  if (!playing || atlas.open) return
  if (e.pointerType === 'mouse') restorePointer()
  view.setPointerCapture(e.pointerId)
  if (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.45) {
    stickId = e.pointerId
    originX = e.clientX
    originY = e.clientY
  } else {
    lookId = e.pointerId
    lookX = e.clientX
    lookY = e.clientY
  }
}
view.onpointermove = (e) => {
  if (!playing || atlas.open || document.pointerLockElement) return
  if (e.pointerId === stickId) {
    stickX = (e.clientX - originX) / 40
    stickY = (e.clientY - originY) / 40
    const f = Math.max(1, Math.hypot(stickX, stickY))
    stickX /= f
    stickY /= f
    $('#stick i').style.transform = 'translate(' + stickX * 30 + 'px,' + stickY * 30 + 'px)'
  } else if (e.pointerId === lookId) {
    look(e.clientX - lookX, e.clientY - lookY, 0.005)
    lookX = e.clientX
    lookY = e.clientY
  }
}
view.onpointercancel = view.onpointerup = (e) => {
  if (e.pointerId === stickId) {
    stickX = stickY = 0
    stickId = null
    $('#stick i').style.transform = ''
  }
  if (e.pointerId === lookId) lookId = null
}
document.addEventListener('mousemove', (e) => {
  if (playing && document.pointerLockElement === view) look(e.movementX, e.movementY, 0.00225)
})
function move(dx, dy) {
  x += dx
  y += dy
  const R = 0.295
  for (const [u, v, w, d, c, s] of barriers) {
    const a = (x - u) * c + (y - v) * s,
      b = (y - v) * c - (x - u) * s
    if (Math.abs(a) >= w + R || Math.abs(b) >= d + R) continue
    if (w + R - Math.abs(a) < d + R - Math.abs(b)) {
      const dist = (a < 0 ? -1 : 1) * (w + R) - a
      x += dist * c
      y += dist * s
    } else {
      const dist = (b < 0 ? -1 : 1) * (d + R) - b
      y += dist * c
      x -= dist * s
    }
  }
  x = T.MathUtils.clamp(x, -42, 153)
  y = T.MathUtils.clamp(y, -38, 109)
}
function update(dt) {
  const key = (k) => Number(keys.has(k))
  yaw += dt * 1.72 * (key('ArrowRight') - key('ArrowLeft'))
  const forward = key('KeyW') - key('KeyS') + key('ArrowUp') - key('ArrowDown') - stickY
  const side = key('KeyD') - key('KeyA') + stickX
  if (windowView) {
    if (!forward && !side) return
    windowView = false
    y = 5.8
    pitch = 0.035
    resize()
    $('#toast').style.opacity = 0
  }
  if (forward || side) panoramaLift = Math.max(0, panoramaLift - dt * 1.65)
  const speed = key('ShiftLeft') || key('ShiftRight') ? 5.4 : touch ? 3.5 : 2.39
  const len = (dt * speed) / Math.max(1, Math.hypot(forward, side)),
    oldX = x,
    oldY = y
  move(
    len * (forward * Math.cos(yaw) - side * Math.sin(yaw)),
    len * (forward * Math.sin(yaw) + side * Math.cos(yaw)),
  )
  walked += Math.hypot(oldX - x, oldY - y)
  const step = walked - lastStep > (speed > 4 ? 1.53 : 1.08)
  if (step) lastStep = walked
  if (sound) audioTick(step)
  visit()
}
let last = 0,
  lx = Infinity,
  ly = Infinity
function frame(now) {
  const dt = Math.min(0.045, (now - last) / 1000)
  last = now
  elapsed += dt
  if (playing && !atlas.open) {
    update(dt)
    animals.update(dt, windowView ? Infinity : x, y)
  }
  if ((atlas.open || (!playing && started)) && !dirty) {
    requestAnimationFrame(frame)
    return
  }
  const intro = !started
  const cx = intro ? -32.7 : x,
    cy = intro ? 23.6 : y
  const a = intro ? (camera.aspect < 1 ? -0.7 : -0.83) + 0.022 * Math.sin(elapsed * 0.21) : yaw
  const h = intro ? (camera.aspect < 1 ? 0.18 : 0.32) : pitch
  let stepHeight = Math.max(
    entry51Elevation(x, y),
    storeElevation51(x, y),
    linkElevation(x, y),
    courtyardElevation(x, y),
    shopElevation(x, y),
    porchElevation(x, y),
  )
  if (x >= 7.32 && x <= 8.61 && Math.abs(y - 6.99) < 1.26) stepHeight = Math.min(0.32, (8.61 - x) * 0.43)
  const entryY = x > 92 ? 1.19 : 0.99
  if (
    y > entryY &&
    y < entryY + 2.97 &&
    [yardEntries[0], 96.5, 104, 126.4, 142.8].some((u) => Math.abs(u - x) < 1.48)
  )
    stepHeight = Math.min(0.41, (entryY + 2.97 - y) * 0.47)
  camera.position.set(
    cx,
    windowView ? 17.85 : intro ? 1.83 : 1.68 + panoramaLift + stepHeight + 0.021 * Math.sin(walked * 3.4),
    cy,
  )
  camera.rotation.set(h, -a - PI / 2, 0, 'YXZ')
  if (dirty || Math.hypot(cx - lx, cy - ly) > 9) {
    lx = cx
    ly = cy
    updateLight(cx, cy)
    renderer.shadowMap.needsUpdate = true
    dirty = false
  }
  renderer.render(scene, camera)
  requestAnimationFrame(frame)
}
try {
  init()
} catch (e) {
  console.error(e)
  $('#loading').textContent = 'Не удалось запустить 3D. Включите WebGL 2 и обновите страницу.'
}
