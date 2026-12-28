import { canvas } from './world.js'

// Вертикальное панно на торце со стороны Железнодорожного переулка.
export function peacePoster() {
  return canvas(768, 3072, (p, w, h) => {
    p.scale(1.5, 1.5)
    const sky = p.createLinearGradient(0, 0, 500, 2048)
    sky.addColorStop(0, '#83adc0')
    sky.addColorStop(0.58, '#6da4b3')
    sky.addColorStop(1, '#93b7bc')
    p.fillStyle = sky
    p.fillRect(0, 0, 512, 2048)
    function shape(fill, pts, line = 0) {
      p.beginPath()
      for (const [x, y] of pts) p.lineTo(x, y)
      p.closePath()
      p.fillStyle = fill
      p.fill()
      if (line) {
        p.lineWidth = line
        p.strokeStyle = '#182a2c'
        p.stroke()
      }
    }
    p.textAlign = 'center'
    p.textBaseline = 'middle'
    p.lineJoin = 'round'
    const words = ['МИР', 'РАЗРЯДКА', 'РАЗОРУЖЕНИЕ', 'СОЛИДАРНОСТЬ', 'ЕДИНСТВО', 'СВОБОДА']
    shape('#8a4831', [
      [230, 0],
      [420, 97],
      [180, 284],
      [421, 500],
      [94, 745],
      [438, 1024],
      [70, 1330],
      [116, 1130],
      [296, 996],
      [24, 740],
      [281, 486],
      [54, 260],
    ])
    for (const [i, [x, y, a, l]] of [
      [267, 148, -0.48, 340],
      [240, 335, 0.31, 414],
      [251, 535, -0.28, 466],
      [253, 737, 0.15, 470],
      [275, 941, -0.43, 420],
      [234, 1131, -0.61, 379],
    ].entries()) {
      p.save()
      p.translate(x, y)
      p.rotate(a)
      const g = p.createLinearGradient(-l / 2, 0, l / 2, 0)
      g.addColorStop(0, '#98442a')
      g.addColorStop(0.58, '#c57347')
      g.addColorStop(1, '#86442c')
      p.fillStyle = g
      p.beginPath()
      p.moveTo(-l / 2, -74)
      p.lineTo(l / 2 - 47, -86)
      p.lineTo(l / 2, 67)
      p.lineTo(-l / 2 + 24, 83)
      p.closePath()
      p.fill()
      p.fillStyle = '#ffedcd'
      p.font = '900 ' + (i === 0 ? 94 : 60) + 'px Arial'
      p.fillText(words[i], 0, 1, l - 26)
      p.restore()
    }
    for (const [x, y] of [
      [420, 1240],
      [350, 1290],
      [62, 917],
      [73, 142],
    ]) {
      shape('#dae4d4', [
        [x - 46, y - 17],
        [x - 8, y],
        [x + 19, y - 40],
        [x + 14, y - 7],
        [x + 43, y - 4],
        [x + 7, y + 6],
        [x - 9, y + 29],
      ])
    }
    shape(
      '#bd6547',
      [
        [197, 1490],
        [421, 1420],
        [413, 1800],
        [118, 1800],
      ],
      16,
    )
    shape(
      '#758456',
      [
        [192, 1517],
        [292, 1507],
        [202, 1800],
        [118, 1800],
      ],
      13,
    )
    shape(
      '#984d3a',
      [
        [299, 1518],
        [420, 1474],
        [412, 1800],
        [358, 1800],
      ],
      13,
    )
    shape(
      '#91aaa2',
      [
        [118, 1300],
        [244, 1310],
        [407, 1393],
        [410, 1531],
        [194, 1559],
        [85, 1454],
      ],
      16,
    )
    for (let i = 3; i >= 0; i--) {
      const x = 117 + i * 69,
        y = 1280 + i * 32
      shape(
        ['#547984', '#c79451', '#c88a65', '#9ca492'][i],
        [
          [x, y],
          [x + 55, y + 7],
          [x + 69, y + 101],
          [x - 7, y + 105],
        ],
        14,
      )
    }
    shape(
      '#888667',
      [
        [87, 1373],
        [219, 1376],
        [245, 1316],
        [275, 1340],
        [248, 1426],
        [202, 1442],
        [235, 1503],
        [175, 1541],
        [92, 1469],
      ],
      14,
    )
    shape(
      '#53878b',
      [
        [230, 1498],
        [272, 1453],
        [409, 1449],
        [407, 1511],
        [224, 1540],
      ],
      13,
    )
    p.fillStyle = '#102236'
    p.font = '1000 155px Arial'
    p.fillText('НЕТ', 251, 1886)
    p.font = '1000 95px Arial'
    p.fillText('ВО', 118, 1995, 151)
    p.strokeStyle = '#d5dad0'
    p.lineWidth = 9
    p.strokeRect(4, 4, 504, 2040)

    // Следы дождя и выцветание постоянны и не влияют на случайные посадки во дворе.
    let seed = 20
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    for (let i = 0; i < 1200; i++) {
      p.fillStyle = i % 2 ? 'rgba(234,216,178,.048)' : 'rgba(59,49,39,.047)'
      p.beginPath()
      p.ellipse(random() * 512, random() * 2048, random() * 24, random() * 44, random(), 0, Math.PI * 2)
      p.fill()
    }
    for (const y of [0, 204, 408, 612, 816, 1020, 1224, 1428, 1632, 1836, 1944]) {
      p.fillStyle = '#372f29'
      p.fillRect(0, y, 512, 5)
      for (let j = 0; j < 68; j++) {
        p.fillStyle = 'rgba(68,45,24,.13)'
        p.fillRect(random() * 512, y, random() * 5, random() ** 3 * 95)
      }
    }
    p.fillStyle = 'rgba(30,26,23,.68)'
    p.fillRect(254, 0, 4, 1944)
    const paint = p.getImageData(0, 0, w, h)
    for (let i = 0; i < paint.data.length; i += 4) {
      const weather = 24 + random() * 34 + (random() < 0.018 ? 60 : 0)
      for (let j = 0; j < 3; j++) paint.data[i + j] = paint.data[i + j] * 0.72 + weather
    }
    p.putImageData(paint, 0, 0)
    // Прозрачные участки открывают металлическую обрешётку под листами.
    p.globalCompositeOperation = 'destination-out'
    shape('black', [
      [0, 0],
      [259, 0],
      [253, 97],
      [208, 109],
      [140, 167],
      [64, 202],
      [0, 157],
    ])
    shape('black', [
      [0, 1428],
      [250, 1428],
      [211, 1470],
      [158, 1517],
      [95, 1532],
      [54, 1490],
      [0, 1536],
    ])
    shape('black', [
      [210, 1944],
      [512, 1944],
      [512, 2048],
      [196, 2048],
      [219, 2011],
      [202, 1984],
    ])
  })
}
