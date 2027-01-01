import { createRegions } from './regions.js'
import { prepareParking } from './parking.js'
import { updateDetail } from './staticBatches.js'
import { stops, ring } from './ring.js'
import { puddles } from './puddles.js'
import { passenger } from './passenger.js'
import { createWeather, forecast, rain } from './weather.js'
import { createBus } from './bus.js'
import { windTime } from './wind.js'
import { infillElevation } from './infill202.js'
import { center51, driveY, drive49Y, north51, railwayCenterY } from './layout53.js'
import { landscaping, grove, gardenFences } from './landscape.js'
import { track, obstacleStrip } from './sports.js'
import { districtViews, residences } from './district.js'
import { schoolElevation, schoolFence } from './school.js'
import { storeElevation51 } from './boulevard51.js'
import { fenceRuns } from './officeFence.js'
import { createGopniks } from './gopnik.js'
import { createAnimals } from './animals.js'
import { railwayElevation } from './railwayAnnex.js'
import { doors201, elevation201 } from './house201.js'
import { center20, entries20, elevation20 } from './house20.js'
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
import { toggle, audioTick, muteScene, playThunder, speak } from './audio.js'
const $ = (s) => document.querySelector(s),
  view = $('#view'),
  atlas = $('#atlas'),
  plan = $('#plan')
const touch = matchMedia('(pointer:coarse)').matches
const weatherTimer = forecast()
const skies = [
  ['clear', 'Ясно'],
  ['rain', 'Дождь'],
  ['storm', 'Гроза'],
]
const times = [
  ['day', 'День', '#sun'],
  ['evening', 'Вечер', '#dusk'],
  ['night', 'Ночь', '#moon'],
]
const points = [
  ['Уфа-печать', -21.9, 19.65, -0.36, 0.085],
  ['Остановка', -21, 33, 2.4, 0.09],
  ['Подъезд № 1', 14.65, 8.35, -1.96, 0.29],
  ['Детская площадка', 51, 25, -1.23, 0.04],
  ['Детский сад № 262', 80.6, 45, 0, 0.14],
]
let windowView = false,
  viewZoom = 0,
  panoramaLift = 0
let playing = false,
  started = false,
  timeIndex = 0,
  sound = false,
  renderer,
  animals,
  updateGopniks,
  updateWater,
  bus,
  rider,
  weather,
  updateLight,
  setTime,
  dirty = true
let x = -22.2,
  y = driveY - 2.8,
  yaw = -0.53,
  pitch = 0.175,
  elapsed = 0,
  walked = 0,
  lastStep = 0
