// Writes the rendered page into dist/index.html, so it reads without JavaScript and paints at once.
import { readFileSync, rmSync, writeFileSync } from 'node:fs'

const { render } = await import('../dist-ssr/server.js')
const file = 'dist/index.html'
const html = readFileSync(file, 'utf8')
if (!html.includes('<!--app-->')) throw new Error('No place for the app in index.html')
writeFileSync(file, html.replace('<!--app-->', () => render()))
rmSync('dist-ssr', { recursive: true, maxRetries: 5, retryDelay: 100 })
