import type { PROJECTS } from './content'

/* One line for each version, newest first. The full list is inside each app. A test compares the numbers with the apps. */

type Row = [number: string, date: string, what: string]
export const VERSIONS: Record<keyof typeof PROJECTS, { where: string; rows: Row[] }> = {
  daymark: {
    where: 'The full list is in Daymark, in the menu under your calendars. I numbered the first four afterwards, from the commit history.',
    rows: [
      ['0.4.1', '24 Dec 2026', 'A version history in the app.'],
      ['0.4.0', '24 Dec 2026', 'Days that never end when you swipe, dialogs that leave as smoothly as they arrive, and a bar for your thumb on phones. Very packed days stopped spilling into the next one.'],
      ['0.3.0', '23 Dec 2026', 'Quick add, search, time zones, reminders, agenda and year views, your own themes, and offline use.'],
      ['0.2.0', '22 Dec 2026', 'Dragging, the editor, undo, the month view, and calendars in and out.'],
      ['0.1.0', '22 Dec 2026', 'Day, 3-day and week views, with overlaps you can read and repeats that survive the clock change.'],
    ],
  },
  tideline: {
    where: 'The full list is in Tideline. Press the version number in the header, or open the menu on a phone.',
    rows: [
      ['0.5.1', '31 Dec 2026', 'The first line asks you to scroll up, then tells you what happened.'],
      ['0.5.0', '24 Dec 2026', 'Something to read before the code arrives, sooner first rows, and less to download.'],
      ['0.4.0', '22 Dec 2026', 'Layouts from phone to 4K, a chart that glides, and new colours.'],
      ['0.3.0', '22 Dec 2026', 'Open your own logs, without uploading them.'],
      ['0.2.0', '22 Dec 2026', 'The header stopped shaking, and “What is this?” explains the page.'],
      ['0.1.0', '22 Dec 2026', 'The live stream, pausing, the filter language, English and Arabic.'],
    ],
  },
  fieldnotes: {
    where: 'The full list is in Fieldnotes, under “What’s new” in the sidebar. I numbered 1.0.1 afterwards, from the commit history.',
    rows: [
      ['1.1.0', '24 Dec 2026', 'Opens on a finished lesson, keeps your place, and has one list for every shortcut.'],
      ['1.0.1', '23 Dec 2026', 'Two fixes: a rule no longer stopped after its first letter, and Undo brings back the last words.'],
      ['1.0.0', '22 Dec 2026', 'Lessons in five parts, the handbook, private words blacked out, everything by keyboard.'],
    ],
  },
  steadline: {
    where: 'The full list is in Steadline, under “What’s new” in the sidebar.',
    rows: [
      ['1.0.0', '28 Dec 2026', 'Every view as a package for your own app, and docs where each view works on its page.'],
      ['0.12.0', '28 Dec 2026', 'A calendar, and a workload that shows who has too much to do and lets you fix it there.'],
      ['0.11.0', '28 Dec 2026', 'A full Gantt: draw links between bars, compare with earlier dates, and set days off.'],
      ['0.10.0', '28 Dec 2026', 'Two views side by side, saved views, and a board with rows and limits.'],
      ['0.9.0', '28 Dec 2026', 'Asks before it deletes, switches views in one short movement, and has calmer panels for options and columns.'],
      ['0.8.0', '28 Dec 2026', 'Room to breathe: one head for every view, margins around the work, and names that lead each row.'],
      ['0.7.0', '28 Dec 2026', 'A new look for the list: it opens with what matters most, and one line for today runs down every row.'],
      ['0.6.0', '27 Dec 2026', 'Keeps your plan in the browser, marks what is at risk, and answers every press.'],
      ['0.5.0', '24 Dec 2026', 'The sidebar, a version history, and the name Steadline.'],
      ['0.4.0', '24 Dec 2026', 'The full list: edit in place, several sorts, filter suggestions, spreadsheets in and out, 50,000 items.'],
      ['0.3.0', '24 Dec 2026', 'A calmer look, and only the item you’re on moves.'],
      ['0.2.0', '24 Dec 2026', 'Keyboard, touch, folding screens, phone to 4K.'],
      ['0.1.0', '24 Dec 2026', 'One plan as a list, a board and a Gantt chart.'],
    ],
  },
}
