// Writes the rendered pages into dist, so they read without JavaScript and paint at once.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const { pages, samples } = await import('../dist-ssr/server.js')
for (const [name, render] of Object.entries(pages)) {
  const file = `dist/${name}`
  const html = readFileSync(file, 'utf8')
  if (!html.includes('<!--app-->')) throw new Error(`No place for the app in ${name}`)
  writeFileSync(file, html.replace('<!--app-->', render))
}
mkdirSync('dist/work/daymark/samples', { recursive: true })
for (const [name, ics] of samples()) writeFileSync(`dist/${name}`, ics)
rmSync('dist-ssr', { recursive: true, maxRetries: 5, retryDelay: 100 })
