/*
  Made-up calendars to try in Daymark, from a quiet week to 5,000 events in a month. They're written when you
  download them, so the events always land on the week or month you're in. The same day gives the same file.
  Times carry no zone unless the zone is the point, so 9:00 is 9:00 wherever you open it.
*/

type Item = {
  title: string
  /** Days from the file's first day, and minutes from midnight. No `from` means all day. */
  day: number
  from?: number
  length?: number
  where?: string
  notes?: string
  /** Lines the format already defines, such as RRULE. */
  extra?: string[]
  zone?: string
  /** Shares its identity with another event: one repeat of it, moved. */
  id?: string
}

export type SampleId = 'quiet-week' | 'team-month' | 'conference-week' | 'festival-month' | 'awkward-week'

const DAY = 86_400_000
const pad = (n: number) => String(n).padStart(2, '0')
const dateOf = (ms: number) => new Date(ms).toISOString().slice(0, 10).replaceAll('-', '')
const at = (h: number, m = 0) => h * 60 + m

/** Dates are plain days here, kept as midnight UTC, so the reader's own zone can't shift them. */
const today = (now: Date) => Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
function monday(now: Date): number {
  const t = today(now)
  const weekday = (new Date(t).getUTCDay() + 6) % 7
  // Where weeks start on Sunday, that Sunday already belongs to the week ahead.
  return t - weekday * DAY + (weekday === 6 && sundayFirst() ? 7 * DAY : 0)
}
function sundayFirst() {
  try {
    const loc = new Intl.Locale(navigator.language) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } }
    return (loc.getWeekInfo?.() ?? loc.weekInfo)?.firstDay === 7
  } catch {
    return false
  }
}
const firstOfMonth = (now: Date) => Date.UTC(now.getFullYear(), now.getMonth(), 1)
const daysInMonth = (now: Date) => new Date(Date.UTC(now.getFullYear(), now.getMonth() + 1, 0)).getUTCDate()

/** The same numbers every time, so everyone tests the same calendar. */
function dice(seed: number) {
  const next = () => ((seed = (seed * 1664525 + 1013904223) % 2 ** 32) / 2 ** 32)
  return { next, pick: <T,>(from: readonly T[]) => from[Math.floor(next() * from.length)] }
}

/* ---- The calendars */

const quiet = (): Item[] => [
  { title: 'Plan the week', day: 0, from: at(9), length: 30 },
  { title: 'Call with Maya about the logo', day: 0, from: at(11), length: 45, notes: 'Two directions to show. Ask which one she would put on a van.' },
  { title: 'Yoga', day: 0, from: at(18, 30), length: 60, where: 'Studio on the corner' },
  { title: 'Sketch the bakery menu', day: 1, from: at(9, 30), length: 150 },
  { title: 'Lunch with Sam', day: 1, from: at(13), length: 60, where: 'The noodle place' },
  { title: 'Dentist', day: 2, from: at(10), length: 40, where: '12 Mill Lane' },
  { title: 'Bakery: show the menu', day: 2, from: at(15), length: 60, where: 'Video call' },
  { title: 'Water the plants', day: 2, from: at(18), length: 10, extra: ['RRULE:FREQ=WEEKLY'] },
  { title: 'Finish the bakery menu', day: 3, from: at(9), length: 180 },
  { title: 'Print shop closes early', day: 3, from: at(16), length: 15 },
  { title: 'Send invoices', day: 4, from: at(9, 30), length: 30 },
  { title: 'Portfolio photos', day: 4, from: at(11), length: 120, where: 'Kitchen table, near the window' },
  { title: 'Dinner at Priya’s', day: 4, from: at(19), length: 150, notes: 'Bring dessert.' },
  { title: 'Farmers’ market', day: 5, from: at(9), length: 90 },
  { title: 'Mum’s birthday', day: 6 },
]

