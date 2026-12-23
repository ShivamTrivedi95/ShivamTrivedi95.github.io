// Fills in afterlight/index.html: the copyable HTML, the version history and the measured sizes.
// Each has one source, so the page can't disagree with the repo.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import type { Plugin } from 'vite'

const KIT_CSS = 'public/afterlight/afterlight.css'
const KIT_JS = 'public/afterlight/afterlight.js'
/** Gzipped bytes. The build fails above these. */
const BUDGET = { css: 5.5 * 1024, js: 1024, page: 16 * 1024 }

const read = (file: string) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n')
const zipped = (text: string) => gzipSync(text).length
const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const inline = (text: string) => escape(text).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')

function within(name: string, bytes: number, budget: number) {
  if (bytes > budget) throw new Error(`Afterlight: ${name} is ${bytes} bytes gzipped, over its budget of ${budget}`)
  return kb(bytes)
}

type Release = { version: string; date: string; summary: string; changes: [kind: string, items: string[]][] }
function releases(): Release[] {
  const found = read('afterlight/CHANGELOG.md')
    .split(/^## /m)
    .slice(1)
    .map((part) => {
      const [, version, date] = /^(\d+\.\d+\.\d+) \((\d{4}-\d{2}-\d{2})\)\n/.exec(part) ?? []
      if (!version) throw new Error(`Afterlight: can't read this version: ${part.split('\n')[0]}`)
      const [intro, ...groups] = part.split(/^### /m)
      return {
        version,
        date,
        summary: intro.split('\n').slice(1).join(' ').trim(),
        changes: groups.map((g): [string, string[]] => [g.split('\n')[0].trim(), [...g.matchAll(/^- (.+)$/gm)].map((m) => m[1])]),
      }
    })
  for (const file of [KIT_CSS, KIT_JS])
    if (!read(file).includes(`Afterlight ${found[0].version}`)) throw new Error(`Afterlight: ${file} doesn't say ${found[0].version}, the newest version in the changelog`)
  return found
}

const day = (date: string) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const history = (all: Release[]) =>
  all
    .map(
      (r, i) => `<li id="v${r.version}">
  <div><h3>${r.version}</h3><p>${i ? '' : 'Current version, '}<time datetime="${r.date}">${day(r.date)}</time></p></div>
  <div><p>${inline(r.summary)}</p>
  ${r.changes.map(([kind, items]) => `<h4>${kind}</h4><ul>${items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>`).join('\n  ')}</div>
</li>`,
    )
    .join('\n')

/** The demo on the page is the HTML people copy. */
function demo(name: string, markup: string) {
  const lines = markup.replace(/^\n+|\s+$/g, '').split('\n')
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.search(/\S/)))
  const code = lines.map((l) => l.slice(indent)).join('\n')
  return `<div class="demo">
${code}
</div>
<div class="source">
<details><summary>HTML<span class="sr-only"> for ${name}</span></summary><pre tabindex="0" role="region" aria-label="HTML for ${name}"><code>${escape(code)}</code></pre></details>
<button type="button" data-copy hidden><span role="status">Copy</span><span class="sr-only"> HTML for ${name}</span></button>
</div>`
}

export function afterlight(): Plugin {
  return {
    name: 'afterlight-page',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { path }) {
        if (!path.endsWith('/afterlight/index.html')) return
        const all = releases()
        return html
          .replace(/<!-- demo: (.+?) -->([\s\S]+?)<!-- end -->/g, (_, name: string, markup: string) => demo(name, markup))
          .replace('<!-- history -->', () => history(all))
          .replaceAll('{{version}}', all[0].version)
          .replaceAll('{{date}}', day(all[0].date))
          .replaceAll('{{css}}', within(KIT_CSS, zipped(read(KIT_CSS)), BUDGET.css))
          .replaceAll('{{js}}', within(KIT_JS, zipped(read(KIT_JS)), BUDGET.js))
      },
    },
    /** The whole page can only be weighed once it is built. */
    closeBundle() {
      const file = 'dist/afterlight/index.html'
      if (!existsSync(file)) return
      const html = readFileSync(file, 'utf8')
      if (!html.includes('{{page}}')) return
      const parts = [...html.matchAll(/<(?:link|script)[^>]+(?:href|src)="([^"]+\.(?:css|js))"/g)].map((m) => readFileSync(`dist/afterlight/${m[1]}`, 'utf8'))
      if (parts.length < 4) throw new Error('Afterlight: expected two stylesheets and two scripts on the page')
      const total = [html, ...parts].reduce((sum, text) => sum + zipped(text), 0)
      const font = [...parts.join('').matchAll(/url\(([^)]*latin-wdth[^)]*\.woff2)\)/g)].map((m) => m[1].replace(/["']/g, '').split('/').at(-1)!)
      if (!font.length) throw new Error('Afterlight: can’t find the font to weigh')
      writeFileSync(file, html.replaceAll('{{page}}', within('the page', total, BUDGET.page)).replaceAll('{{font}}', kb(readFileSync(`dist/assets/${font[0]}`).length)))
    },
  }
}
