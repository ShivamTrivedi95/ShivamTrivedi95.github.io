import { useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { FADE, SETTLE } from '../lib/motion'
import { useInView, useStill } from '../lib/page'

/* A small Tideline. The stream is made up; the behaviour is the real one: rows never move while you read. */

type Row = { id: number; time: string; level: 'Info' | 'Warning' | 'Error'; service: string; ms: number; text: string }
const LINES: [Row['level'], string, number, string][] = [
  ['Info', 'search', 28, 'Search served from cache'],
  ['Info', 'auth', 33, 'Signed in'],
  ['Info', 'orders', 157, 'Order created'],
  ['Error', 'payments', 1336, 'Card provider timed out'],
  ['Info', 'worker', 73, 'Email handed over'],
  ['Info', 'orders', 34, 'Order read'],
  ['Warning', 'payments', 572, 'Refund queued for retry'],
  ['Info', 'worker', 830, 'Report built'],
  ['Info', 'payments', 178, 'Card charged'],
]
const KEEP = 48
const start = 14 * 3600_000 + 32 * 60_000
function row(id: number): Row {
  // Steps through the list unevenly, so it doesn't read as a loop.
  const [level, service, ms, text] = LINES[(id * 7 + ((id * id) >> 3)) % LINES.length]
  return { id, level, service, text, ms: ms + ((id * 37) % 23), time: new Date(start + id * 137).toISOString().slice(11, 23) }
}
const window_ = (last: number) => Array.from({ length: KEEP }, (_, i) => row(last - KEEP + 1 + i))

export function Stream() {
  const still = useStill()
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const inView = useInView(root)
  const [last, setLast] = useState(KEEP)
  // Undefined until someone chooses. Asking for less motion starts the stream frozen; Resume is one press away.
  const [choice, setSeen] = useState<number | null>()
  const seen = choice === undefined ? (still ? KEEP : null) : choice
  const paused = seen !== null
  const shown = seen ?? last

  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => setLast((l) => l + 1 + (l % 3)), 110)
    return () => clearInterval(t)
  }, [inView])

  useEffect(() => {
    if (!paused) list.current!.scrollTop = list.current!.scrollHeight
  }, [shown, paused])

  const onScroll = () => {
    const el = list.current!
    if (!paused && el.scrollHeight - el.clientHeight - el.scrollTop > 6) setSeen(last)
  }

  return (
    <div className="tide" ref={root}>
      <div className="tide-bar">
        <span className="tide-state" data-paused={paused || undefined}>
          {paused ? 'Paused' : 'Live'}
        </span>
        <button type="button" className="light button" data-lit={paused || undefined} onClick={() => setSeen(paused ? null : last)}>
          {paused ? 'Resume' : 'Pause'}
        </button>
      </div>
      <Tide run={inView && !paused} />
      <div className="tide-wrap">
        <div className="tide-list" ref={list} onScroll={onScroll} tabIndex={0} role="region" aria-label="Sample log. Scroll up to pause it.">
          {window_(shown).map((r) => (
            <div className="tide-row" data-level={r.level} key={r.id}>
              <span>{r.time}</span>
              <span>{r.level}</span>
              <span>{r.service}</span>
              <span>{r.ms.toLocaleString('en')} ms</span>
              <span>{r.text}</span>
            </div>
          ))}
        </div>
        <AnimatePresence>
          {paused && last > shown && (
            <m.div className="tide-pill" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 8, opacity: 0, transition: FADE }} transition={{ ...SETTLE, opacity: FADE }}>
              <button type="button" className="light button" data-lit onClick={() => setSeen(null)}>
                {(last - shown).toLocaleString('en')} new, jump to latest
              </button>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

const wave = (x: number, seed: number) =>
  0.5 + 0.22 * Math.sin(x * 0.9 + seed) + 0.14 * Math.sin(x * 2.1 + seed * 2.3) + 0.08 * Math.sin(x * 4.7 + seed)

/** The flowing timeline: three layered waves on a canvas, moving only while the stream is live and on screen. */
function Tide({ run }: { run: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const time = useRef(0)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    let frame = 0
    let before = 0
    const paint = () => {
      const { width: w, height: h } = canvas
      ctx.clearRect(0, 0, w, h)
      const layer = (base: number, scale: number, seed: number, edge: string, top: string, bottom: string) => {
        const fill = ctx.createLinearGradient(0, 0, 0, h)
        fill.addColorStop(0, top)
        fill.addColorStop(1, bottom)
        const line = new Path2D()
        for (let i = 0; i <= 120; i++) line.lineTo((i / 120) * w, h - h * (base + scale * wave((i / 120) * 7 + time.current * 0.35, seed)))
        const area = new Path2D(line)
        area.lineTo(w, h)
        area.lineTo(0, h)
        ctx.fillStyle = fill
        ctx.fill(area)
        ctx.strokeStyle = edge
        ctx.lineWidth = 1.5 * Math.min(2, devicePixelRatio)
        ctx.stroke(line)
      }
      layer(0.4, 0.55, 1, '#5c9aff', '#5c9aff5c', '#5c9aff00')
      layer(0.1, 0.24, 4, '#e0a33a', '#e0a33a66', '#e0a33a1a')
      layer(0.02, 0.14, 2.5, '#f0607a', '#f0607a80', '#f0607a26')
    }
    const size = new ResizeObserver(() => {
      const scale = Math.min(2, devicePixelRatio)
      canvas.width = canvas.clientWidth * scale
      canvas.height = canvas.clientHeight * scale
      paint()
    })
    size.observe(canvas)
    const tick = (now: number) => {
      time.current += before ? Math.min(50, now - before) / 1000 : 0
      before = now
      paint()
      frame = requestAnimationFrame(tick)
    }
    if (run) frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
    }
  }, [run])
  return <canvas className="tide-canvas" ref={ref} aria-hidden="true" />
}
