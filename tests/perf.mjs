// Frame times while things move, on a normal and a 4x slowed CPU. Needs `npm run preview -- --port 4321`.
import { chromium } from '@playwright/test'
const browser = await chromium.launch({ channel: 'chrome', headless: false })
for (const rate of [1, 4]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(5000)
  await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate })
  await page.goto('http://localhost:4321/')
  await page.waitForTimeout(2500)
  const measure = (name) =>
    page
      .evaluate(
        () =>
          new Promise((done) => {
            const long = []
            const o = new PerformanceObserver((l) => long.push(...l.getEntries().map((e) => Math.round(e.duration))))
            o.observe({ type: 'longtask' })
            const gaps = []
            let last = performance.now()
            const end = last + 2500
            const tick = (now) => {
              gaps.push(now - last)
              last = now
              if (now < end) return requestAnimationFrame(tick)
              gaps.sort((a, b) => a - b)
              done({ fps: Math.round(1000 / (gaps.reduce((a, b) => a + b) / gaps.length)), p95: +gaps[Math.floor(gaps.length * 0.95)].toFixed(1), long })
            }
            requestAnimationFrame(tick)
          }),
      )
      .then((r) => console.log(`${rate}x`, name, JSON.stringify(r)))
  const g = await page.getByTestId('line').boundingBox()
  await page.mouse.move(800, g.y + 32)
  await page.mouse.down()
  await page.mouse.move(800, g.y + 170, { steps: 6 })
  await Promise.all([measure('line swinging'), page.mouse.up()])
  await page.locator('.board').scrollIntoViewIfNeeded()
  await page.waitForTimeout(700)
  const h = await page.getByRole('slider', { name: 'Brightness' }).boundingBox()
  await page.mouse.move(h.x + h.width / 2, h.y + 20)
  await page.mouse.down()
  await Promise.all([measure('dragging a slider'), (async () => { for (let i = 0; i < 45; i++) { await page.mouse.move(h.x + h.width * (0.5 + 0.4 * Math.sin(i / 7)), h.y + 20); await page.waitForTimeout(40) } })()])
  await page.mouse.up()
  await page.locator('.tide').scrollIntoViewIfNeeded()
  await page.waitForTimeout(800)
  await measure('log streaming')
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await Promise.all([measure('scrolling the page'), (async () => { for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 140); await page.waitForTimeout(50) } })()])
  await page.close()
}
await browser.close()
