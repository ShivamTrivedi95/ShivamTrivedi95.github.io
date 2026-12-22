// Draws every icon size from public/favicon.svg. Run after changing it: node scripts/icons.mjs
import { chromium } from '@playwright/test'
import { readFileSync, writeFileSync } from 'node:fs'

const svg = readFileSync('public/favicon.svg', 'utf8')
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
/** Phones round the corners themselves, so theirs is a full square. */
const png = async (size, square = false) => {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${square ? svg.replace('rx="7.5"', '') : svg}`)
  return page.screenshot({ omitBackground: true })
}
writeFileSync('public/apple-touch-icon.png', await png(180, true))
writeFileSync('public/icon-192.png', await png(192, true))
writeFileSync('public/icon-512.png', await png(512, true))

// favicon.ico: PNG images behind a small index.
const sizes = [16, 32, 48]
const images = []
for (const s of sizes) images.push(await png(s))
const head = Buffer.alloc(6 + 16 * sizes.length)
head.writeUInt16LE(1, 2)
head.writeUInt16LE(sizes.length, 4)
let at = head.length
sizes.forEach((s, i) => {
  const o = 6 + 16 * i
  head.writeUInt8(s, o)
  head.writeUInt8(s, o + 1)
  head.writeUInt16LE(1, o + 4)
  head.writeUInt16LE(32, o + 6)
  head.writeUInt32LE(images[i].length, o + 8)
  head.writeUInt32LE(at, o + 12)
  at += images[i].length
})
writeFileSync('public/favicon.ico', Buffer.concat([head, ...images]))
await browser.close()
