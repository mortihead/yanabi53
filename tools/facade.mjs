import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

// Фиксированные виды для сравнения обеих сторон дома с исходными панорамами.
const url = process.argv[2] || pathToFileURL('Yanabi53.html').href
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  for (const [name, w, h, hash] of [
    ['Yurmaty', 1600, 900, '#yurmaty'],
    ['Shoppers', 1440, 810, '#shoppers'],
    ['Crossing53', 1440, 810, '#crossing53'],
    ['MarketGate', 1440, 810, '#market-gate'],
    ['House202', 1540, 960, '#20-2'],
    ['Entry202', 1540, 960, '#entry202'],
    ['Railway201', 1650, 880, '#railway201'],
    ['House201', 1450, 900, '#20-1'],
    ['Yard201', 1600, 900, '#yard201'],
    ['Bins201', 1450, 900, '#bins201'],
    ['House20', 1440, 1000, '#20'],
    ['Ferina20', 1440, 960, '#ferina'],
    ['Peace20', 1400, 1050, '#peace'],
    ['North68', 1896, 786, '#north68'],
    ['East68', 1320, 1050, '#east68'],
    ['South53', 1500, 840, '#yanabi-south'],
    ['North53', 1500, 840, '#yanabi-north'],
    ['School68', 1440, 950, '#school'],
    ['Court68', 1460, 860, '#court'],
    ['Trail49', 1460, 860, '#trail'],
    ['Field68', 1520, 840, '#field'],
    ['Garden264', 1400, 850, '#264'],
    ...['49', '49-1', '49-2', '49-3', '24', '24-1', '24-2', '24-3', '22'].map((id) => [
      'House' + id,
      1540,
      880,
      '#' + id,
    ]),
    ['Animals53', 1350, 810, '#animals'],
    ['Cat53', 1350, 810, '#cat'],
    ['Annex53', 1550, 900, '#annex'],
    ['Drive53', 1780, 785, '#drive'],
    ['Playground53', 1450, 870, '#playground'],
    ['Stairs53', 920, 1320, '#stairs'],
    ['ShopsCorner53', 1280, 780, '#shops-corner'],
    ['RailwayCorner53', 1460, 980, '#railway-corner'],
    ['Boulevard51', 1800, 825, '#boulevard51'],
    ['Stores51', 1550, 850, '#stores51'],
    ['House51', 1600, 880, '#51'],
    ['Garages51', 1450, 790, '#garages'],
    ['Cars', 1500, 830, '#cars'],
    ['Yard531', 1300, 1060, '#yard531'],
    ['Entry531', 1420, 810, '#entry531'],
    ['Garden51', 1520, 850, '#garden51'],
    ['Entrance51', 1450, 1010, '#51-yard'],
    ['Yard53', 1600, 900, '#yard'],
    ['Corner53', 1250, 1000, '#corner'],
    ['Shop53', 1360, 950, '#shop'],
    ['Window53', 1460, 1010, '#window'],
    ['Courtyard51', 1400, 850, '#51-1'],
    ['Insert53', 1360, 994, '#53-1'],
    ['ClinicCorner', 1750, 850, '#clinic-corner'],
    ['RailwayAnnexes', 1740, 840, '#railway-annexes'],
    ['East53', 1520, 880, '#53-2'],
    ['Facade53', 1200, 940, '#53'],
    ['Railway53', 1550, 910, '#railway'],
  ]) {
    await page.setViewportSize({ width: w, height: h })
    await page.goto(url + hash)
    await page.waitForSelector('body.playing', { state: 'attached', timeout: 8000 })
    await page.waitForTimeout(380)
    await page.locator('#view').evaluate((canvas) => (canvas.style.zIndex = 10))
    await page.screenshot({ path: name + '.jpg', quality: 94 })
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
