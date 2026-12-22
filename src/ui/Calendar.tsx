import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import * as m from 'motion/react-m'
import { layoutDay } from '../lib/layout'
import { SETTLE } from '../lib/motion'
import { useWidth } from '../lib/page'
import { Switch } from './kit'

/* A small Daymark: the same overlap layout as the real one, on the days that fit. */

type Event = { id: string; title: string; day: number; start: number; length: number; tint: string }
const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
const CALENDARS = [
  ['blue', 'Work'],
  ['green', 'Personal'],
  ['pink', 'Family'],
]
const OPEN = 9 * 60
const CLOSE = 17 * 60
const SNAP = 15

const FIRST: Event[] = [
  { id: 'a', title: 'Design review', day: 0, start: 570, length: 90, tint: 'blue' },
  { id: 'b', title: 'Lunch with Sam', day: 0, start: 750, length: 60, tint: 'pink' },
  { id: 'c', title: 'Focus time', day: 1, start: 600, length: 180, tint: 'blue' },
  { id: 'd', title: 'Call home', day: 1, start: 660, length: 45, tint: 'green' },
  { id: 'e', title: 'Drag me', day: 1, start: 840, length: 90, tint: 'blue' },
  { id: 'f', title: 'Ship it', day: 2, start: 630, length: 60, tint: 'blue' },
  { id: 'g', title: 'Long walk', day: 2, start: 870, length: 90, tint: 'green' },
  { id: 'h', title: 'Pairing', day: 3, start: 570, length: 120, tint: 'blue' },
  { id: 'i', title: 'School play', day: 3, start: 840, length: 75, tint: 'pink' },
  { id: 'j', title: 'Demo day', day: 4, start: 660, length: 90, tint: 'blue' },
  { id: 'k', title: 'Pack for the trip', day: 4, start: 900, length: 60, tint: 'green' },
]

const clock = (min: number) => `${((Math.floor(min / 60) + 11) % 12) + 1}:${String(min % 60).padStart(2, '0')}`
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const said = (e: Event) => `${e.title} ${clock(e.start)} – ${clock(e.start + e.length)}, ${WEEK[e.day]}`

