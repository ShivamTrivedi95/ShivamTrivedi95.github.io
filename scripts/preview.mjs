// Draws public/preview.png, the picture shown when the site is shared. Needs `npm run preview -- --port 4321`.
import { chromium } from '@playwright/test'
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'dark' })
await p.goto('http://localhost:4321/')
await p.addStyleTag({ content: '.nav,.hero .actions,.line p{display:none!important}.hero{min-height:630px!important;padding-top:84px!important}' })
await p.waitForTimeout(1200)
const g = await p.getByTestId('line').boundingBox()
await p.mouse.move(700, g.y + 32)
await p.mouse.down()
await p.mouse.move(700, g.y + 120, { steps: 5 })
await p.waitForTimeout(200)
await p.screenshot({ path: 'public/preview.png' })
await b.close()
