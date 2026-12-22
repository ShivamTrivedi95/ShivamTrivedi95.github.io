import { useEffect, useState } from 'react'
import { Choices, Hold, Slider, Switch } from './kit'

const VIEWS = ['Day', 'Week', 'Month'] as const
const LENGTH = 214
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** The material at work: four everyday panels, one rule. */
export function Afterlight() {
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(74)
  const [saved, setSaved] = useState(true)
  const [quiet, setQuiet] = useState(true)
  const [share, setShare] = useState(false)
  const [away, setAway] = useState(false)
  const [level, setLevel] = useState(68)
  const [view, setView] = useState<(typeof VIEWS)[number]>('Week')
  const [draft, setDraft] = useState('')

  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setTime((s) => (s >= LENGTH ? 0 : s + 1)), 1000)
    return () => clearInterval(t)
  }, [playing])

  return (
    <div className="board" data-room role="group" aria-label="Sample controls">
      <div className="light quiet tile player">
        <div>
          <b>Low tide</b>
          <span>A sample track, with no sound</span>
        </div>
        <Slider label="Position" value={Math.round((time / LENGTH) * 100)} onChange={(v) => setTime((v / 100) * LENGTH)} />
        <div className="player-row">
          <span>
            {clock(time)} of {clock(LENGTH)}
          </span>
          <button type="button" className="light button" aria-pressed={saved} onClick={() => setSaved(!saved)}>
            {saved ? 'Saved' : 'Save'}
          </button>
          <button type="button" className="light round" aria-pressed={playing} aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={playing ? 'M8 5.500v13M16 5.500v13' : 'M8.500 5.500v13l10-6.500z'} />
            </svg>
          </button>
        </div>
      </div>

      <div className="light quiet tile">
        <b>Focus</b>
        {(
          [
            ['Quiet notifications', quiet, setQuiet],
            ['Share my status', share, setShare],
            ['Reply that I’m away', away, setAway],
          ] as const
        ).map(([label, on, set]) => (
          <div className="setting" key={label}>
            <span aria-hidden="true">{label}</span>
            <Switch label={label} on={on} onChange={set} />
          </div>
        ))}
      </div>

      <div className="light quiet tile">
        <b>Display</b>
        <Slider label="Brightness" value={level} onChange={setLevel} />
        <Choices label="Calendar view" options={VIEWS} value={view} onChange={(v) => setView(v)} />
      </div>

      <div className="light quiet tile">
        <b>Message</b>
        <input className="light field" aria-label="Message" placeholder="Write something" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <div className="tile-end">
          <button type="button" className="light button" onClick={() => setDraft('')}>
            Clear
          </button>
          <Hold done="Sent" onDone={() => setDraft('')}>
            Hold to send
          </Hold>
        </div>
      </div>
    </div>
  )
}
