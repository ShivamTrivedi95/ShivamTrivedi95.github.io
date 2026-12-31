import { useEffect, useState, type ReactNode } from 'react'
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import { AFTERLIGHT, EDUCATION, EMAIL, GITHUB, JOBS, LINKEDIN, PROJECTS, RESUME, STRENGTHS, SUMMARY, TOOLS, WITH_AI, type Project } from './content'
import { startAfterlight } from './lib/afterlight'
import { useCopy } from './lib/page'
import { Afterlight } from './ui/Afterlight'
import { Calendar } from './ui/Calendar'
import { Hero } from './ui/Hero'
import { Menu } from './ui/Menu'
import { Nav } from './ui/Nav'
import { Plan } from './ui/Plan'
import { Redact } from './ui/Redact'
import { Stream } from './ui/Stream'

export function App() {
  const [menu, setMenu] = useState(false)
  useEffect(startAfterlight, [])
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey)) return
      e.preventDefault()
      setMenu(true)
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [])

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="screen">
          <a className="skip" href="#work">
            Skip to work
          </a>
          <Nav openMenu={() => setMenu(true)} />
          <Hero />
          <main>
            <h2 className="sr-only" id="work">
              Work
            </h2>
            <Product id="tideline" project={PROJECTS.tideline}>
              <Stream />
            </Product>
            <Product id="daymark" project={PROJECTS.daymark}>
              <Calendar />
            </Product>
            <Product id="fieldnotes" project={PROJECTS.fieldnotes}>
              <Redact />
            </Product>
            <Product id="steadline" project={PROJECTS.steadline}>
              <Plan />
            </Product>
            <Material />
            <Rejected />
            <WithAI />
            <Path />
          </main>
          <Contact />
          {menu && <Menu close={() => setMenu(false)} />}
        </div>
        <PrintResume />
      </MotionConfig>
    </LazyMotion>
  )
}