export function Calendar() {
  const grid = useRef<HTMLDivElement>(null)
  const width = useWidth(grid, 640)
  const DAYS = width < 560 ? WEEK.slice(0, 3) : WEEK
  const [off, setOff] = useState<string[]>([])
  const [all, setEvents] = useState(FIRST)
  const events = all.filter((e) => e.day < DAYS.length && !off.includes(e.tint))
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number; from: Event } | null>(null)
  const [news, setNews] = useState('')
  // A new width is not a move, so events jump to it. Only what you do to them is animated.
  const [placed, setPlaced] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setPlaced(width))
    return () => clearTimeout(t)
  }, [width])
  const motion = placed === width ? SETTLE : ({ duration: 0 } as const)
  const origin = useRef({ x: 0, y: 0 })
  const col = width / DAYS.length
  // Hours grow with the calendar, so it keeps its shape on a 4K screen.
  const hour = clamp(width / 14, 56, 96)
  const px = hour / 60

  const move = (id: string, day: number, start: number) =>
    setEvents((all) =>
      all.map((e) => (e.id === id ? { ...e, day: clamp(day, 0, DAYS.length - 1), start: clamp(start, OPEN, CLOSE - e.length) } : e)),
    )

  const boxes = new Map<string, { x: number; y: number; w: number; h: number; z: number }>()
  DAYS.forEach((_, day) => {
    const inDay = events.filter((e) => e.day === day).map((e) => ({ key: e.id, top: e.start, bottom: e.start + e.length }))
    for (const p of layoutDay(inDay, 30)) {
      const indent = p.level * 16
      const w = (col - 8 - indent) / p.count
      const x = day * col + 4 + indent + p.index * w
      boxes.set(p.key, { x, y: (p.top - OPEN) * px, w: w - 2, h: (p.bottom - p.top) * px - 2, z: p.z })
    }
  })

  const down = (e: PointerEvent, ev: Event) => {
    if (e.button) return
    e.currentTarget.setPointerCapture(e.pointerId)
    origin.current = { x: e.clientX, y: e.clientY }
    setDrag({ id: ev.id, dx: 0, dy: 0, from: ev })
  }
  const dragging = (e: PointerEvent) => {
    if (!drag) return
    const dx = e.clientX - origin.current.x
    const dy = e.clientY - origin.current.y
    setDrag({ ...drag, dx, dy })
    move(drag.id, drag.from.day + Math.round(dx / col), drag.from.start + Math.round(dy / px / SNAP) * SNAP)
  }
  const keys = (e: KeyboardEvent, ev: Event) => {
    if (e.key === 'Escape' && drag) {
      move(drag.id, drag.from.day, drag.from.start)
      return setDrag(null)
    }
    const step = { ArrowUp: [0, -SNAP], ArrowDown: [0, SNAP], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]
    if (!step) return
    e.preventDefault()
    const next = { ...ev, day: clamp(ev.day + step[0], 0, DAYS.length - 1), start: clamp(ev.start + step[1], OPEN, CLOSE - ev.length) }
    move(ev.id, next.day, next.start)
    setNews(said(next))
  }

  return (
    <div className="cal">
      <div className="cal-side" data-room>
        <b>Calendars</b>
        {CALENDARS.map(([tint, name]) => (
          <div key={tint} data-tint={tint}>
            <span aria-hidden="true">{name}</span>
            <Switch small label={name} on={!off.includes(tint)} onChange={(on) => setOff((o) => (on ? o.filter((t) => t !== tint) : [...o, tint]))} />
          </div>
        ))}
      </div>
      <div className="cal-main">
      <div className="cal-days" style={{ gridTemplateColumns: `repeat(${DAYS.length}, 1fr)` }} aria-hidden="true">
        {DAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="cal-body" style={{ height: ((CLOSE - OPEN) / 60) * hour }}>
        <div className="cal-hours" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} style={{ top: (i + 1) * hour }}>
              {clock(OPEN + (i + 1) * 60)}
            </span>
          ))}
        </div>
        <div className="cal-grid" ref={grid} style={{ backgroundSize: `${col}px ${hour}px` }} role="group" aria-label="Sample calendar. Move an event with the arrow keys.">
          {events.map((ev) => {
            const box = boxes.get(ev.id)!
            const held = drag?.id === ev.id
            const day = drag ? drag.from.day : 0
            const heldBox = held && {
              x: day * col + 4 + drag.dx,
              y: (drag.from.start - OPEN) * px + drag.dy,
              width: col - 10,
            }
            return (
              <div key={ev.id}>
                {held && (
                  <div className="cal-slot" style={{ transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h }} />
                )}
                <m.button
                  type="button"
                  className="cal-event"
                  data-tint={ev.tint}
                  data-held={held || undefined}
                  style={{ zIndex: held ? 50 : box.z + 1, height: box.h }}
                  initial={false}
                  animate={heldBox ? { ...heldBox, scale: 1.015 } : { x: box.x, y: box.y, width: box.w, scale: 1 }}
                  transition={held ? { ...SETTLE, x: { duration: 0 }, y: { duration: 0 } } : motion}
                  onPointerDown={(e) => down(e, ev)}
                  onPointerMove={dragging}
                  onLostPointerCapture={() => setDrag(null)}
                  onKeyDown={(e) => keys(e, ev)}
                >
                  <b>{ev.title}</b>
                  <span className={ev.length < 60 ? 'sr-only' : undefined}>{`${clock(ev.start)} – ${clock(ev.start + ev.length)}`}</span>
                  <span className="sr-only">{WEEK[ev.day]}</span>
                </m.button>
              </div>
            )
          })}
        </div>
      </div>
      </div>
      <p className="sr-only" role="status">
        {news}
      </p>
    </div>
  )
}
