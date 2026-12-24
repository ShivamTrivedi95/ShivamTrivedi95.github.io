// Screenshots for looking at by eye. Needs `npm run preview -- --port 4321` running.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
mkdirSync('.shots', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
const runs = [['desk', 1440, 900, 'dark'], ['desk', 1440, 900, 'light'], ['phone', 390, 844, 'dark'], ['wide', 2560, 1440, 'dark']]
await Promise.all(
  runs.map(async ([name, width, height, colorScheme]) => {
    const page = await browser.newPage({ viewport: { width, height }, colorScheme })
    page.setDefaultTimeout(8000)
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && console.log(name, m.text()))
    page.on('pageerror', (e) => console.log(name, String(e)))
    await page.goto('http://localhost:4321/')
    await page.waitForTimeout(2500)
    const shot = (s) => page.screenshot({ path: `.shots/${name}-${colorScheme}-${s}.png` })
    await shot('hero')
    const g = await page.getByTestId('line').boundingBox()
    await page.mouse.move(width * 0.6, g.y + 32)
    await page.mouse.down()
    await page.mouse.move(width * 0.6, g.y + 130, { steps: 5 })
    await page.waitForTimeout(300)
    await shot('pulled')
    await page.mouse.up()
    await page.waitForTimeout(190)
    await shot('swinging')
    for (const id of ['daymark', 'tideline', 'fieldnotes', 'steadline', 'material']) {
      await page.evaluate((i) => {
        const el = document.querySelector(`#${i} .stage`)
        scrollTo({ top: el.getBoundingClientRect().top + scrollY - 130, behavior: 'instant' })
      }, id)
      await page.waitForTimeout(1800)
      if (id === 'material') await page.getByRole('button', { name: 'Play', exact: true }).click().then(() => page.waitForTimeout(700))
      await shot(id)
    }
    for (const id of ['path', 'contact']) {
      await page.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id)
      await page.waitForTimeout(300)
      await shot(id)
    }
    await page.close()
  }),
)
await browser.close()
