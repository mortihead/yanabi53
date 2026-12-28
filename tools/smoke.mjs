import { chromium } from 'playwright'
import assert from 'node:assert/strict'

// На сервере проверяем доставку ресурсов и запуск WebGL после публикации.
// Полный сценарий с клавиатурой и сенсорным управлением уже прошёл до загрузки.
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } })
  page.setDefaultTimeout(90000)
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  const response = await page.goto(new URL('?time=night#annex', process.argv[2]).href)
  assert.ok(response.ok(), 'Не удалось открыть опубликованную игру')
  await page.waitForSelector('#loading', { state: 'detached' })
  await page.waitForSelector('.playing #hud')
  assert.equal(await page.textContent('#time span'), 'Ночь')
  const active = await page.locator('#view').evaluate((canvas) => {
    const gl = canvas.getContext('webgl2')
    return gl && !gl.isContextLost() && gl.drawingBufferWidth > 0
  })
  assert.ok(active, 'Не удалось запустить WebGL')
  assert.deepEqual(errors, [])
  console.log('Опубликованная игра запустилась в Chrome в ночном режиме у 53/1.')
} finally {
  await browser.close()
}