const TEAM = ['Alex', 'Priya', 'Sam', 'Noor', 'Mateo', 'Yuki', 'Ines', 'Tom']
const FEATURES = ['search', 'onboarding', 'offline mode', 'the editor', 'notifications', 'sharing', 'the photo picker', 'dark mode']
function team(): Item[] {
  const { pick, next } = dice(7)
  const items: Item[] = [
    { title: 'Standup', day: 0, from: at(9, 30), length: 15, extra: ['RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;COUNT=20'] },
    { title: 'Team lunch', day: 3, from: at(12, 30), length: 60, where: 'Canteen', extra: ['RRULE:FREQ=WEEKLY;COUNT=4'] },
    { title: 'Release week', day: 14 },
    { title: 'Noor away', day: 7, length: 5 },
    { title: 'Team offsite', day: 23, length: 2, where: 'The lake house' },
  ]
  for (let week = 0; week < 4; week++) {
    for (let d = 0; d < 5; d++) {
      const day = week * 7 + d
      const [a, b, c, e] = [0, 2, 4, 6].map((n) => TEAM[(n + day) % TEAM.length])
      items.push(
        { title: `1:1 with ${a}`, day, from: at(10), length: 30 },
        { title: `Review: ${pick(FEATURES)}`, day, from: at(10, 30), length: pick([30, 45, 60]), where: pick(['Room 1', 'Room 2', 'Video call']) },
        { title: `Pairing with ${b} on ${pick(FEATURES)}`, day, from: at(11, 15), length: 75 },
        { title: 'Focus time', day, from: at(13, 30), length: pick([90, 120, 150]), extra: ['TRANSP:TRANSPARENT'] },
        { title: `Design chat: ${pick(FEATURES)}`, day, from: at(14), length: 45, where: 'Big table' },
        { title: `Interview: ${pick(['frontend engineer', 'designer', 'product manager'])}`, day, from: at(14, 30), length: 60, notes: `With ${c}. Leave ten minutes for their questions.` },
        { title: `Bug triage`, day, from: at(16), length: 30 },
        { title: `Catch up with ${e}`, day, from: at(16), length: 30, extra: next() < 0.4 ? ['STATUS:TENTATIVE'] : [] },
        { title: pick(['Reply to messages', 'Write up decisions', 'Update the plan']), day, from: at(17), length: 30 },
        { title: pick(['Gym', 'Pick up the kids', 'Run by the river', 'Cook dinner', 'Spanish class']), day, from: at(18), length: 60 },
      )
    }
    items.push(
      { title: 'Football practice', day: week * 7 + 5, from: at(10), length: 90, where: 'North field' },
      { title: pick(['Brunch with Lena', 'Museum', 'Fix the bike']), day: week * 7 + 5, from: at(13), length: 120 },
      { title: 'Call home', day: week * 7 + 6, from: at(17), length: 45 },
    )
  }
  return items
}

const TOPICS = ['coral reefs', 'black holes', 'sleep', 'soil', 'birdsong', 'volcanoes', 'memory', 'sea ice', 'fungi', 'batteries', 'dark matter', 'bees', 'ancient DNA', 'earthquakes', 'city heat', 'the deep ocean', 'glaciers', 'protein folding']
const ANGLES = ['What we got wrong about', 'New ways to measure', 'A field guide to', 'Ten years of', 'Open data on', 'The mathematics of', 'Listening to', 'What satellites see in', 'Teaching children about', 'The future of']
const KINDS = ['Workshop', 'Panel', 'Poster', 'Demo', 'Lightning talk', 'Q&A']
/** 2,000 sessions in seven days: 50 rooms, all running at once. */
function conference(): Item[] {
  const { pick, next } = dice(42)
  const items: Item[] = [
    { title: 'World Science Week', day: 0, length: 7, where: 'Harbour Halls' },
    ...Array.from({ length: 7 }, (_, day): Item => ({ title: `Opening talk, day ${day + 1}: ${TOPICS[day]}`, day, from: at(9), length: 45, where: 'Main hall' })),
  ]
  while (items.length < 2000) {
    const topic = pick(TOPICS)
    items.push({
      title: next() < 0.5 ? `${pick(ANGLES)} ${topic}` : `${pick(KINDS)}: ${topic}`,
      day: Math.floor(next() * 7),
      from: at(8) + Math.floor(next() * 48) * 15,
      length: pick([15, 30, 30, 45, 60, 60, 90, 120]),
      where: `Room ${1 + Math.floor(next() * 50)}`,
    })
  }
  return items
}

