import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'

/* Components made of Afterlight. They hold behaviour and semantics; the material does the looks. */

type SwitchProps = { label: string; on: boolean; onChange(on: boolean): void; small?: boolean }
export function Switch({ label, on, onChange, small }: SwitchProps) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`light switch${small ? ' small' : ''}`} onClick={() => onChange(!on)}>
      <i />
    </button>
  )
}

type SliderProps = { label: string; value: number; onChange(value: number): void }
export function Slider({ label, value, onChange }: SliderProps) {
  // The handle is 14px wide, so the light ends just past the handle, which keeps its mark on the lit side.
  const end = `calc(14px + (100% - 14px) * ${value / 100})`
  return (
    <input
      type="range"
      className="light slider"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ '--value': end, '--level': value / 100 } as CSSProperties}
    />
  )
}

type ChoicesProps<T extends string> = { label: string; options: readonly T[]; value: T; onChange(value: T): void }
export function Choices<T extends string>({ label, options, value, onChange }: ChoicesProps<T>) {
  const root = useRef<HTMLFieldSetElement>(null)
  const pick = (next: T) => {
    // Light crosses over: it enters the new choice from the side the old one is on.
    const forward = options.indexOf(next) > options.indexOf(value)
    const el = root.current!.querySelectorAll<HTMLElement>('label')[options.indexOf(next)]
    el.style.setProperty('--x', forward ? '0px' : `${el.offsetWidth}px`)
    el.style.setProperty('--y', '50%')
    onChange(next)
  }
  return (
    <fieldset className="choices" ref={root}>
      <legend className="sr-only">{label}</legend>
      {options.map((o) => (
        <label key={o} className="light">
          <input type="radio" name={label} checked={o === value} onChange={() => pick(o)} />
          {o}
        </label>
      ))}
    </fieldset>
  )
}

type HoldProps = { children: string; done: string; onDone?(): void }
/** For actions worth a second thought: it fills while you hold, and acts when it is full. */
export function Hold({ children, done, onDone }: HoldProps) {
  const [state, setState] = useState<'idle' | 'charging' | 'done'>('idle')

  useEffect(() => {
    if (state === 'idle') return
    const t = setTimeout(
      () => {
        if (state === 'charging') onDone?.()
        setState(state === 'charging' ? 'done' : 'idle')
      },
      state === 'charging' ? 900 : 1800,
    )
    return () => clearTimeout(t)
  }, [state, onDone])

  const start = () => setState((s) => (s === 'idle' ? 'charging' : s))
  const stop = () => setState((s) => (s === 'charging' ? 'idle' : s))
  /** Keys hold too, so their built-in instant click has to go. */
  const key = (e: KeyboardEvent, act: () => void) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (!e.repeat) act()
  }

  return (
    <>
    <button
      type="button"
      className="light button hold"
      data-charging={state === 'charging' || undefined}
      data-lit={state === 'done' || undefined}
      onPointerDown={(e: PointerEvent) => !e.button && start()}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => key(e, start)}
      onKeyUp={(e) => key(e, stop)}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e: MouseEvent) => {
        // Screen readers and voice control click without holding. For them a click is the whole action.
        if (e.detail === 0) {
          onDone?.()
          setState('done')
        }
      }}
    >
      {state === 'done' ? done : children}
    </button>
    <span className="sr-only" role="status">
      {state === 'done' && done}
    </span>
    </>
  )
}
