import { PROJECTS } from '../content'
import { Calendar } from './Calendar'
import { Samples } from './Samples'
import { Code, Source, Story, Table } from './Story'

/**
 * Describes the published version, last checked against Daymark 2e7025d (24 December 2026).
 * Numbers come from Daymark's README and its `npm run perf`.
 */
export function DaymarkStory() {
  return (
    <Story
      id="daymark"
      title="Everyone knows when a calendar feels wrong."
      intro="A calendar looks like a grid with boxes on it. Then two meetings overlap, the clocks change, and someone swipes through a month in two seconds. This is how Daymark handles those, and where it still falls short."
      demo={<Calendar />}
      note="A small working version, using the same layout code as the real one. Drag an event onto another."
    >
      <section>
        <h2>Making room</h2>
        <p>
          The simple answer to overlapping events is to split the column into equal strips. It’s correct, and it’s hard to read: three
          meetings become three slivers with a few letters in each.
        </p>
        <p>
          Daymark asks one question first. Did these events start together? If they began within 30 minutes of each other, they sit side
          by side, because neither came first. If one starts later, it’s laid on top of the earlier one and pushed in a little. The
          earlier title is at its top, so you can still read it, and the later event gets nearly the full width.
        </p>
        <p>
          Very short events have their own trap. A five-minute reminder is drawn 20 minutes tall, so that you can see it. The layout has
          to use that drawn height too, or the reminder would cover whatever starts right after it.{' '}
          <Source id="daymark" file="src/engine/layout.ts" />
        </p>
      </section>

      <section>
        <h2>Days without end</h2>
        <p>
          Swiping used to turn a page: one week left and the next arrived. Now the days sit side by side in one long row, and you scroll
          along it. The browser does the moving, so it follows your finger and keeps its momentum, then settles on a day, a week or a
          month.
        </p>
        <p>
          Only the days you can see and their neighbours are drawn. When you stop, the next ones are drawn in the background, with their
          events in place, so there is something real on both sides before you swipe again. Those neighbours are kept out of reach of the
          keyboard and screen readers until they come into view.
        </p>
        <p>
          The hard part is that a fast swipe can be days ahead of what React has drawn. If the page then “corrects” the position, it pulls
          the calendar back from under your finger. So Daymark remembers which positions the scroll itself reported, and never treats one
          of those as an instruction to move. <Source id="daymark" file="src/ui/pager.ts" />
        </p>
      </section>

      <section>
        <h2>Monday at 9:30 stays at 9:30</h2>
        <p>
          Say you have a meeting every Monday at 9:30 in London. In winter that is 9:30 in universal time. Store that moment and add
          seven days each week, and when the clocks go forward in spring your meeting moves to 10:30.
        </p>
        <p>
          So Daymark works out repeats on the wall clock, in the event’s own time zone. Only then does it turn each date and time into a
          real moment:
        </p>
        <ol className="story-path">
          <li>
            <b>Rule</b>
            <span>Every Monday, 9:30, London</span>
          </li>
          <li>
            <b>Wall clock</b>
            <span>22 March 9:30, 29 March 9:30</span>
          </li>
          <li>
            <b>Real moment</b>
            <span>9:30 universal time, then 8:30</span>
          </li>
        </ol>
        <p>
          The end of a rule needs the same care. Files often write it in universal time while the start is local. Compare the two as
          they are and the last repeat can go missing, or an extra one can appear.{' '}
          <Source id="daymark" file="src/engine/recurrence.ts" />
        </p>
      </section>

      <section>
        <h2>Other people’s files</h2>
        <p>
          Calendar files have a standard, and every app reads it a little differently. Outlook writes Windows names for time zones, such
          as “W. Europe Standard Time”, that the browser doesn’t know. A moved meeting arrives as a second event that has to replace one
          repeat of the first.
        </p>
        <p>
          The tests import a file in the style of each app, export it, import it again and check that nothing was lost. Those files are
          imitations. Testing with real exports from each app is still on my list.{' '}
          <Source id="daymark" file="tests/ics.test.ts" />
        </p>
      </section>

      <section>
        <h2>One door for every change</h2>
        <p>
          Undo is easy to add to one action and hard to add to all of them. Dragging an event changes one row. Deleting a calendar can
          change hundreds.
        </p>
        <p>In Daymark every change goes through the same function. It reads the old rows, writes the new ones and keeps both:</p>
        <Code from="mutations.ts">{`await restore(database, after)
undoStack.push({ label, before, after })`}</Code>
        <p>
          Undo writes the old rows back. It doesn’t need to know whether you dragged, deleted or imported something. The cost is memory,
          so it remembers the last 100 steps, and closing the tab forgets them.{' '}
          <Source id="daymark" file="src/data/mutations.ts" />
        </p>
      </section>

      <section>
        <h2>Colours that stay readable</h2>
        <p>
          A whole theme is generated from two colours, an accent and a neutral. Each text colour is checked against what it sits on. If
          the contrast is too low, its lightness moves until it passes, and the hue stays. You still get the colour you picked, just a
          little lighter or darker, and the theme editor tells you when that happened.{' '}
          <Source id="daymark" file="src/theme/engine.ts" />
        </p>
      </section>

      <section>
        <h2>Leaving as carefully as arriving</h2>
        <p>
          Animating something in is easy. When it closes, React removes it at once, so there is nothing left to animate. Daymark keeps a
          closed dialog on the page until it has finished leaving. The movement is plain CSS, and React Aria waits for it to end.
        </p>
        <p>
          The same dialog is a card on a wide screen and a sheet on a phone. Pull the sheet down by its handle, or flick it, and it closes.
          On Android the back button closes what’s open instead of leaving the calendar.{' '}
          <Source id="daymark" file="src/ui/Popup.tsx" />
        </p>
      </section>

      <section>
        <h2>When an update lands while you’re using it</h2>
        <p>
          Dialogs and extra views load the first time you need them. Publishing a new version removes the old version’s files, so a page
          opened a minute earlier could ask for a part that no longer exists. That one missing file could take the whole page down.
        </p>
        <p>
          Now the missing part keeps waiting while Daymark looks for the new version. Once all its files are there, the page reloads. It
          won’t do that while you’re typing, dragging, in a dialog, or still have an Undo button on screen:
        </p>
        <Code from="part.ts">{`while (busy()) await sleep(250)
location.reload()`}</Code>
        <p>
          <Source id="daymark" file="src/lib/part.ts" />
        </p>
      </section>

      <section>
        <h2>The week with 2,000 events</h2>
        <p>
          A busy real week has 50 to 150 events. I test with 2,000 to see what breaks. In the first version, changing weeks froze the
          screen for up to 880 ms. Now nothing holds it up for more than 50 ms.
        </p>
        <p>
          Each day is laid out once and remembered, so moving along only works out the days that are new. A packed day first draws the 18
          events nearest to where you’re looking. The rest wait until the sliding stops, then arrive 30 at a time, one day per frame.
        </p>
        <Table
          caption="Chrome, 1440 × 900, production build, Intel Core i7-1355U."
          head={['Week with', 'Changing weeks', 'Slowest answer when switching views']}
          rows={[
            ['300 events', '60 fps', '32 to 48 ms'],
            ['2,000 events', '58 to 60 fps', '32 to 168 ms'],
          ]}
        />
        <p>
          Scrolling through the hours stays at 60 fps in both. My target for an answer is 50 ms, so switching views with 2,000 events still
          misses it on some runs. With the processor slowed four times, even 300 events go over, at up to 200 ms.{' '}
          <Source id="daymark" file="src/ui/WeekGrid.tsx" />
        </p>
      </section>

      <Samples />

      <section>
        <h2>A week you can take with you</h2>
        <p>
          The week view doesn’t know where events are kept. It’s given them, and it reports what someone did to them. That’s why other
          projects can install it as a React component. It’s the same file Daymark draws its own week with, not a copy.{' '}
          <a href={`${PROJECTS.daymark.live}docs/`}>Read the guide</a>
        </p>
      </section>

      <section>
        <h2>What I left out</h2>
        <ul>
          <li>
            <b>Two-way sync with Google or Outlook.</b> It needs a server, and then your calendar would have to pass through it. You can
            follow a calendar by its link, read-only, but Google and Outlook don’t let web pages read theirs. For those you import a file,
            or run a small proxy of your own.
          </li>
          <li>
            <b>Reminders when it’s closed.</b> That needs a server too, so they only ring while Daymark is open.
          </li>
          <li>
            <b>Accounts.</b> Your calendar lives in one browser. Clear its data and the calendar goes too, so take a backup.
          </li>
          <li>
            <b>Real devices.</b> Touch and folding screens are tested in Chrome’s emulation. Trying them on real phones is next.
          </li>
        </ul>
      </section>
    </Story>
  )
}
