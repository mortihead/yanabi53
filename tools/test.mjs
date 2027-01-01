import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
async function open(mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1160, height: 740 },
    deviceScaleFactor: process.env.CI ? 0.6 : 1,
    hasTouch: mobile,
    isMobile: mobile,
  })
  page.setDefaultTimeout(process.env.CI ? 60000 : 11000)
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.goto(process.argv[2] || pathToFileURL('Yanabi53.html').href)
  await page.waitForSelector('#loading', { state: 'detached' })
  return page
}
async function shot(page, name) {
  await page.waitForTimeout(300)
  await page.screenshot({ path: '/tmp/yanabi-' + name + '.jpg', quality: 90 })
}
try {
  const page = await open(false)
  await page.click('#time')
  assert.equal(await page.textContent('#time span'), 'Вечер')
  await shot(page, 'dusk')
  await page.keyboard.press('t')
  assert.equal(await page.textContent('#time span'), 'Ночь')
  assert.equal(await page.getAttribute('#time use', 'href'), '#moon')
  await shot(page, 'night')
  await page.click('#sound')
  await page.keyboard.press('r')
  assert.equal(await page.textContent('#weather span'), 'Дождь')
  await page.click('#weather')
  assert.equal(await page.getAttribute('#weather use', 'href'), '#storm')
  assert.equal(await page.textContent('#time span'), 'Ночь')
  await page.keyboard.press('r')
  assert.equal(await page.textContent('#weather span'), 'Ясно')
  await page.click('#sound')
  await page.click('#time')
  assert.equal(await page.textContent('#time span'), 'День')
  assert.equal(await page.getAttribute('#time use', 'href'), '#sun')
  await page.click('#start')
  await page.waitForSelector('.playing #hud')
  await page.keyboard.down('KeyW')
  await page.waitForTimeout(600)
  await page.keyboard.up('KeyW')
  await page.keyboard.press('m')
  await page.waitForSelector('dialog[open]')
  await page.click('#closeMap')
  for (let i = 1; i <= 5; i++) {
    await page.keyboard.press('m')
    await page.click('#places button:nth-child(' + i + ')')
    await page.waitForSelector('.playing #hud')
    if (i === 1 || i >= 4) await shot(page, 'point' + i)
  }
  assert.equal(await page.textContent('#score'), 'Места 5 / 5')
  await page.keyboard.press('m')
  const plan = page.locator('#plan')
  const bounds = await plan.boundingBox()
  await plan.click({ position: { x: bounds.width * 0.2025, y: bounds.height * 0.2324 } })
  await page.waitForSelector('dialog[open]', { state: 'detached' })
  await shot(page, 'map51')
  for (const [x, y, id] of [
    [0.215, 0.8218, '45'],
    [0.346, 0.6596, '47'],
    [0.297, 0.6378, 'shops47'],
    [0.0949, 0.0764, 'Yurmaty'],
    [0.1959, 0.4352, '49'],
    [0.7728, 0.4352, '24'],
    [0.4831, 0.4881, '68'],
  ]) {
    await page.keyboard.press('m')
    await plan.click({ position: { x: bounds.width * x, y: bounds.height * y } })
    await page.waitForSelector('dialog[open]', { state: 'detached' })
    await shot(page, 'map' + id)
  }
  await page.keyboard.press('m')
  for (const label of ['Вид вдоль дома 53', 'Лицей со стороны садиков', 'У карусели']) {
    await page.getByText(label, { exact: true }).click()
    await page.waitForSelector('dialog[open]', { state: 'detached' })
    await page.keyboard.down('KeyW')
    await page.waitForTimeout(140)
    await page.keyboard.up('KeyW')
    await page.keyboard.press('m')
  }
  await page.getByText('Вид из окна дома 53', { exact: true }).click()
  assert.match(await page.textContent('#toast'), /Вид из окна/)
  await page.keyboard.down('KeyW')
  await page.waitForTimeout(300)
  await page.keyboard.up('KeyW')
  assert.equal(await page.locator('#toast').evaluate((n) => n.style.opacity), '0')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#menu:visible')
  await page.close()
  const phone = await open(true)
  await shot(phone, 'phone')
  await phone.tap('#start')
  await phone.waitForSelector('.playing #hud')
  await phone.tap('#time')
  await phone.tap('#time')
  assert.equal(await phone.textContent('#time span'), 'Ночь')
  await phone.tap('#hud .atlas')
  await phone.tap('#places button:nth-child(4)')
  await shot(phone, 'phone-walk')
  assert.equal(await phone.getAttribute('#time use', 'href'), '#moon')
  assert.equal(await phone.textContent('#score'), 'Места 1 / 5')
  await phone.tap('#pauseBtn')
  await phone.waitForSelector('#menu:visible')
  console.log('Проверены старт, смена времени и погоды, звук, карта, 5 точек, пауза и сенсорное управление.')
} finally {
  await browser.close()
  if (errors.length) console.error(errors)
}
assert.deepEqual(errors, [])