const FILM_A = ['The Last', 'A Quiet', 'Paper', 'Northern', 'Seven', 'The Glass', 'Summer', 'Borrowed', 'Midnight', 'The Other', 'Salt and', 'Small']
const FILM_B = ['Lighthouse', 'Orchard', 'Letters', 'Harbour', 'Winter', 'Kitchen', 'Train', 'Garden', 'Telephone', 'River', 'Carnival', 'Moon']
/** 5,000 screenings and events across one month, with more at the weekends. */
function festival(now: Date): Item[] {
  const { pick, next } = dice(2027)
  const first = firstOfMonth(now)
  const days = Array.from({ length: daysInMonth(now) }, (_, d) => d).flatMap((d) => ([0, 5, 6].includes(new Date(first + d * DAY).getUTCDay()) ? [d, d, d] : [d, d]))
  const items: Item[] = [{ title: 'Lantern Film Festival', day: 0, length: daysInMonth(now), where: 'All over town' }]
  while (items.length < 5000) {
    const film = `${pick(FILM_A)} ${pick(FILM_B)}`
    const roll = next()
    const [title, length] =
      roll < 0.7 ? [film, pick([85, 95, 105, 120, 140])] : roll < 0.85 ? [`Meet the makers: ${film}`, 30] : roll < 0.95 ? [`Short films, set ${1 + Math.floor(next() * 40)}`, 60] : [`Volunteers: open screen ${1 + Math.floor(next() * 40)}`, 15]
    items.push({ title, length, day: pick(days), from: at(10) + Math.floor(next() * 50) * 15, where: `Screen ${1 + Math.floor(next() * 40)}` })
  }
  return items
}

/** Few events, each one something calendars get wrong. */
const awkward = (start: number): Item[] => {
  const wall = (day: number, min: number) => `${dateOf(start + day * DAY)}T${pad(Math.floor(min / 60))}${pad(min % 60)}00`
  return [
    { title: 'Same start: planning', day: 0, from: at(10), length: 60 },
    { title: 'Same start: budget', day: 0, from: at(10), length: 60 },
    { title: 'Same start: a quick question', day: 0, from: at(10), length: 15 },
    { title: 'Starts later, sits on top', day: 0, from: at(10, 45), length: 90 },
    { title: 'Five-minute reminder', day: 0, from: at(14), length: 5 },
    { title: 'Starts right after the reminder', day: 0, from: at(14, 5), length: 55 },
    { title: 'A moment with no length at all', day: 0, from: at(16), length: 0 },
    { title: 'Runs past midnight', day: 1, from: at(23), length: 150 },
    { title: '9:30 in London, wherever you are', day: 1, from: at(9, 30), length: 30, zone: 'Europe/London', extra: ['RRULE:FREQ=WEEKLY'], notes: 'Stays at 9:30 in London when the clocks change.' },
    { title: 'Late call with San Francisco', day: 1, from: at(16), length: 45, zone: 'America/Los_Angeles' },
    { title: 'Half-hour time zone: tea in Mumbai', day: 2, from: at(17), length: 30, zone: 'Asia/Kolkata' },
    { title: 'Daily check, moved on Thursday, skipped on Friday', day: 0, from: at(8, 30), length: 15, id: 'daily', extra: ['RRULE:FREQ=DAILY;COUNT=7', `EXDATE:${wall(4, at(8, 30))}`] },
    { title: 'Daily check (moved to 12:15)', day: 3, from: at(12, 15), length: 15, id: 'daily', extra: [`RECURRENCE-ID:${wall(3, at(8, 30))}`] },
    { title: 'Last Friday of every month', day: 4, from: at(15), length: 60, extra: ['RRULE:FREQ=MONTHLY;BYDAY=-1FR'] },
    { title: 'A trip that crosses the weekend', day: 4, length: 5 },
    { title: 'All day, on the same days as the trip', day: 5, length: 2 },
    { title: 'Third all-day event', day: 5 },
    { title: 'Fourth all-day event', day: 5 },
    { title: 'Maybe', day: 3, from: at(14), length: 60, extra: ['STATUS:TENTATIVE'] },
    { title: 'Cancelled', day: 3, from: at(15, 30), length: 60, extra: ['STATUS:CANCELLED'] },
    { title: 'Free, not busy', day: 3, from: at(17), length: 60, extra: ['TRANSP:TRANSPARENT'] },
    { title: 'A very long title that keeps going, because somebody pasted the whole agenda into it, and nobody ever went back to shorten it', day: 2, from: at(11), length: 30 },
    { title: 'Commas, semicolons; and a back\\slash', day: 2, from: at(13), length: 45, notes: 'First line\nSecond line' },
    { title: 'اجتماع الفريق', day: 2, from: at(14, 30), length: 45, where: 'غرفة ٣' },
    { title: 'परिवार के साथ खाना', day: 5, from: at(13), length: 90 },
    { title: '写真を撮る 📷', day: 6, from: at(11), length: 60 },
    { title: 'Up before everyone', day: 6, from: at(4, 30), length: 45 },
  ]
}

