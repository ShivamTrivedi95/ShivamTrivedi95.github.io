import { useState } from 'react'
import * as m from 'motion/react-m'
import { SETTLE } from '../lib/motion'
import { useCopy } from '../lib/page'

/* A small Fieldnotes: hide a word once and it is hidden everywhere, including in what you copy. */

const TEXT = 'The editor at Acme lost the last sentence Priya typed. Nobody saw an error. Acme fixed it by clearing the queue before saving, not after.'
const PARTS = TEXT.split(/([\p{L}\p{N}]+)/u)
const isWord = (s: string) => /^[\p{L}\p{N}]+$/u.test(s)

export function Redact() {
  const [hidden, setHidden] = useState(() => new Set(['acme']))
  const [typed, setTyped] = useState('')
  const [copied, copy] = useCopy()

  const toggle = (word: string) =>
    setHidden((h) => {
      const next = new Set(h)
      if (!next.delete(word)) next.add(word)
      return next
    })
  const isHidden = (p: string) => isWord(p) && hidden.has(p.toLowerCase())
  const count = PARTS.filter(isHidden).length

  return (
    <div className="redact">
      <p className="redact-text">
        {PARTS.map((p, i) =>
          isWord(p) ? (
            <span className="redact-word" key={i} data-hidden={isHidden(p) || undefined} onClick={() => toggle(p.toLowerCase())}>
              {isHidden(p) ? (
                <>
                  <span className="sr-only">hidden</span>
                  <span aria-hidden="true">{p}</span>
                </>
              ) : (
                p
              )}
              <m.i initial={false} animate={{ scaleX: isHidden(p) ? 1 : 0 }} transition={SETTLE} />
            </span>
          ) : (
            p
          ),
        )}
      </p>
      <form
        className="redact-tools"
        onSubmit={(e) => {
          e.preventDefault()
          const word = typed.trim().toLowerCase()
          if (word) toggle(word)
          setTyped('')
        }}
      >
        <label htmlFor="private">Tap a word to hide it, or type one</label>
        <div>
          <input id="private" className="light field" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Priya" autoComplete="off" />
          <button type="submit" className="light button">Hide or show</button>
          <button type="button" className="light button" onClick={() => copy(PARTS.map((p) => (isHidden(p) ? '█'.repeat(p.length) : p)).join(''))}>
            {copied === 'copied' ? 'Copied' : copied === 'failed' ? 'Copying was blocked' : 'Copy clean version'}
          </button>
        </div>
        <p role="status">{count === 1 ? '1 word hidden' : `${count} words hidden`}</p>
      </form>
    </div>
  )
}
