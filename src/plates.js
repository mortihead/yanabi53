import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { canvas } from './world.js'

// Высота, продольная координата лицевой стороны, смещение от оси кузова и наклон.
// У ЛиАЗа передняя часть обращена к -Z, у импортированных моделей к +Z.
const mounts = {
  vaz2110: [
    [0.346, 2.135],
    [0.477, -2.135, 0, -0.15],
  ],
  granta: [
    [0.51, 2.14],
    [0.81, -2.04],
  ],
  vaz2107: [
    [0.375, 2.084],
    [0.646, -2.034],
  ],
  volga: [
    [0.497, 2.377],
    [0.65, -2.295, 0, 0.13],
  ],
  etalon: [
    [0.64, 3.782, 0.036],
    [0.61, -3.767, 0.03],
  ],
  gazelle: [
    [0.591, 2.901],
    [0.775, -2.891],
  ],
  logan: [
    [0.475, 2.145],
    [0.79, -2.088],
  ],
  lanos: [
    [0.479, 2.121],
    [0.781, -2.034],
  ],
  defender: [
    [0.58, 1.968],
    [0.967, -1.903, 0.53],
  ],
  niva: [
    [0.481, 1.878],
    [0.861, -1.814],
  ],
  liaz: [
    [0.423, -5.398],
    [0.86, 5.265],
  ],
}

const letters = 'АВЕКМНОРСТУХ'
const region = '102'
function registration(id) {
  // Взаимно простые с 999 и 12³ шаги перемешивают обе серии без случайных повторов.
  const digits = String(((id * 377 + 109) % 999) + 1).padStart(3, '0')
  const series = (id * 541) % 1728
  return (
    letters[Math.floor(series / 144)] + digits + letters[series % 12] + letters[Math.floor(series / 12) % 12]
  )
}

// В атласе храним полоски на всю высоту знака, включая кант. Размеры в миллиметрах.
const glyphs = letters + '0123456789'
const pitch = 76
const right = 32 + glyphs.length * pitch
const width = right + 154
const height = 138
const ink = '#11141a'
const map = canvas(width, height, (p) => {
  p.fillStyle = '#242529'
  p.fillRect(0, 0, width, height)
  for (const [inset, color] of [
    [7, '#ededeb'],
    [10, ink],
    [14, '#fafaf7'],
  ]) {
    p.fillStyle = color
    p.beginPath()
    p.roundRect(inset, inset, width - inset * 2, height - inset * 2 - 4, 17 - inset)
    p.fill()
  }
  function text(value, x, y, w, h) {
    p.save()
    p.fillStyle = ink
    p.font = 'bold 110px Arial, sans-serif'
    const metrics = p.measureText(value)
    p.translate(x, y)
    p.scale(w / metrics.width, h / metrics.actualBoundingBoxAscent)
    p.fillText(value, -metrics.width / 2, 0)
    p.restore()
  }
  for (const [i, glyph] of [...glyphs].entries())
    text(glyph, 32 + i * pitch + pitch / 2, 107, 49, i < letters.length ? 62 : 83)
  p.fillStyle = ink
  p.fillRect(right + 4, 12, 4, 110)
  text(region, right + 70, 82, 110, 60)
  text('RUS', right + 44, 111, 54, 19)
  p.fillRect(right + 78, 89, 46, 25)
  for (const [i, stripe] of ['#fff', '#164fae', '#e02934'].entries()) {
    p.fillStyle = stripe
    p.fillRect(right + 80, 91 + 7 * i, 42, 7)
  }
  for (const x of [22, width - 22]) {
    p.fillStyle = '#555860'
    p.beginPath()
    p.arc(x, 66, 4, 0, Math.PI * 2)
    p.fill()
    p.fillStyle = '#babdc2'
    p.fillRect(x - 3, 64, 6, 2)
  }
})
const material = new T.MeshLambertMaterial({ map, color: 0xe7e7e7, emissiveMap: map, emissive: 0x686868 })

function backing(w, depth) {
  const box = new T.BoxGeometry(w, height / 1000, depth).translate(0, 0, -depth / 2 - 0.001)
  // Боковины держателя берут цвет из тёмного угла атласа.
  box.attributes.uv.array.fill(0)
  return box
}

// Геометрия всех знаков одинакова, у каждого экземпляра меняются только координаты символов.
function template() {
  const parts = []
  let x = -270
  function strip(start, length) {
    const plane = new T.PlaneGeometry(length / 1000, height / 1000)
    const uv = plane.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, (start + uv.getX(i) * length) / width)
    parts.push(plane.translate((x + length / 2) / 1000, 0, 0))
    x += length
  }
  strip(0, 26)
  for (let i = 0; i < 6; i++) strip(40, 60)
  strip(right, 154)
  return mergeGeometries([...parts, backing(0.54, 0.034)])
}

const blank = template()

export function licensePlates(type, id) {
  const code = registration(id)
  const plate = blank.clone()
  const uv = plate.attributes.uv
  // Первый прямоугольник занят левым краем, далее по четыре вершины на каждый символ.
  for (let i = 0; i < code.length; i++) {
    const shift = (glyphs.indexOf(code[i]) * pitch) / width
    for (let j = 4 * (i + 1); j < 4 * (i + 2); j++) uv.setX(j, uv.getX(j) + shift)
  }
  const pair = mounts[type].map(([y, z, x = 0, tilt = 0]) =>
    plate
      .clone()
      .rotateX(tilt)
      .rotateY(z < 0 ? Math.PI : 0)
      .translate(x, y, z),
  )
  // В задней двери ГАЗели под номер вырезан сквозной проём.
  if (type === 'gazelle') pair.push(backing(0.68, 0.021).rotateY(Math.PI).translate(0, 0.77, -2.88))
  const mesh = new T.Mesh(mergeGeometries(pair), material)
  mesh.name = 'Госномер'
  mesh.userData.number = code + ' ' + region
  mesh.receiveShadow = true
  return mesh
}
