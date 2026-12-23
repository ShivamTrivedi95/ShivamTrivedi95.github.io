import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import * as m from 'motion/react-m'
import { AFTERLIGHT, EMAIL, GITHUB, LINKEDIN, PROJECTS, RESUME } from '../content'
import { FADE, SETTLE } from '../lib/motion'
import { toggleTheme } from '../lib/page'

type Action = { name: string; hint: string; run(): void }
const go = (id: string) => () => {
  location.hash = id
}
const visit = (url: string) => () => {
  window.open(url, '_blank', 'noopener')
}
const ACTIONS: Action[] = [
  { name: 'Go to work', hint: 'Section', run: go('work') },
  { name: 'Go to Afterlight, the material', hint: 'Section', run: go('material') },
  {
    name: 'Try Afterlight on native HTML',
    hint: 'Experiment',
    run: () => {
      location.href = AFTERLIGHT
    },
  },
  { name: 'Go to resume', hint: 'Section', run: go('path') },
  { name: 'Go to contact', hint: 'Section', run: go('contact') },
  ...Object.values(PROJECTS).flatMap((p) => [
    { name: `Open ${p.name}`, hint: 'Live app', run: visit(p.live) },
    {
      name: `How ${p.name} is built`,
      hint: 'Case study',
      run: () => {
        location.href = p.story
      },
    },
    { name: `Read the ${p.name} code`, hint: 'GitHub', run: visit(p.code) },
  ]),
  { name: 'Switch light and dark', hint: 'Page', run: () => toggleTheme() },
  {
    name: 'Download resume',
    hint: 'PDF',
    run: () => {
      const a = document.createElement('a')
      a.href = RESUME
      a.download = 'Shivam_Trivedi_Resume.pdf'
      a.click()
    },
  },
  { name: 'Copy email address', hint: EMAIL, run: () => void navigator.clipboard.writeText(EMAIL).catch(go('contact')) },
  { name: 'GitHub', hint: 'Profile', run: visit(GITHUB) },
  { name: 'LinkedIn', hint: 'Profile', run: visit(LINKEDIN) },
]

/** Mounted only while open. The native dialog handles focus, Escape and the page behind it. */
export function Menu({ close }: { close(): void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = ACTIONS.filter((a) => words.every((w) => `${a.name} ${a.hint}`.toLowerCase().includes(w)))

  useEffect(() => {
    dialog.current!.showModal()
  }, [])
  useEffect(() => {
    document.getElementById(`cmd-${index}`)?.scrollIntoView({ block: 'nearest' })
  }, [index])

  const run = (a?: Action) => {
    if (!a) return
    dialog.current!.close()
    // After the dialog is gone, so printing and page transitions don't catch it on screen.
    setTimeout(a.run)
  }
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (step && found.length) {
      e.preventDefault()
      setIndex((index + step + found.length) % found.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      run(found[index])
    }
  }

  return (
    <dialog className="menu" ref={dialog} onClose={close} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()} aria-label="Command menu">
      <m.div className="light quiet menu-box" initial={{ scale: 0.98, y: -6, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={{ ...SETTLE, opacity: FADE }}>
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIndex(0)
          }}
          onKeyDown={keys}
          placeholder="Where to, or what to change?"
          aria-label="Search commands"
          role="combobox"
          aria-expanded="true"
          aria-controls="cmds"
          aria-activedescendant={found.length ? `cmd-${index}` : undefined}
        />
        <div className="menu-list" role="listbox" id="cmds" aria-label="Commands">
          {found.length > 0 && <m.i aria-hidden="true" initial={false} animate={{ y: index * 44 }} transition={SETTLE} />}
          {found.map((a, i) => (
            <div key={a.name} id={`cmd-${i}`} role="option" aria-selected={i === index} onPointerMove={() => i !== index && setIndex(i)} onClick={() => run(a)}>
              {a.name}
              <span>{a.hint}</span>
            </div>
          ))}
        </div>
        {!found.length && <p>Nothing matches “{query}”. Try “daymark”, “afterlight” or “resume”.</p>}
      </m.div>
    </dialog>
  )
}
