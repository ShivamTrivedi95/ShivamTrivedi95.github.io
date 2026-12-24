import { useEffect, type ReactNode } from 'react'
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import { PROJECTS } from '../content'
import { startAfterlight } from '../lib/afterlight'
import { VERSIONS } from '../versions'
import { Nav } from './Nav'

export type StoryId = keyof typeof PROJECTS
const HOME = '../../'

type Props = { id: StoryId; title: string; intro: string; demo: ReactNode; note: string; children: ReactNode }

/** The frame around every case study: the headline, a working piece of the product, the story, and where to go next. */
export function Story({ id, title, intro, demo, note, children }: Props) {
  useEffect(startAfterlight, [])
  const project = PROJECTS[id]
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="screen">
          <a className="skip" href="#story">
            Skip to the story
          </a>
          <Nav home={HOME} />
          <main id="story">
            <header className="story-head">
              <p className="head-name">How {project.name} is built</p>
              <h1>{title}</h1>
              <p>{intro}</p>
            </header>
            <div className={`stage ${id}`}>
              <div className="light quiet window">{demo}</div>
              <p className="story-note">{note}</p>
            </div>
            <article className="story">
              {children}
              <section id="versions">
                <h2>How it has changed</h2>
                <Table caption={VERSIONS[id].where} head={['Version', 'Date', 'What changed']} rows={VERSIONS[id].rows} />
              </section>
              <p className="actions" data-room>
                <a className="light button" data-lit href={project.live} target="_blank" rel="noreferrer">
                  Open {project.name}
                </a>
                <a className="light button" href={project.code} target="_blank" rel="noreferrer">
                  Read the code
                </a>
                <a className="light button" href={`${HOME}#${id}`}>
                  Back to all work
                </a>
              </p>
              <nav className="story-more" aria-label="More case studies">
                {(Object.keys(PROJECTS) as StoryId[])
                  .filter((other) => other !== id)
                  .map((other) => (
                    <p key={other}>
                      <a href={`../${other}/`}>How {PROJECTS[other].name} is built</a>
                    </p>
                  ))}
              </nav>
            </article>
          </main>
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}

export const Source = ({ id, file }: { id: StoryId; file: string }) => (
  <a href={`${PROJECTS[id].code}/blob/main/${file}`}>See {file.split('/').at(-1)}</a>
)

export const Code = ({ from, children }: { from: string; children: string }) => (
  <pre tabIndex={0} role="region" aria-label={`Shortened code from ${from}`}>
    <code>{children}</code>
  </pre>
)

/** The first cell of each row names it. */
export function Table({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <table>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {head.map((h) => (
            <th scope="col" key={h}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {cells.map((c, i) => (
              <td key={i}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