function Product({ id, project, children }: { id: string; project: Project; children: ReactNode }) {
  return (
    <section className="product" id={id} aria-labelledby={`${id}-line`}>
      <div className="head">
        <p className="head-name">{project.name}</p>
        <h3 id={`${id}-line`}>
          {project.line} <span>{project.rest}</span>
        </h3>
      </div>
      <div className={`stage ${id}`}>
        <div className="light quiet window">{children}</div>
      </div>
      <div className="about">
        <div>
          <p>{project.about}</p>
          <p className="decision">
            <b>What I decided.</b> {project.decision}
          </p>
          <p className="actions" data-room>
            <a className="light button" data-lit href={project.live} target="_blank" rel="noreferrer">
              Open {project.name}
            </a>
            <a className="light button" href={project.code} target="_blank" rel="noreferrer">
              Read the code
            </a>
            <a className="light button" href={project.story}>
              How it’s built
            </a>
          </p>
        </div>
        <ul>
          {project.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Material() {
  return (
    <section className="product" id="material" aria-labelledby="material-line">
      <div className="head">
        <p className="head-name">Afterlight, an experiment</p>
        <h2 id="material-line">
          An interface material that holds light. <span>Glass bends the light behind it. Afterlight keeps the light you give it.</span>
        </h2>
      </div>
      <div className="stage">
        <Afterlight />
      </div>
      <div className="about">
        <div>
          <p>
            How much light a piece holds tells you what it is. The button that matters is lit. A switch that’s on is lit. A slider fills
            with light. Press anything and light enters where you touched it, then takes a moment to leave. This whole site is made of it.
          </p>
          <p className="actions">
            <a className="light button" data-lit href={AFTERLIGHT}>
              Try it on native HTML
            </a>
          </p>
        </div>
        <ul>
          <li>One rule for importance, state, focus and progress</li>
          <li>Pieces catch light from the pointer and from whatever is lit beside them</li>
          <li>Painted in CSS, so any component can use it by adding one class</li>
        </ul>
      </div>
    </section>
  )
}

/** Both rejected versions are real. Keep it true if the site changes again. */
function Rejected() {
  return (
    <section className="path rejected" id="rejected" aria-labelledby="rejected-title">
      <h2 id="rejected-title">
        This is the third version of this site. <span>The first two worked.</span>
      </h2>
      <div>
        <p>
          The first had a lot of animation, and it felt funky. I wanted something calm. The second had a background of threads that sank
          under whatever you put on it. It ran at 60 frames a second, but it was only a background, and I wanted something that could live
          in every button and slider.
        </p>
        <p>
          So I said no to both. One thing stayed from each of them: the line at the top that you can pull. It does nothing useful. I kept it
          because I like how it feels. Afterlight, the material above, came after that.
        </p>
      </div>
    </section>
  )
}

function WithAI() {
  return (
    <section className="path with-ai" id="ai" aria-labelledby="ai-title">
      <h2 id="ai-title">
        AI writes a lot of my code. <span>I answer for all of it.</span>
      </h2>
      <p className="path-summary">
        I use AI every day. Writing code has become the quick part. Deciding what to build, and knowing whether it’s right, still takes
        a person.
      </p>
      <dl className="tools">
        {WITH_AI.map(([step, what]) => (
          <div key={step}>
            <dt>{step}</dt>
            <dd>{what}</dd>
          </div>
        ))}
      </dl>
      <p className="with-ai-end">
        AI still gets things past me. It wrote in a README that my app’s shortcuts and its help page came from one list, “so they can’t
        disagree”. There were two lists. The app worked and the sentence sounded right, so I published it. When that happens, it’s my
        mistake to fix. <a href={`${PROJECTS.fieldnotes.code}/commit/c9dff05`}>See the correction</a>
      </p>
    </section>
  )
}

function Path() {
  return (
    <section className="path" id="path" aria-labelledby="path-title">
      <div className="path-head">
        <h2 id="path-title">Resume</h2>
        <a className="light button" data-lit href={RESUME} download="Shivam_Trivedi_Resume.pdf">
          Download resume (PDF)
        </a>
      </div>
      <p className="path-summary">{SUMMARY}</p>
      <ol>
        {JOBS.map((j) => (
          <li key={j.when}>
            <div className="path-job">
              <h3>{j.where}</h3>
              <p>{j.role}</p>
              <p>{j.when}</p>
            </div>
            <dl>
              {j.what.map(([name, text]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ol>
      <h3 className="path-sub">Strongest in</h3>
      <dl className="tools">
        {STRENGTHS.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <h3 className="path-sub">Education</h3>
      <dl className="tools two">
        {EDUCATION.map(([degree, place, score]) => (
          <div key={degree}>
            <dt>{degree}</dt>
            <dd>{place}</dd>
            <dd>{score}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Contact() {
  const [copied, copy] = useCopy()
  return (
    <footer className="contact" id="contact">
      <h2>Building something ambitious for the web? I’d like to hear about it.</h2>
      <a className="contact-mail" href={`mailto:${EMAIL}`}>
        {EMAIL}
      </a>
      <p className="actions">
        <button className="light button" type="button" onClick={() => copy(EMAIL)}>
          <span role="status">{copied === 'copied' ? 'Copied' : copied === 'failed' ? 'Copying was blocked' : 'Copy email'}</span>
        </button>
        <a className="light button" href={GITHUB} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a className="light button" href={LINKEDIN} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
      </p>
    </footer>
  )
}

/** Only shown on paper. Real text in reading order, so applicant tracking systems can read the PDF. */
function PrintResume() {
  return (
    <div className="resume">
      <h1>Shivam Trivedi</h1>
      <p>Frontend engineer. Rajkot, India</p>
      <p>
        {EMAIL}, github.com/ShivamTrivedi95, linkedin.com/in/shivam-trivedi-83b21614b
      </p>
      <p>{SUMMARY}</p>
      <h2>Experience</h2>
      {JOBS.map((j) => (
        <section key={j.when}>
          <h3>
            {j.where} <span>{j.when}</span>
          </h3>
          <p>{j.role}</p>
          <ul>
            {j.what.map(([name, text]) => (
              <li key={name}>
                {name}: {text}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <h2>Open source</h2>
      {Object.values(PROJECTS).map((p) => (
        <section key={p.name}>
          <h3>{p.name}</h3>
          <p>
            {p.about} {p.facts.join('. ')}. {p.live}
          </p>
        </section>
      ))}
      <h2>Skills</h2>
      <p>{TOOLS.map(([, v]) => v).join(', ')}</p>
      <h2>Education</h2>
      {EDUCATION.map((e) => (
        <p key={e[0]}>{e.join('. ')}</p>
      ))}
    </div>
  )
}
