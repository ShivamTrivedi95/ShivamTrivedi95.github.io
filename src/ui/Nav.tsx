import { toggleTheme, useTheme } from '../lib/page'

const LINKS = [
  ['#work', 'Work'],
  ['#material', 'Material'],
  ['#path', 'Resume'],
  ['#contact', 'Contact'],
]

/** `home` is the way back to the front page from a page deeper in the site. */
export function Nav({ openMenu, home = '' }: { openMenu?(): void; home?: string }) {
  const theme = useTheme()
  return (
    <nav className="nav" aria-label="Main">
      <a className="nav-name" href={`${home}#top`}>
        <img src={`${home || './'}favicon.svg`} alt="" width="26" height="26" />
        Shivam Trivedi
      </a>
      <div className="nav-links">
        {LINKS.map(([href, label]) => (
          <a key={href} href={home + href}>
            {label}
          </a>
        ))}
      </div>
      <div className="nav-tools">
        <button type="button" className="light" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="5.500" />
            <path d="M8 2.500a5.500 5.500 0 0 1 0 11z" fill="currentColor" />
          </svg>
        </button>
        {openMenu && (
          <button type="button" className="light" onClick={openMenu} aria-label="Open command menu" aria-keyshortcuts="Control+K Meta+K">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2.500 5.500h11M2.500 10.500h11" />
            </svg>
          </button>
        )}
      </div>
    </nav>
  )
}
