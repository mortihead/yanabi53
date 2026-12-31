import { build } from 'esbuild'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

// Управляем временем только в тестовой сборке, чтобы сравнивать одни и те же фазы движения.
const script = await readFile('src/game.js', 'utf8')
const result = await build({
  stdin: {
    resolveDir: process.cwd() + '/src',
    contents:
      script +
      `
    window.sampleView = async (hash) => {
      if (!viewpoints.has(hash)) throw Error('Неизвестный ракурс ' + hash)
      openView(hash)
      await regions.update(x, y, true)
      const gl = renderer.getContext()
      const pixel = new Uint8Array(4)
      renderer.info.autoReset = false
      function draw() {
        renderer.info.reset()
        frame(last + 32)
        // Дожидаемся завершения команд WebGL.
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
      }
      draw()
      const times = []
      for (let i = 0; i < 15; i++) {
        const start = performance.now()
        draw()
        times.push(performance.now() - start)
      }
      const { triangles, calls } = renderer.info.render
      return [hash, triangles, calls, times.sort((a,b) => a-b)[7].toFixed(2)]
    }`,
  },
  bundle: true,
  loader: { '.mp3': 'binary', '.glb': 'binary' },
  write: false,
})
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  await page.setContent(
    (await readFile('src/index.html', 'utf8'))
      .replace('<script src="game.js"></script>', '')
      .replace(
        '<link rel="stylesheet" href="game.css">',
        '<style>' + (await readFile('src/game.css', 'utf8')) + '</style>',
      ),
  )
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0
  })
  await page.addScriptTag({ content: result.outputFiles[0].text })
  await page.waitForSelector('#loading', { state: 'detached' })
  console.log('Ракурс, треугольники, вызовы отрисовки, медиана кадра в мс')
  for (const name of [
    'animals',
    'bins49',
    'gopnik',
    'yurmaty',
    'yard201',
    'dok-view',
    'passengers',
    'traffic',
    'cars',
    'parking68',
    'yard49',
    'bins201',
    'window',
    'crossing53',
  ]) {
    const row = await page.evaluate((hash) => window.sampleView(hash), '#' + name)
    console.log(row.join(', '))
  }
} finally {
  await browser.close()
}
