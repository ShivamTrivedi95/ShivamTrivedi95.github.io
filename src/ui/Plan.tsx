import { useLayoutEffect, useRef, useState } from 'react'
import { Choices, Switch } from './kit'

/* A small Steadline: one plan, three views. When the view changes, only the item you're on travels. */

type Task = { id: number; name: string; start: number; len: number; status: Status; after: number[] }
const COLUMNS = ['To do', 'In progress', 'Done'] as const
type Status = (typeof COLUMNS)[number]
const VIEWS = ['List', 'Board', 'Gantt'] as const

// Working days, counted from the first Monday.
const PLAN: Task[] = [
  { id: 1, name: 'Draw the lamp', start: 0, len: 4, status: 'Done', after: [] },
  { id: 2, name: 'Make the glass', start: 4, len: 5, status: 'In progress', after: [1] },
  { id: 3, name: 'Wire the base', start: 4, len: 4, status: 'In progress', after: [1] },
  { id: 4, name: 'Put it together', start: 9, len: 3, status: 'To do', after: [2, 3] },
  { id: 5, name: 'Take the photos', start: 12, len: 2, status: 'To do', after: [4] },
  { id: 6, name: 'Launch day', start: 15, len: 1, status: 'To do', after: [5] },
]
const DAYS = 20
const LATE = 3

/** Pushes what waits for the glass, only as far as needed. The plan is already in order. */
function withLateGlass(plan: Task[]): Task[] {
  const end = new Map<number, number>()
  return plan.map((t) => {
    const len = t.id === 2 ? t.len + LATE : t.len
    const start = t.status === 'Done' ? t.start : Math.max(t.start, ...t.after.map((id) => end.get(id)!))
    end.set(t.id, start + len)
    return { ...t, start, len }
  })
}
const LATER = withLateGlass(PLAN)

export function Plan() {
  const [view, setView] = useState<(typeof VIEWS)[number]>('List')
  const [on, setOn] = useState(4)
  const [late, setLate] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const from = useRef<DOMRect | null>(null)
  const plan = late ? LATER : PLAN
  const picked = () => root.current!.querySelector<HTMLElement>('[aria-pressed=true]')!

  const change = (next: typeof view) => {
    from.current = picked().getBoundingClientRect() // Mid-flight too, so changing your mind starts from where it is.
    setView(next)
  }

  useLayoutEffect(() => {
    const old = from.current
    if (!old) return
    from.current = null
    const el = picked()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], 120)
      return
    }
    const now = el.getBoundingClientRect()
    el.animate([{ transform: `translate(${old.left - now.left}px, ${old.top - now.top}px)` }, { transform: 'none' }], {
      duration: 220,
      easing: 'cubic-bezier(0.2, 0, 0, 1)',
    })
  }, [view])

  const item = (t: Task) => (
    <li key={t.id}>
      <button type="button" className="plan-item" aria-pressed={t.id === on} onClick={() => setOn(t.id)}>
        <span className="plan-name">
          <i data-status={t.status} />
          {t.name}
          <span className="sr-only">
            , {t.status}, {t.len === 1 ? `day ${t.start + 1}` : `day ${t.start + 1} to ${t.start + t.len}`}
          </span>
        </span>
        <span className="plan-time" aria-hidden="true">
          <i style={{ left: `${(t.start / DAYS) * 100}%`, width: `${(t.len / DAYS) * 100}%` }} />
        </span>
      </button>
    </li>
  )

  return (
    <div className="plan" ref={root}>
      <div className="plan-bar">
        <Choices label="View" options={VIEWS} value={view} onChange={change} />
        <div className="plan-late">
          <span aria-hidden="true">Glass is {LATE} days late</span>
          <Switch small label={`Glass is ${LATE} days late`} on={late} onChange={setLate} />
        </div>
      </div>
      {view === 'Board' ? (
        <div className="plan-board">
          {COLUMNS.map((c) => (
            <section key={c} aria-label={c}>
              <p>{c}</p>
              <ul>{plan.filter((t) => t.status === c).map(item)}</ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="plan-rows" data-view={view}>
          <p className="plan-weeks" aria-hidden="true">
            {[1, 2, 3, 4].map((w) => (
              <span key={w}>
                <i>Week </i>
                {w}
              </span>
            ))}
          </p>
          <ul aria-label={view === 'List' ? 'The plan as a list' : 'The plan over four weeks'}>{plan.map(item)}</ul>
        </div>
      )}
      <p className="plan-foot" role="status">
        {late ? `Launch day moves ${LATER[5].start - PLAN[5].start} days. The rest is pushed only as far as it has to be.` : 'Launch day is on time.'}
      </p>
    </div>
  )
}
