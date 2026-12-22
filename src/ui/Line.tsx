import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { heightAt, modes, MODES, swing } from '../lib/string'

/*
  One line of light, held at both ends. Pull it and let go: it swings like a string, and for a moment
  you see where it has been, because light takes time to leave. Drawn only while something moves.
*/
const REST = 0.5
const OMEGA = 11
const ZETA = 0.11
const TRAIL = 14

export function Line() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const halo = useRef<HTMLCanvasElement>(null)
  const engine = useRef<{ grab(x: number, y: number): void; letGo(): void } | null>(null)
  const [pulled, setPulled] = useState(false)

  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')!
    // The glow is a small canvas blurred by CSS: smooth, and cheaper than painting a falloff.
    const soft = halo.current!
    const softCtx = soft.getContext('2d')!
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    let w = 1
    let h = 1
    let frame = 0
    let shape = modes(0.6)
    let pull = 0
    let freed = 0
    let from = 0
    let wave: number[] = new Array(MODES).fill(0)
    let trail: number[][] = []
    let core = ''
    let glow = ''
    let last = 0

    const trace = (b: number[]) => {
      const path = new Path2D()
      const steps = 96
      for (let i = 0; i <= steps; i++) path.lineTo((i / steps) * w, h * REST + heightAt(b, i / steps))
      return path
    }
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.lineJoin = 'round'
      trail.forEach((b, i) => {
        ctx.strokeStyle = `rgb(${core} / ${(0.16 * ((i + 1) / trail.length) ** 2).toFixed(3)})`
        ctx.lineWidth = 1.2
        ctx.stroke(trace(b))
      })
      const path = trace(wave)
      const energy = Math.min(1, Math.abs(pull) / 110)
      softCtx.clearRect(0, 0, w, h)
      softCtx.strokeStyle = `rgb(${glow} / ${(0.5 + energy * 0.4).toFixed(3)})`
      softCtx.lineWidth = 16
      softCtx.stroke(path)
      ctx.strokeStyle = `rgb(${core})`
      ctx.lineWidth = 1.75
      ctx.stroke(path)
    }
    const tick = (now: number) => {
      frame = 0
      const before = wave
      if (freed) {
        const t = Math.max(0, now - freed) / 1000
        const left = Math.exp(-OMEGA * ZETA * t)
        pull = from * left
        if (Math.abs(pull) < 0.15 || still.matches) {
          freed = pull = 0
          wave = new Array(MODES).fill(0)
        } else wave = swing(shape, t, OMEGA, ZETA).map((v) => v * from)
      } else wave = shape.map((v) => v * pull)
      // A trail entry every 1/60 s, so a faster screen doesn't get a shorter trail.
      if (now - last > 15) {
        last = now
        if (!still.matches && freed) trail.push(before)
        if (trail.length > TRAIL || !freed) trail.shift()
      }
      draw()
      if (freed || trail.length) ask()
    }
    const ask = () => {
      frame ||= requestAnimationFrame(tick)
    }

    const colours = () => {
      const s = getComputedStyle(el)
      core = s.getPropertyValue('--line').trim()
      glow = s.getPropertyValue('--line-glow').trim()
      draw()
    }
    const sizes = new ResizeObserver(() => {
      const scale = Math.min(2, devicePixelRatio)
      w = el.clientWidth
      h = el.clientHeight
      el.width = Math.round(w * scale)
      el.height = Math.round(h * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      soft.width = Math.round(w / 2)
      soft.height = Math.round(h / 2)
      softCtx.setTransform(0.5, 0, 0, 0.5, 0, 0)
      draw()
    })
    colours()
    sizes.observe(el)
    const theme = new MutationObserver(colours)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    engine.current = {
      grab(x, y) {
        const r = el.getBoundingClientRect()
        const max = h * 0.42
        // Harder to pull the further it goes.
        pull = max * Math.tanh((y - r.top - h * REST) / max)
        shape = modes(Math.min(0.94, Math.max(0.06, (x - r.left) / w)))
        freed = 0
        ask()
      },
      letGo() {
        from = pull
        freed = performance.now()
        ask()
      },
    }
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      theme.disconnect()
    }
  }, [])

  return (
    <div className="line" aria-hidden="true">
      <canvas ref={halo} className="line-halo" />
      <canvas ref={canvas} />
      <div
        className="line-grip"
        data-testid="line"
        onPointerDown={(e: PointerEvent) => {
          if (e.button) return
          e.currentTarget.setPointerCapture(e.pointerId)
          engine.current?.grab(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && engine.current?.grab(e.clientX, e.clientY)}
        onLostPointerCapture={() => {
          engine.current?.letGo()
          setPulled(true)
        }}
      />
      <p data-gone={pulled || undefined}>Pull the line</p>
    </div>
  )
}
