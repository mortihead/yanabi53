import { PI, canvas, plaque, cyl, frame, shadow } from './world.js'

function poster(sale) {
  return canvas(1024, 512, (p, w, h) => {
    function rect(x, y, width, height, color) {
      p.fillStyle = color
      p.fillRect(x, y, width, height)
    }
    function text(value, x, y, size, maxWidth, color = 'white') {
      p.fillStyle = color
      p.font = '900 ' + size + 'px Arial'
      p.textAlign = 'center'
      p.fillText(value, x, y, maxWidth)
    }
    if (sale) {
      rect(0, 0, w, h, '#14546b')
      rect(0, 0, 290, 346, '#f1f0e9')
      p.strokeStyle = '#293645'
      p.lineWidth = 7
      p.beginPath()
      p.roundRect(56, 102, 175, 75, 22)
      p.roundRect(32, 140, 220, 53, 18)
      p.stroke()
      p.fillStyle = '#ffcb73'
      p.beginPath()
      p.moveTo(121, 24)
      p.lineTo(182, 24)
      p.lineTo(206, 98)
      p.lineTo(96, 98)
      p.fill()
      p.stroke()
      text('ПОСУДА', 144, 254, 51, 246, '#253746')
      text('ЦЕНТР', 144, 308, 49, 225, '#253746')
      for (let j = 0; j < 6; j++) {
        p.save()
        p.translate(485 + j * 60, 376 - j * 39)
        p.rotate(j % 2 ? 0.17 : -0.13)
        const tint = ['#dda43e', '#659777', '#b9cecc', '#fff6bd', '#eeeee7', '#d1dce3'][j]
        p.fillStyle = tint
        p.beginPath()
        p.roundRect(-123, -34, 350, 119, 38)
        p.fill()
        rect(-43, -31, 10, 113, '#ffffff88')
        rect(-19, -31, 4, 113, '#ffffff88')
        p.restore()
      }
      rect(290, 26, 734, 106, '#bd2825')
      text('РАСПРОДАЖА', 657, 111, 91, 701)
      rect(291, 187, 538, 51, '#f4cb42')
      text('БОЛЕЕ 1000 ТОВАРОВ', 555, 227, 41, 510, '#a93321')
      rect(0, 340, w, 101, '#bc272b')
      text('ТЕКСТИЛЬ -50%', 512, 423, 99, 932)
    } else {
      const g = p.createRadialGradient(199, 109, 11, 190, 228, 810)
      g.addColorStop(0, '#ffb326')
      g.addColorStop(0.4, '#a33016')
      g.addColorStop(1, '#340b17')
      rect(0, 0, w, h, g)
      p.fillStyle = '#211d21'
      p.beginPath()
      p.ellipse(194, 149, 67, 91, 0, 0, 2 * PI)
      p.fill()
      p.beginPath()
      p.moveTo(18, 512)
      p.lineTo(76, 266)
      p.lineTo(193, 207)
      p.lineTo(338, 288)
      p.lineTo(290, 512)
      p.fill()
      text('НОВЫЙ СЕЗОН', 666, 72, 48, 530, '#f2af4a')
      rect(369, 92, 608, 152, '#f4bd51')
      rect(378, 101, 590, 134, '#221c23')
      text('Р О Н И Н', 673, 209, 111, 544, '#ffc450')
      text('С 4 ОКТЯБРЯ', 559, 326, 47, 340)
      text('18 00', 559, 436, 93, 307)
      p.fillStyle = '#efece5'
      p.beginPath()
      p.moveTo(759, 301)
      p.lineTo(974, 301)
      p.lineTo(870, 481)
      p.fill()
      text('3', 868, 391, 100, 100, '#491e21')
    }
  })
}

export function billboard() {
  const f = frame(-24.9, 17.9, -0.44)
  const { b, at, line } = f
  cyl(...at(-0.74, 0), 2.21, 0.205, 4.42, 0x73787b, true)
  cyl(...at(-0.74, 0), 0.24, 0.27, 0.48, 0x666762)
  b(0, 0, 6.05, 6.61, 0.26, 3.37, 0x474e51)
  for (const s of [-1, 1]) {
    plaque(...at(0, s * 0.15), 6.05, f.angle + (s < 0 ? PI : 0), 6.44, 3.21, poster(s > 0))
    line(0, 0, 7.65, 0, s * 0.88, 8.04, 0.049, 0x46484a)
    b(0, s * 0.88, 8, 0.35, 0.2, 0.17, 0x42484a)
  }
  shadow(-24.9, 17.9, 6.6, 1.9, -0.44)
}
