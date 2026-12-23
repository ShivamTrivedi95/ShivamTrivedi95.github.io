import { Calendar } from './Calendar'
import { Code, Source, Story, Table } from './Story'

/** Describes the published version. Numbers come from Daymark's README. */
export function DaymarkStory() {
  return (
    <Story
      id="daymark"
      title="Everyone knows when a calendar feels wrong."
      intro="A calendar looks like a grid with boxes on it. Then two meetings overlap, the clocks change, and someone sends you a file from Outlook. This is how Daymark handles those, and where it still falls short."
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
          little lighter or darker. <Source id="daymark" file="src/theme/engine.ts" />
        </p>
      </section>

      <section>
        <h2>The week with 2,000 events</h2>
        <p>
          A busy real week has 50 to 150 events. I test with 2,000 to see what breaks. In the first version, changing weeks froze the
          screen for up to 880 ms.
        </p>
        <p>
          Now the positions are worked out for everything, but the blocks are drawn 120 at a time, starting with the ones nearest to
          where you’re looking. The browser can answer you between batches.
        </p>
        <Table
          caption="Chrome, 1440 × 900, production build, Intel Core i7-1355U."
          head={['Week with', 'Scrolling', 'Longest stall, changing weeks']}
          rows={[
            ['300 events', '60 fps', 'None over 50 ms'],
            ['2,000 events', '58 fps', '68 to 88 ms'],
          ]}
        />
        <p>
          My target is 50 ms, so the 2,000-event week still misses it. Switching views there can take over 100 ms, mostly spent removing
          old blocks. With the processor slowed four times, even 300 events go over.{' '}
          <Source id="daymark" file="src/ui/WeekGrid.tsx" />
        </p>
      </section>

      <section>
        <h2>What I left out</h2>
        <ul>
          <li>
            <b>Live sync with Google or Outlook.</b> It needs a server, and then your calendar would have to pass through it. You bring
            files in and take them out instead. It’s less convenient, and nothing leaves your browser.
          </li>
          <li>
            <b>Accounts.</b> Your calendar lives in one browser. Clear its data and the calendar goes too, so take a backup.
          </li>
        </ul>
      </section>
    </Story>
  )
}