// Ссылки на вид с улицы сохраняют обычный старт для главной страницы.
const viewpoints = new Map([
  ...districtViews,
  ['#20', [217, 9, 0.145, 0.36]],
  ['#ferina', [313, center20, PI, 0.353]],
  ['#peace', [269, -37, 1.66, 0.381]],
  ['#clinic-corner', [173.2, -34.3, 1.16, 0.36]],
  ['#railway201', [245, -39, 2.01, 0.421]],
  ['#20-1', [243, 19, -2.35, 0.43]],
  ['#yard201', [225.06, 10.1, 2.326, -0.124]],
  ['#bins201', [212, 8.35, 2.83, -0.065]],
  ['#20-2', [167.7, 19.7, -1.76, 0.607]],
  ['#entry202', [166.18, 11.16, -1.804, 0.218]],
  ['#22А', [261, 68, -0.46, 0.19]],
  ['#262', [115, 48, 1.57, 0.15]],
  ['#parking68', [79.65, 103.3, 0.601, -0.186]],
  ['#north68', [162.8, 104.7, 1.962, -0.01]],
  ['#east68', [170, 184.6, -3.04, 0.302]],
  ['#school', [96, 188, 0, 0.18]],
  ['#field', [116, 134, -0.29, -0.065]],
  ['#court', [157, 164, -1.34, 0.04]],
  ['#drive49', [-22, drive49Y - 3.8, 0.213, 0.095]],
  ['#court49', [39.34, 151.1, 3.10, 0.185]],
  ['#passage49', [42.25, 175.5, -0.173, 0.089]],
  ['#yard49', [27.4, drive49Y - 3.6, 2.035, -0.135]],
  ['#bins49', [27.48, drive49Y - 1.7, 1.22, -0.155]],
  ['#trail', [20.4, 126.2, 0.84, 0.03]],
  ['#264', [179.2, 78.5, -1.13, 0.287]],
  ['#boulevard51', [-35, center51, 0, 0.39]],
  ['#stores51', [-19, 64.5, 0.52, 0.163]],
  ['#3', [43, 372, 1.11, 0.32]],
  ['#5', [55, 321, 1.02, 0.22]],
  ['#47d', [112, 287, 2.46, 0.125]],
  ['#logan', [107.35, 290.07, 2.31, -0.22]],
  ['#end47', [-34, 259, 0.465, 0.265]],
  ['#45', [-31, 277, 0.81, 0.34]],
  ['#yard45', [38, 329, 2.45, 0.31]],
  ['#47', [7.7, 234, 0.86, 0.32]],
  ['#shops47', [40, 249, 2.26, 0.17]],
  ['#yard47', [84, 302, -2.13, 0.351]],
  ['#51', [45.16, 14.19, 2.29, 0.32]],
  ['#garages', [22, 30, 0.38, 0.04]],
  ['#cars', [18.4, 5.32, 0.88, -0.175]],
  ['#yard531', [78.8, 25, -1.57, 0.51]],
  ['#entry531', [68.3, 8.54, -0.46, 0.08]],
  ['#garden51', [11.62, north51 + 0.17, 2.29, -0.107]],
  ['#51-yard', [31, 43.9, 2.95, 0.408]],
  ['#yanabi-south', [-26, 28.8, -0.77, 0.35]],
  ['#yurmaty', [-36.5, 0.7, -2.695, -0.095]],
  ['#shoppers', [-44.56, 5.26, -2.14, -0.225]],
  ['#traffic', [-28.65, -11.15, 2.025, -0.175]],
  ['#crossing53', [-43.67, -9.27, -0.626, -0.086]],
  ['#market-gate', [-42, -12.6, -3.085, 0.09]],
  ['#yanabi-north', [-32, 5.6, 0.73, 0.23]],
  ['#53', [-35, -5.7, 0, 0.395]],
  ['#shop', [-14.65, -26.6, 0.337, 0.234]],
  ['#railway-corner', [73, -38, 1.879, 0.447]],
  ['#shops-corner', [74, -26.5, 2.55, 0.12]],
  ['#railway', [-26, -36.5, 0.35, 0.387]],
  ['#53-1', [79, -33, PI / 2, 0.39]],
  ...stops.slice(1).map((stop) => [stop.hash, [...stop.at(2.36, -7.8), 1.52 - stop.angle, 0.045]]),
  ['#dok-view', [-41, 148, 0.84, 0.042]],
  ['#driver', [-25.88, 32.12, 3.03, 0.155]],
  ['#cool-man', [-26.25, 42.07, -1.36, -0.27]],
  ['#passengers', [-26.05, 32.84, 1.52, -0.32]],
  ['#gopnik', [-25.16, 32.39, 0.115, -0.55]],
  ['#gopnik53', [14.95, 5.86, -1.703, -0.34]],
  ['#bus', [-24.86, 27.8, 1.77, -0.018]],
  ['#animals', [16.53, 7.87, -0.25, -0.39]],
  ['#cat', [38.24, 14.68, 0.54, -0.54]],
  ['#annex', [76.25, 8.52, 2.29, 0.06]],
  ['#drive', [14.18, 10.89, -0.094, 0.072]],
  ['#playground', [38.68, 26.1, -1.803, 0.185]],
  ['#yard', [11.2, 32.57, -1.07, 0.356]],
  ['#stairs', [25.5, 8.67, 3.38, 0.48]],
  ['#corner', [17.9, 6.9, -3.04, 0.646]],
  ['#window', [11.5, 2.1, 0.995, -0.124]],
  ['#51-1', [33, 35.9, 0.81, 0.103]],
  ['#53-2', [131.4, -39, 1.87, 0.38]],
  ['#railway-annexes', [164.5, -50, PI / 2, -0.235]],
])
function openView(hash = location.hash) {
  const viewPoint = viewpoints.get(hash)
  if (!viewPoint) return
  rider.leave()
  if (hash === '#dok-view')
    bus.arrive(
      23,
      stops.findIndex((s) => s.hash === '#dok'),
    )
  if (hash === '#driver') bus.arrive(0.12)
  const station = stops.findIndex((s) => s.hash === hash)
  if (station >= 0) bus.arrive(4.6, station)
  if (['#passengers', '#cool-man'].includes(hash)) bus.arrive()
  windowView = hash === '#window'
  viewZoom = hash === '#north68' || hash === '#driver' ? 1 : 0
  // Панорама снята выше глаз. При ходьбе камера плавно опускается.
  panoramaLift =
    {
      '#railway-annexes': 10.5,
      '#clinic-corner': 0.87,
      '#drive49': 0.75,
      '#yard49': 1.3,
      '#passage49': 0.91,
      '#47d': 1.08,
      '#3': 1.3,
      '#5': 1.14,
      '#end47': 1.15,
      '#45': 1.17,
      '#yard45': 1.05,
      '#47': 1.14,
      '#yard47': 1.32,
      '#49-1': 0.99,
      '#court49': 1.62,
      '#49-3': 0.86,
      '#yard201': 1.16,
      '#20-2': 1.25,
      '#entry202': 0.46,
      '#parking68': 1.2,
      '#north68': 0.98,
      '#peace': 2.7,
      '#ferina': 1.5,
      '#corner': 1.5,
      '#drive': 0.83,
      '#yanabi-south': 0.83,
      '#yurmaty': 1.08,
      '#garden51': 0.51,
    }[hash] ?? 0
  resize()
  ;[x, y, yaw, pitch] = viewPoint
  rideControls()
  dirty = true
  if (atlas.open) atlas.close()
  clear()
  started = playing = true
  document.body.classList.add('playing')
  $('#tip').style.opacity = 0
  if (windowView)
    toast(touch ? 'Сдвиньте джойстик, чтобы выйти во двор' : 'Вид из окна · WASD для выхода во двор')
}
const regions = createRegions(scene, () => {
  dirty = true
})
const keys = new Set(),
  visited = new Set()
