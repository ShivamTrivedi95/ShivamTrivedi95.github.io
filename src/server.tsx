import { renderToString } from 'react-dom/server'
import { App } from './App'
import { SAMPLE_IDS, sampleIcs } from './lib/samples'
import { STORIES } from './ui/stories'

/** The sample calendars, for when a page's own JavaScript isn't there to write them. */
export const samples = () => SAMPLE_IDS.map((id) => [`work/daymark/samples/${id}.ics`, sampleIcs(id)])

/** Every page of the site, by the file it is written into. */
export const pages: Record<string, () => string> = {
  'index.html': () => renderToString(<App />),
  ...Object.fromEntries(Object.entries(STORIES).map(([id, Page]) => [`work/${id}/index.html`, () => renderToString(<Page />)])),
}