/* ---- Writing the file */

const text = (s: string) => s.replace(/[\\;,]/g, '\\$&').replaceAll('\n', '\\n')

/** The format allows 75 bytes a line. A longer one goes on after a line break and a space. */
function fold(line: string): string {
  if (line.length < 25) return line
  const bytes = new TextEncoder()
  let out = ''
  let used = 0
  for (const ch of line) {
    const size = bytes.encode(ch).length
    if (used + size > 75) {
      out += '\r\n '
      used = 1
    }
    out += ch
    used += size
  }
  return out
}

const BUILD: Record<SampleId, { name: string; start: (now: Date) => number; items: (start: number, now: Date) => Item[] }> = {
  'quiet-week': { name: 'A quiet week', start: monday, items: quiet },
  'team-month': { name: 'Four weeks leading a team', start: monday, items: team },
  'conference-week': { name: 'World Science Week', start: monday, items: conference },
  'festival-month': { name: 'Lantern Film Festival', start: firstOfMonth, items: (_, now) => festival(now) },
  'awkward-week': { name: 'The awkward week', start: monday, items: awkward },
}

export function sampleIcs(id: SampleId, now = new Date()): string {
  const { name, start: from, items } = BUILD[id]
  const start = from(now)
  const stamp = `${dateOf(today(now))}T000000Z`
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Shivam Trivedi//Sample calendars//EN', 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${name}`]
  items(start, now).forEach((e, i) => {
    const when = (min: number) => {
      const day = start + (e.day + Math.floor(min / 1440)) * DAY
      return `${dateOf(day)}T${pad(Math.floor((min % 1440) / 60))}${pad(min % 60)}00`
    }
    const zone = e.zone ? `;TZID=${e.zone}` : ''
    out.push(
      'BEGIN:VEVENT',
      // The date is part of it, so next month's download isn't mistaken for this one's.
      `UID:${id}-${dateOf(start)}-${e.id ?? i}@samples`,
      `DTSTAMP:${stamp}`,
      ...(e.from === undefined
        ? [`DTSTART;VALUE=DATE:${dateOf(start + e.day * DAY)}`, `DTEND;VALUE=DATE:${dateOf(start + (e.day + (e.length ?? 1)) * DAY)}`]
        : [`DTSTART${zone}:${when(e.from)}`, `DTEND${zone}:${when(e.from + (e.length ?? 30))}`]),
      `SUMMARY:${text(e.title)}`,
      ...(e.where ? [`LOCATION:${text(e.where)}`] : []),
      ...(e.notes ? [`DESCRIPTION:${text(e.notes)}`] : []),
      ...(e.extra ?? []),
      'END:VEVENT',
    )
  })
  out.push('END:VCALENDAR')
  return out.map(fold).join('\r\n') + '\r\n'
}

export const SAMPLE_IDS = Object.keys(BUILD) as SampleId[]
