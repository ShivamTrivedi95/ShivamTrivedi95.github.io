import { Line } from './Line'

export function Hero() {
  return (
    <header className="hero" id="top">
      <div className="hero-copy">
        <h1>Software you can feel.</h1>
        <p>I’m Shivam Trivedi, a frontend engineer in India with more than eight years of building for web and mobile. I work on the hard parts of interfaces: live data, complex interactions, design systems and speed.</p>
        <div className="actions" data-room>
          <a className="light button" data-lit href="#work">
            See the work
          </a>
          <a className="light button" href="#path">
            Read my resume
          </a>
        </div>
      </div>
      <Line />
    </header>
  )
}