function updateFov() {
  const normal = camera.aspect < 1 ? 79 : 64
  // Сохраняем горизонтальный охват панорамы при изменении размера окна.
  const vertical = (halfWidth) => T.MathUtils.radToDeg(2 * Math.atan(halfWidth / camera.aspect))
  camera.fov = windowView
    ? T.MathUtils.clamp(vertical(0.396), 29, 87)
    : T.MathUtils.lerp(normal, T.MathUtils.clamp(vertical(0.478), 19, normal), viewZoom)
  camera.updateProjectionMatrix()
}
function resize() {
  camera.aspect = innerWidth / innerHeight
  updateFov()
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, touch ? 1.35 : 1.55, Math.sqrt(2350000 / (innerWidth * innerHeight))),
  )
  renderer.setSize(innerWidth, innerHeight, false)
  dirty = true
}
async function init() {
  renderer = new T.WebGLRenderer({ canvas: view, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  await prepareParking()
  houses()
  street()
  trees()
  landscaping()
  updateWater = puddles()
  updateGopniks = await createGopniks(scene, regions)
  animals = await createAnimals(scene, regions)
  finish()
  bus = await createBus(scene, regions)
  rider = passenger(bus)
  weather = createWeather(scene, bus, () => {
    if (sound && playing) playThunder()
  })
  setTime = lighting()
  const initialTime = new URLSearchParams(location.search).get('time')
  const index = times.findIndex(([id]) => id === initialTime)
  timeIndex = Math.max(0, index)
  const mode = new URLSearchParams(location.search).get('weather')
  changeWeather(
    Math.max(
      0,
      skies.findIndex(([id]) => mode === id),
    ),
  )
  resize()
  addEventListener('resize', resize)
  if (!document.fullscreenEnabled) $('#full').remove()
  addEventListener('hashchange', () => openView())
  openView()
  await regions.update(x, y, true)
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
  muteScene()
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
const mapScale = 2.21,
  mapLeft = 205,
  mapTop = 119
function drawMap() {
  const p = plan.getContext('2d')
  p.setTransform(1, 0, 0, 1, 0, 0)
  p.fillStyle = '#cedbb8'
  p.fillRect(0, 0, plan.width, plan.height)
  p.setTransform(mapScale, 0, 0, mapScale, mapLeft, mapTop)
  for (const [u, v, i, j, w, s] of roads) {
    p.strokeStyle = s ? '#f4ecdb' : '#fffdf5'
    p.lineWidth = w
    p.beginPath()
    p.moveTo(u, v)
    p.lineTo(i, j)
    p.stroke()
  }
  p.fillStyle = '#87a874'
  for (const [a, b, r] of grove) {
    p.beginPath()
    p.arc(a, b, r, 0, 2 * PI)
    p.fill()
  }
  p.textAlign = 'center'
  p.textBaseline = 'middle'
  for (const [u, v, w, d, id, annexView] of footprints) {
    p.fillStyle = annexView ? '#c6bcaa' : id === '53' ? '#d18b50' : '#a9a899'
    p.fillRect(u, v, w, d)
    if (id === '20/2') {
      p.fillStyle = '#fffdf5'
      for (const x of [156, 173]) p.fillRect(x - 2, v, 4, d)
    }
    if (id === '49/3') {
      p.fillStyle = '#f4ecdb'
      p.fillRect(u, v + d - 1, 4, 2.125)
    }
    if (id === '53/1') {
      p.fillStyle = '#fffdf5'
      for (const s of [-1, 1]) p.fillRect(linkX + s * passageOffset - 1.63, v, 3.26, d)
    }
  }
  p.fillStyle = '#935b38'
  p.beginPath()
  p.arc(163.23, 5, 1.03, 0, 2 * PI)
  p.fill()
  for (const u of doors201) {
    p.beginPath()
    p.arc(u, 1, 1.03, 0, 2 * PI)
    p.fill()
  }
  for (const v of entries20) {
    p.beginPath()
    p.arc(263, v, 1.03, 0, 2 * PI)
    p.fill()
  }
  for (const [, x, y, n, a] of residences) {
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5 - n / 2) * 17.625
      p.beginPath()
      p.arc(x + u * Math.cos(a) - 7 * Math.sin(a), y + u * Math.sin(a) + 7 * Math.cos(a), 1.03, 0, 2 * PI)
      p.fill()
    }
  }
  for (const [u, v, w, d, id] of footprints) {
    if (!id) continue
    if (id === 'Юрматы') {
      p.save()
      p.translate(u + w / 2 + 0.58, v + d / 2)
      p.rotate(-PI / 2)
      p.font = 'bold 6.5px Arial'
      p.fillStyle = '#175940'
      p.fillRect(-18, -3.48, 36, 6.96)
      p.fillStyle = '#ffffff'
      p.fillText(id, 0, 0)
      p.restore()
      continue
    }
    p.fillStyle = '#24342c'
    p.font = 'bold 7px Arial'
    const textWidth = Math.min(p.measureText(id).width, id === 'Лицей № 68' ? 43 : Math.max(w - 1, 16))
    const cx = u + w / 2,
      cy = v + d / 2
    p.fillStyle = '#faf8eb'
    p.beginPath()
    p.roundRect(cx - textWidth / 2 - 1.6, cy - 4.4, textWidth + 3.2, 8.8, 1.8)
    p.fill()
    p.fillStyle = '#24342c'
    p.fillText(id, cx, cy + 0.24, textWidth)
    if (id === '51/1') {
      p.font = '4px Arial'
      p.fillText('Военкомат', 55, 44.5)
    }
  }
  p.strokeStyle = '#315e45'
  p.lineWidth = 0.68
  p.beginPath()
  for (const [x, y, u, v] of [...fenceRuns, ...gardenFences, ...schoolFence]) {
    p.moveTo(x, y)
    p.lineTo(u, v)
  }
  p.stroke()
  p.fillStyle = '#566056'
  p.font = '5px Arial'
  p.fillText('Железнодорожный пер.', 40, railwayCenterY)
  p.save()
  p.translate(300, 106)
  p.rotate(-PI / 2)
  p.fillText('Улица Ферина', 0, 0)
  p.restore()
  p.save()
  p.translate(-33, 38)
  p.rotate(-PI / 2)
  p.fillText('Бульвар Тухвата Янаби', 0, 0)
  p.restore()
  track(p)
  p.fillStyle = '#c2a277'
  p.fillRect(...obstacleStrip)
  p.fillStyle = '#585a5c'
  p.fillRect(151, 138, 21, 30)
  p.fillStyle = '#a45646'
  p.fillRect(89.2, 144, 6.8, 22)
  points.forEach(([, u, v], i) => {
    p.fillStyle = visited.has(i) ? '#246553' : '#ffda60'
    p.strokeStyle = '#fff'
    p.lineWidth = 0.6
    p.beginPath()
    p.arc(u, v, 5.12, 0, PI * 2)
    p.fill()
    p.stroke()
    p.fillStyle = visited.has(i) ? '#fff' : '#102724'
    p.font = 'bold 6px Arial'
    p.fillText(i + 1, u, v + 0.23)
  })
  p.strokeStyle = '#b84831'
  p.lineWidth = 1.1
  p.beginPath()
  for (let s = 0; s < ring.length; s += 3) p.lineTo(...ring.point(s))
  p.closePath()
  p.stroke()
  for (const stop of stops) {
    p.fillStyle = '#174e46'
    p.beginPath()
    p.arc(stop.x, stop.y, 4.7, 0, 2 * PI)
    p.fill()
    p.fillStyle = 'white'
    p.font = 'bold 3.6px Arial'
    p.fillText(stop.hash === '#dok' ? 'ДОК' : '110', stop.x, stop.y)
  }
  p.fillStyle = '#b84831'
  p.strokeStyle = 'white'
  p.lineWidth = 0.6
  p.beginPath()
  p.arc(bus.position.x, bus.position.z, 2.4, 0, PI * 2)
  p.fill()
  p.stroke()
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
  rider.leave()
  panoramaLift = 0
  viewZoom = 0
  windowView = false
  resize()
  ;[, x, y, yaw, pitch] = points[i]
  if (i === 1) bus.arrive(14)
  rideControls()
  dirty = true
  atlas.close()
  play()
  visit()
}
plan.onclick = (e) => {
  const r = plan.getBoundingClientRect()
  const u = (((e.clientX - r.left) * plan.width) / r.width - mapLeft) / mapScale,
    v = (((e.clientY - r.top) * plan.height) / r.height - mapTop) / mapScale
  const i = points.findIndex(([, a, b]) => Math.hypot(a - u, b - v) < 5.6)
  const stop = stops.find((s) => Math.hypot(s.x - u, s.y - v) < 5.5)
  if (stop) openView(stop.hash)
  else if (i >= 0) jump(i)
  else {
    const lot = footprints.find(([x, y, w, d]) => u >= x && u <= x + w && v >= y && v <= y + d)
    if (lot?.[5]) openView(lot[5])
    else if (u >= 81 && u <= 181 && v >= 107 && v <= 223)
      openView(v < 138 ? '#field' : u > 150 && v < 169 ? '#court' : '#school')
    else if (lot?.[4]) openView('#' + lot[4].replace('/', '-'))
  }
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
    ['ЛиАЗ № 110 у остановки', '#bus'],
    ['Гопники на остановке', '#gopnik'],
    ['Гопники у дома 53', '#gopnik53'],
    ...stops.slice(1).map((s) => ['Остановка ' + s.name, s.hash]),
    ['Панорама ДОК', '#dok-view'],
    ['Пассажиры ЛиАЗа', '#passengers'],
    ['Cool Man у задней двери', '#cool-man'],
    ['Водитель ЛиАЗа', '#driver'],
    ['Лицей № 68', '#school'],
    ['Парковка у школьного забора', '#parking68'],
    ['Лицей со стороны садиков', '#north68'],
    ['Торец лицея со стороны Ферина', '#east68'],
    ['Беговые дорожки лицея', '#field'],
    ['Баскетбольная площадка', '#court'],
    ['Тропинки у дома 49', '#trail'],
    ['Проезд между домами 51 и 49', '#drive49'],
    ['Проход между 49/3 и 49/2', '#passage49'],
    ['Двор дома 49', '#yard49'],
    ['Кошки и голуби у дома 49', '#bins49'],
    ['Янаби 45', '#45'],
    ['Двор 45', '#yard45'],
    ['Фронтовых Бригад 3', '#3'],
    ['Фронтовых Бригад 5', '#5'],
    ['ТП 47Д', '#47d'],
    ['Логан у 4-го подъезда', '#logan'],
    ['Торец 47 и Монетка', '#end47'],
    ['Янаби 47', '#47'],
    ['Магазины 47', '#shops47'],
    ['Двор 47', '#yard47'],
    ['Двор 49/2 и 49/1', '#49-1'],
    ['Подъезды 49/2', '#49-2'],
    ['Площадка перед домом 49', '#court49'],
    ['Балконы дома 49', '#49'],
    ['Двор дома 24', '#24'],
    ['Магазины дома 53/2', '#53-2'],
    ['Пристройки 53/2 и 20/1', '#railway-annexes'],
    ['Угол поликлиники и арка 20/2', '#clinic-corner'],
    ['Фасад с лоджиями 20/2', '#20-2'],
    ['Подъезд дома 20/2', '#entry202'],
    ['20/1 с Железнодорожного переулка', '#railway201'],
    ['Лоджии дома 20/1', '#20-1'],
    ['Двор дома 20/1', '#yard201'],
    ['Кот и голуби у 20/1', '#bins201'],
    ['Дом 20 со двора', '#20'],
    ['Дом 20 с улицы Ферина', '#ferina'],
    ['Панно Нет войне!', '#peace'],
    ['Дом 22', '#22'],
    ['Детский сад № 264', '#264'],
    ['Дом 53 с бульвара Янаби', '#yanabi-south'],
    ['Киоск и рекламный щит', '#yanabi-north'],
    ['Машины на бульваре', '#traffic'],
    ['Рынок Юрматы', '#yurmaty'],
    ['У витрин Юрматы', '#shoppers'],
    ['Покупатели на зебре к дому 53', '#crossing53'],
    ['Вход на рынок у перехода', '#market-gate'],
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
  muteScene()
  atlas.showModal()
}
document.querySelectorAll('.atlas,#closeMap').forEach((b) => (b.onclick = showMap))
$('#start').onclick = play
$('#pauseBtn').onclick = pause
$('#sound').onclick = () => {
  sound = !sound
  if (!sound) muteScene()
  toggle(sound)
  $('#sound use').setAttribute('href', sound ? '#volume' : '#muted')
  $('#sound').title = sound ? 'Выключить звук' : 'Включить звуки двора'
}
function changeWeather(index, gradual = false) {
  weather.set(index)
  const [id, label] = skies[index]
  $('#weather use').setAttribute('href', '#' + id)
  $('#weather span').textContent = label
  $('#weather').setAttribute('aria-label', label + '. Сменить погоду')
  changeTime(timeIndex, gradual)
}
$('#weather').onclick = () => {
  weatherTimer.reset()
  changeWeather((rain.value + 1) % skies.length)
  if (playing)
    toast(
      skies[rain.value][1] +
        (rain.value && !sound ? (touch ? ' · Звук через динамик' : ' · V включит звук') : ''),
    )
}
function changeTime(index, gradual = false) {
  timeIndex = index
  const [id, label, icon] = times[index]
  updateLight = setTime(id, gradual)
  dirty = true
  $('#time use').setAttribute('href', icon)
  $('#time span').textContent = label
  $('#time').setAttribute('aria-label', label + '. Сменить время суток')
}
$('#time').onclick = () => changeTime((timeIndex + 1) % times.length)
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
  if (e.code === 'KeyR') $('#weather').click()
  if (playing && e.code === 'KeyE') interact()
  if (playing && e.code === 'KeyC' && rider.aboard) $('#seat').click()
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
  if (!rider.aboard && e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.45) {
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
  x = T.MathUtils.clamp(x, -48.6, 314)
  y = T.MathUtils.clamp(y, railwayCenterY - 18, 438)
}
const marker = new T.Vector3()
function doorHint() {
  const ride = $('#ride'),
    hint = $('#doorHint')
  const door = rider.nearestDoor(x, y)
  const [u, v] = (bus.atStop ? bus.station : bus.nextStop).local(x, y)
  const atPlatform = u >= 1.2 && u <= 9.25 && Math.abs(v) <= 10
  const approaching = !bus.atStop && bus.distanceToStop < 24
  if (rider.aboard || !atPlatform || (!door && (!approaching || !$('#dialogue').hidden))) {
    hint.hidden = true
    ride.classList.remove('by-door')
    return
  }
  const open = door && bus.doors === 1
  const prompt = open && door.reachable
  hint.hidden = !!prompt
  ride.classList.toggle('by-door', !!prompt)
  const node = prompt ? ride : hint
  const label = !open
    ? 'Дождитесь открытия дверей ЛиАЗа'
    : 'Подойдите к двери · ' + Math.round(door.distance) + ' м'
  if (!prompt && hint.textContent !== label) hint.textContent = label
  if (open) {
    camera.updateMatrixWorld()
    marker.set(door.x, 2.24, door.y).project(camera)
  }
  const visible = open && marker.z > 0 && marker.z < 1 && Math.abs(marker.x) < 1.04
  hint.classList.toggle('pointing', visible)
  node.style.setProperty('--door-x', (visible ? (marker.x + 1) * 50 : 50) + 'vw')
  node.style.setProperty('--door-y', (visible ? (1 - marker.y) * 50 : 72) + 'vh')
}
function rideControls() {
  const label = rider.action(x, y)
  if ($('#board span').textContent === label) return
  $('#ride').hidden = !label
  $('#seat').hidden = !rider.aboard
  $('#board span').textContent = label
  document.body.classList.toggle('aboard', rider.aboard)
}
function sit() {
  const p = rider.position
  x = p.x
  y = p.z
  yaw = -PI / 2 - bus.angle + rider.viewAngle
  pitch = -0.07
  clear()
}
function disembark() {
  ;[x, y] = bus.station.at(2.6, bus.doorOffsets[0])
  yaw = PI - bus.angle
  pitch = 0.01
  clear()
  toast(bus.station.name)
}
function interact() {
  if (!playing || atlas.open || !rider.action(x, y)) return
  const wasAboard = rider.aboard
  rider.interact(x, y)
  if (!wasAboard) {
    sit()
    toast(touch ? 'Проведите пальцем для обзора' : 'ЛиАЗ № 110 · мышь для обзора')
  } else if (!rider.aboard) disembark()
  else toast(rider.requested ? 'Выход · ' + bus.exitStop.name : 'Остаёмся в салоне')
  rideControls()
}
$('#board').onclick = interact
$('#seat').onclick = () => {
  if (!playing || atlas.open || !rider.aboard) return
  rider.changeSeat()
  sit()
}
function update(dt) {
  const key = (k) => Number(keys.has(k))
  yaw += dt * 1.72 * (key('ArrowRight') - key('ArrowLeft'))
  if (rider.aboard) return false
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
  const zoomingOut = viewZoom > 0 && (viewZoom < 1 || forward || side)
  if (zoomingOut) {
    viewZoom = Math.max(0, viewZoom - dt * 1.65)
    updateFov()
  }
  if (forward || side || zoomingOut)
    panoramaLift = Math.max(0, panoramaLift - dt * Math.max(1.65, panoramaLift * 1.35))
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
  visit()
  return step
}
function showDialogue(line) {
  const subtitle = $('#dialogue')
  subtitle.hidden = !line
  if (sound && !document.hidden) speak(line, windowView || rider.aboard ? Infinity : x, y, yaw)
  if (!line) return
  const { person, text } = line
  if (subtitle.textContent !== text) subtitle.textContent = text
  camera.updateMatrixWorld()
  person.neck.getWorldPosition(marker)
  marker.y += 0.29
  marker.project(camera)
  const visible =
    marker.z > 0 && marker.z < 1 && Math.abs(marker.x) < 0.95 && marker.y > -0.75 && marker.y < 0.58
  subtitle.classList.toggle('pointing', visible)
  subtitle.style.left = (visible ? clampPercent((marker.x + 1) * 50) : 50) + 'vw'
  subtitle.style.top = (visible ? (1 - marker.y) * 50 : 77) + 'vh'
}
function clampPercent(percent) {
  const margin = Math.min(50, 13300 / innerWidth)
  return T.MathUtils.clamp(percent, margin, 100 - margin)
}

let last = 0,
  lx = Infinity,
  ly = Infinity
function frame(now) {
  const dt = Math.min(0.045, (now - last) / 1000)
  last = now
  elapsed += dt
  if (!started || (playing && !atlas.open)) windTime.value += dt
  let dialogue
  if (playing && !atlas.open) {
    const nextWeather = weatherTimer.tick(dt, rain.value)
    if (nextWeather !== rain.value) changeWeather(nextWeather, true)
    const step = update(dt)
    const stopped = bus.atStop
    const wasAboard = rider.aboard,
      angle = bus.angle
    rider.update(dt, x, y)
    if (rider.aboard) {
      if (!stopped && bus.atStop) toast(bus.station.name)
      if (stopped && !bus.atStop) toast('Следующая остановка · ' + bus.nextStop.name)
      const p = rider.position
      x = p.x
      y = p.z
      yaw += angle - bus.angle
    } else if (wasAboard) disembark()
    rideControls()
    regions.update(x, y)
    dialogue = updateGopniks(dt, windowView || rider.aboard ? Infinity : x, y, sound)
    animals.update(dt, windowView || rider.aboard ? Infinity : x, y, bus.nearCar)
    if (sound)
      audioTick(
        step,
        animals.active ? animals : null,
        windowView ? Infinity : x,
        y,
        yaw,
        bus,
        rider.aboard,
        rain.value,
        windowView || rider.aboard,
      )
  }
  if ((atlas.open || (!playing && started)) && !dirty) {
    requestAnimationFrame(frame)
    return
  }
  const intro = !started
  weather.update(intro || (playing && !atlas.open) ? dt : 0, rider.aboard)
  const cx = intro ? -27.6 : x,
    cy = intro ? 29.5 : y
  const a = intro ? (camera.aspect < 1 ? -0.7 : -0.83) + 0.022 * Math.sin(elapsed * 0.21) : yaw
  const h = intro ? (camera.aspect < 1 ? 0.18 : 0.32) : pitch
  let stepHeight = Math.max(
    elevation201(x, y),
    railwayElevation(x, y),
    infillElevation(x, y),
    elevation20(x, y),
    entry51Elevation(x, y),
    storeElevation51(x, y),
    schoolElevation(x, y),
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
  if (rider.aboard) camera.position.y = rider.position.y + (0.009 * Math.sin(elapsed * 7) * bus.speed) / 11.5
  camera.rotation.set(h, -a - PI / 2, 0, 'YXZ')
  if (playing && !atlas.open) {
    showDialogue(dialogue)
    doorHint()
  }
  const moveSun = dirty || Math.hypot(cx - lx, cy - ly) > 9
  updateLight(cx, cy, moveSun)
  if (moveSun) {
    lx = cx
    ly = cy
    renderer.shadowMap.needsUpdate = true
    dirty = false
  }
  updateDetail(cx, cy)
  updateWater(cx, cy)
  renderer.render(scene, camera)
  requestAnimationFrame(frame)
}
init().catch((e) => {
  console.error(e)
  $('#loading').textContent = 'Не удалось запустить 3D. Включите WebGL 2 и обновите страницу.'
})
