import { Line } from './Line'

export function Hero() {
  return (
    <header className="hero" id="top">
      <div className="hero-copy">
        <h1>Software you can feel.</h1>
        <p>I’m Shivam Trivedi, a frontend engineer in India. I design and build products for the web, down to how they respond when you touch them.</p>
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
