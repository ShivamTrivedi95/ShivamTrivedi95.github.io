// Writes the rendered pages into dist, so they read without JavaScript and paint at once.
import { readFileSync, rmSync, writeFileSync } from 'node:fs'

const { pages } = await import('../dist-ssr/server.js')
for (const [name, render] of Object.entries(pages)) {
  const file = `dist/${name}`
  const html = readFileSync(file, 'utf8')
  if (!html.includes('<!--app-->')) throw new Error(`No place for the app in ${name}`)
  writeFileSync(file, html.replace('<!--app-->', render))
}
rmSync('dist-ssr', { recursive: true, maxRetries: 5, retryDelay: 100 })
