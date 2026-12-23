import type { MouseEvent } from 'react'
import { EMAIL, PROJECTS } from '../content'
import type { SampleId } from '../lib/samples'

const FILES: [id: SampleId, name: string, size: string, what: string][] = [
  ['quiet-week', 'A quiet week', '15 events', 'A freelance designer’s week. Start here.'],
  ['team-month', 'Leading a team', '217 events in four weeks', 'Meetings that overlap, repeats, a week away and a team offsite.'],
  ['conference-week', 'A science conference', '2,000 events in one week', 'Fifty rooms, all running at once. The same size as my stress test.'],
  ['festival-month', 'A film festival', '5,000 events in one month', 'The biggest one. Try it in month view, then in week view.'],
  ['awkward-week', 'The awkward week', '26 events', 'Small but difficult: time zones, moved repeats, events past midnight, and titles in Arabic, Hindi and Japanese.'],
]

/** Written on the spot, so it lands on the current week. Without JavaScript the link gives the copy made with the site. */
async function download(e: MouseEvent<HTMLAnchorElement>, id: SampleId) {
  e.preventDefault()
  const { href } = e.currentTarget
  try {
    const { sampleIcs } = await import('../lib/samples')
    save(URL.createObjectURL(new Blob([sampleIcs(id)], { type: 'text/calendar' })), id)
  } catch {
    save(href, id)
  }
}
function save(href: string, id: SampleId) {
  const a = Object.assign(document.createElement('a'), { href, download: `${id}.ics` })
  a.click()
  if (href.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(href), 10_000)
}

const QUESTIONS = `Which file did you import?

What felt slow, looked wrong or confused you?

What felt good?

Your device and browser (for example: Pixel 8, Chrome):
`
const TITLE = 'Feedback from the sample calendars'
const query = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')

export function Samples() {
  return (
    <section id="try-it">
      <h2>Now you try to break it</h2>
      <p>
        My numbers come from one laptop. Yours will be different, and that’s what I want to know. Here are five made-up calendars. Download
        one, <a href={PROJECTS.daymark.live}>open Daymark</a> and drop the file anywhere on the page. On a phone, use the import option in
        the menu.
      </p>
      <ul className="samples">
        {FILES.map(([id, name, size, what]) => (
          <li key={id}>
            <div>
              <b>{name}</b>
              <span>{size}</span>
              <p>{what}</p>
            </div>
            <a className="light button" href={`./samples/${id}.ics`} download={`${id}.ics`} onClick={(e) => void download(e, id)}>
              Download<span className="sr-only"> {name}, {size}</span>
            </a>
          </li>
        ))}
      </ul>
      <p>
        The events land on the week or month you’re in. Each file becomes its own calendar, so you can hide it or delete it when you’re
        done. For live numbers, turn on the Craft meter in Daymark’s settings.
      </p>
      <p>
        Two things I already know. With hundreds of events in a day, the week view pushes some of them over into the next day. And with
        5,000 in a month, opening month view held the page up for almost a second on my laptop.
      </p>
      <p>
        Tell me what else felt slow or wrong.{' '}
        <a href={`${PROJECTS.daymark.code}/issues/new?${query({ title: TITLE, body: QUESTIONS })}`}>Write it on GitHub</a>, where anyone can
        read it, or <a href={`mailto:${EMAIL}?${query({ subject: TITLE, body: QUESTIONS })}`}>send me an email</a>.
      </p>
    </section>
  )
}
