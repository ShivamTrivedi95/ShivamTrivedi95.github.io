import { renderToString } from 'react-dom/server'
import { App } from './App'
import { STORIES } from './ui/stories'

/** Every page of the site, by the file it is written into. */
export const pages: Record<string, () => string> = {
  'index.html': () => renderToString(<App />),
  ...Object.fromEntries(Object.entries(STORIES).map(([id, Page]) => [`work/${id}/index.html`, () => renderToString(<Page />)])),
}
