import { Code, Source, Story, Table } from './Story'
import { Stream } from './Stream'

/** Every number here comes from Tideline's README or a measurement described beside it. */
export function TidelineStory() {
  return (
    <Story
      id="tideline"
      title="Holding a log still at 10,000 events a second."
      intro="You spot an error in a live log, scroll up to read it, and new lines push it off the screen. Tideline is a log console built around fixing that one moment. This is how it works, and what it costs."
      demo={<Stream />}
      note="A small working version. Scroll up in the list and it stops on the rows you were reading."
    >
      <section>
        <h2>What makes it hard</h2>
        <p>
          Stopping the scroll is easy. Keeping the rows is harder. The console remembers the last 500,000 events, and at 10,000 a
          second that is about 50 seconds of history. Pause to read something old, and the stream will soon want to write over
          the memory it sits in.
        </p>
        <p>Meanwhile the page still has to answer when you type a filter, sort a column or drag across the timeline.</p>
      </section>

      <section>
        <h2>The path of one event</h2>
        <ol className="story-path">
          <li>
            <b>Source</b>
            <span>Lines of text, about 10,000 a second</span>
          </li>
          <li>
            <b>Web Worker</b>
            <span>Parses, stores, filters and sorts</span>
          </li>
          <li>
            <b>One frame</b>
            <span>Sent five times a second</span>
          </li>
          <li>
            <b>React</b>
            <span>Draws about 30 rows</span>
          </li>
        </ol>
        <p>
          All the events stay in the worker. React gets counts, the timeline and the rows on screen, so its work depends on the
          size of your window, not on how much has been logged.
        </p>
      </section>

      <section>
        <h2>Columns instead of objects</h2>
        <p>
          The obvious way to store a log is an array of objects, one for each event. With half a million of them, the browser’s
          garbage collector has half a million things to visit again and again.
        </p>
        <p>
          Tideline keeps one typed array for each field: one for times, one for levels, one for latencies. An event is a position
          in all of them. Repeated text, such as a path or a message, is stored once and referred to by number. That comes to 33
          bytes an event.
        </p>
        <Table
          caption="500,000 events with the same values, stored both ways. Measured in Node 22, with the text shared in both, so only the storage differs."
          head={['Stored as', 'Memory', 'Full garbage collection']}
          rows={[
            ['Objects', '88.7 MB', '115 ms'],
            ['Typed arrays', '16.5 MB', '7 ms'],
          ]}
        />
        <p>
          The price is code that’s less pleasant to read. You can’t open an event in the debugger and look at it, so one method,{' '}
          <code>row()</code>, turns a position back into an ordinary object, and only for rows about to be shown.{' '}
          <Source id="tideline" file="src/engine/columns.ts" />
        </p>
      </section>

      <section>
        <h2>Pausing takes a photograph</h2>
        <p>
          When you pause, the worker copies the columns. The live copy carries on and the photograph never changes, so nothing
          you are reading can move or disappear. Filtering, sorting and the timeline all work on the photograph while you’re
          paused.
        </p>
        <p>
          There’s a catch. What you see is always slightly behind the worker, and by the time it hears “pause” more events have
          arrived. Stop there and the list can jump by up to 2,000 rows, at the exact moment you asked it to hold still.
        </p>
        <p>So every frame carries the number of its last event, and pausing sends that number back:</p>
        <Code from="engine.ts">{`freeze(asOf: number, now: number) {
  this.photo.copyFrom(this.cols)
  this.frozenHead = Math.min(asOf, this.head)
  // …
}`}</Code>
        <p>
          The worker cuts the photograph there, and the list ends on the row you saw. The memory has twice as many slots as the
          console shows, so your oldest rows are still there when that number comes back. The cost is a second copy of about 35 MB, which took
          about 12 ms in the same Node setup.{' '}
          <Source id="tideline" file="src/engine/engine.ts" />
        </p>
      </section>

      <section>
        <h2>When there is too much</h2>
        <p>
          A queue is the usual answer to a flood. But if events keep coming faster than you can read them, the queue only grows,
          and a “live” log drifts further into the past without saying so.
        </p>
        <p>
          The worker reads for at most 40 ms of every 100. After that it skips events and tells you how many. I’d rather show you
          a gap you know about than a delay you don’t.
        </p>
      </section>

      <section>
        <h2>A header that shook</h2>
        <p>
          The table header used to be <code>position: sticky</code>. Half a million rows make a scrolling area about 15 million
          pixels tall, and at that size browsers round positions unevenly. On displays scaled to 150%, the header shook.
        </p>
        <p>
          It now lives outside the scrolling area and follows it sideways. A test compares its pixels while the rows scroll, so
          the shake can’t come back quietly.
        </p>
      </section>

      <section>
        <h2>The first few seconds</h2>
        <p>
          For a while, a slow connection showed you a blank page until all the code had arrived. Then the worker, which makes the rows,
          was a second download.
        </p>
        <p>
          Now the name, one line about what this is, and “Opening the stream” are in the page itself, in English or Arabic. The worker
          travels inside the main file and sends its first rows at once. I also took out an animation library that was there for two
          small effects. <Source id="tideline" file="index.html" />
        </p>
        <Table
          caption="Before and after, on a simulated slow 4G connection."
          head={['Until you see', 'Before', 'After']}
          rows={[
            ['The first words', '1.7 s', '0.5 s'],
            ['The first log rows', '2.3 s', '1.9 s'],
          ]}
        />
        <p>
          The first line had a problem too. It said that nothing moves while you read, and offered three buttons. None of them was the
          thing to try. Now it asks you to scroll up, and when you do, it tells you what happened.
        </p>
      </section>

      <section>
        <h2>What it measures</h2>
        <Table
          caption="Chrome, 1440 × 900, Intel Core i7-1355U, with 500,000 events in memory and about 10,000 arriving a second. The slowest response is a range, because it changes from run to run."
          head={['While', 'Average', 'Slowest response']}
          rows={[
            ['Typing a filter, live', '60 fps', '56 to 96 ms'],
            ['Scrolling fast, paused', '60 fps', '40 to 64 ms'],
            ['Sorting, then switching language', '60 fps', '48 to 96 ms'],
          ]}
        />
        <p>
          With the processor slowed four times, the live stream still holds 60 fps. Typing drops to about 45 and fast scrolling to
          about 43, with pauses of up to 90 ms. Those are the next things to fix.
        </p>
      </section>

      <section>
        <h2>What I left out</h2>
        <ul>
          <li>
            <b>A connection to your servers.</b> A static page can’t safely hold the keys. The stream is simulated, and you can
            open your own log files, which never leave the browser.
          </li>
          <li>
            <b>Sorting a moving list.</b> Sorting pauses the stream. Rows that keep changing places are the problem I started
            with.
          </li>
          <li>
            <b>More than 500,000 events.</b> Browsers limit how tall an element can be. Phones hold about 300,000, because their
            rows are taller.
          </li>
        </ul>
      </section>
    </Story>
  )
}
