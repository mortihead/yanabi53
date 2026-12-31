import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 540, height: 320 } })
  page.setDefaultTimeout(90000)
  const base = 'http://localhost/yanabi53/'
  const errors = []
  const packs = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (e) => {
    if (e.type() === 'error' || e.text().includes('Не удалось загрузить')) errors.push(e.text())
  })
  // Имитируем размещение в подкаталоге. Кэш браузера отключён перехватом запросов.
  let dir = 'dist'
  await page.route(/^https?:/, async (route) => {
    const url = route.request().url()
    if (dir && url.startsWith(base)) {
      const file = url.slice(base.length) || 'index.html'
      const pack = file.match(/^assets\/([a-z]+)-[a-f0-9]+\.bin$/)
      if (pack) packs.push(pack[1])
      if (pack || ['index.html', 'game.css', 'game.js'].includes(file)) {
        const headers =
          dir === 'server-dist' && file === 'index.html'
            ? {
                'Content-Security-Policy':
                  "default-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
              }
            : {}
        return route.fulfill({ path: dir + '/' + file, headers })
      }
    }
    errors.push('Неожиданный запрос ' + url)
    await route.abort()
  })
  async function visit(hash) {
    await page.evaluate((hash) => {
      location.hash = hash
    }, hash)
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
  }
  async function open(url) {
    await page.goto(url)
    await page.waitForSelector('#loading', { state: 'detached' })
    assert.deepEqual(errors, [])
  }
  await open(base + '#262')
  assert.deepEqual(packs, ['transport'])
  await visit('#bins201')
  assert.deepEqual(packs, ['transport', 'yards'])
  await visit('#bins49')
  assert.deepEqual(packs, ['transport', 'yards', 'neighbours'])
  await visit('#yurmaty')
  await visit('#gopnik')
  await page.waitForSelector('#dialogue:not([hidden])')
  await page.keyboard.press('v')
  await page.waitForFunction(() =>
    performance.getEntriesByType('resource').some((e) => e.name.includes('ambience-')),
  )
  await visit('#animals')
  await visit('#stop-ferina')
  await visit('#gopnik53')
  await page.waitForSelector('#dialogue:not([hidden])')
  assert.deepEqual(packs, ['transport', 'yards', 'neighbours', 'crowds', 'ambience'])
  dir = 'server-dist'
  await open(base + 'index.html#gopnik')
  await page.waitForSelector('#dialogue:not([hidden])')
  await visit('#passengers')
  dir = null
  await open(pathToFileURL('Yanabi53.html').href + '#bins49')
  await visit('#gopnik')
  await page.waitForSelector('#dialogue:not([hidden])')
  assert.equal(packs.length, 5)
  assert.deepEqual(errors, [])
  console.log(
    'Проверены загрузка по районам, возврат без повторных запросов, зеркало и автономная игра без сети.',
  )
} finally {
  await browser.close()
}
