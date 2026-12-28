import { Plan } from './Plan'
import { Code, Source, Story, Table } from './Story'

/** Describes Steadline 1.0.0. Every number comes from its README or its own measurements. */
export function SteadlineStory() {
  return (
    <Story
      id="steadline"
      title="Change the view without losing your place."
      intro="Many planning tools show the same work as a list, a board and a Gantt chart. The trouble is the moment in between, when you change the view and have to find your item again. This is how Steadline keeps you where you were, and what it can’t do yet."
      demo={<Plan />}
      note="A small working version. Pick an item, change the view, then make the glass late."
    >
      <section>
        <h2>Only one thing moves</h2>
        <p>
          The easy way to show that two views are the same data is to animate every item from its old place to its new one. With thirty
          items in the air, you can’t follow any of them.
        </p>
        <p>
          In Steadline only the item you’re on travels, together with any you have selected, up to 12. Everything else simply appears.
          The item lands at the same height on the screen where there’s room, so your eyes can stay where they are. It takes about an eighth of a
          second, it doesn’t bounce, and if you change your mind halfway it starts again from where it is.{' '}
          <Source id="steadline" file="src/lib/motion.ts" />
        </p>
      </section>

      <section>
        <h2>The views never talk to each other</h2>
        <p>
          The list, board, Gantt, calendar and workload read from one store and send their changes back to it. So a change you make on the
          board is already true in the list, also when the two are side by side. Your filter, selection and open item aren’t copied across either. There is only one of each.
        </p>
        <p>
          Every change goes through one function, which keeps the rows from before and after. Undo puts the old rows back. It doesn’t need
          to know which view you were in, or whether you renamed one item or gave a thousand of them a new owner.{' '}
          <Source id="steadline" file="src/store/history.ts" />
        </p>
      </section>

      <section>
        <h2>See the delay before you cause it</h2>
        <p>
          Drag a bar in the Gantt and everything waiting for it shows its new dates before you let go. The rule is short. A delay pushes
          the next item only as far as it has to, so a gap in the plan takes up some of it. Nothing is pulled earlier, because somebody
          may have promised that date. Finished work stays where it was.
        </p>
        <Code from="schedule.ts">{`const now = moved.get(id)?.start ?? item.start
if (now >= free) continue // There is still a gap.
moved.set(id, { start: free, len: item.len })
queue.push(id)`}</Code>
        <p>
          The demo above does the same. The glass is three days late, but launch day moves only two, because there was a free day before
          it. <Source id="steadline" file="src/engine/schedule.ts" />
        </p>
      </section>

      <section>
        <h2>Fix a full week where you find it</h2>
        <p>
          Seeing that someone has too much to do is the easy half. In the workload view you open that week, see what’s in it and who has
          room, and drag an item to one of them. Both numbers change before you let go, so you know if it helps.{' '}
          <Source id="steadline" file="src/engine/workload.ts" />
        </p>
        <p>
          Late work counts in this week, because that’s when somebody has to do it. If it stayed in the week it was planned for, the
          busiest people would look free.
        </p>
      </section>

      <section>
        <h2>One sentence before the table</h2>
        <p>
          A plan can say 19 February while its own late work already makes that impossible. So every view opens with the date it is
          really heading for, what is holding it up, and how much waits for that. It uses the same rule as dragging a bar, and it assumes
          late work can be finished today at the earliest. <Source id="steadline" file="src/engine/standing.ts" />
        </p>
        <p>
          In the list, one line for today runs down every row. Finished work is solid, work ahead is open, and dots show how long an item can
          still slip before the end moves.
        </p>
      </section>

      <section>
        <h2>Quiet, so one thing can be loud</h2>
        <p>
          My first layouts gave everything the same weight. Two titles competed, five things started on five different lines, and every
          word in a row was as strong as the name. Now everything above the work starts on one line, that sentence is the only large
          text, and there is one main button. In a row, the name leads and the rest is a step quieter.
        </p>
        <p>
          The head is the same in every view, so nothing above the work moves when you switch. A test measures those edges, so they can’t
          drift apart again. <Source id="steadline" file="tests/browser/look.mjs" />
        </p>
      </section>

      <section>
        <h2>An edit can’t make an item vanish</h2>
        <p>
          Say you filter for late work and mark one item as done. It no longer matches, so most tables remove it at once. You’re left
          wondering if you changed the right one, and the next item is now under your pointer.
        </p>
        <p>In Steadline the item stays where it is, dimmed, until you change the filter. A short message says why it’s still there.</p>
      </section>

      <section>
        <h2>The worker I didn’t need</h2>
        <p>
          The plan was to move the heavy work off the main thread, as Tideline does. I measured first. With 50,000 items, nothing took long
          enough to need it, and a worker would have made every edit a message to wait for. So there isn’t one. Only the rows near
          the screen are drawn, and that is what matters most here.
        </p>
        <Table
          caption="Headless Chrome, 1440 × 860, Intel Core i7-1355U at full speed, with 50,000 items. When the laptop slows itself down, these can take about twice as long. Measured with version 0.8.0. In a side by side run, 1.0.0 was as fast as 0.9.0."
          head={['While', 'Usual', 'Slowest']}
          rows={[
            ['Scrolling, per frame', '16.6 ms', '28 ms'],
            ['Filtering', '30 ms', '47 ms'],
            ['Sorting', '55 ms', '102 ms'],
            ['Changing one status', '59 ms', '72 ms'],
            ['Undo', '65 ms', '71 ms'],
          ]}
        />
        <p>
          Two goals are still missed. Sorting should never take more than 100 ms, and it just does. The first visit downloads 267 KB of
          JavaScript instead of 200.
        </p>
      </section>

      <section>
        <h2>A place for every file</h2>
        <p>
          The code had grown into a few long files. I split it by what you can use: each view and the item panel have a
          folder. The rules about dates know nothing about the screen, so they are tested without a browser. Colours,
          distances and timings are set in one file. <Source id="steadline" file="src/styles.css" />
        </p>
      </section>

      <section>
        <h2>The views work without the app</h2>
        <p>
          Each view is also a package for other React apps, built from the same source. You give it your items, and it hands back every
          change. To check that, a script installs each one in a separate project and uses it there.{' '}
          <a href="https://shivamtrivedi95.github.io/steadline/docs/">Read the docs and try each view</a>
        </p>
        <p>
          Building them showed what the app had hidden: menus were cut off at the edge of the view, and cards showed the
          demo’s own numbering.
        </p>
      </section>

      <section>
        <h2>What’s missing</h2>
        <ul>
          <li>
            <b>Your plan stays in one browser.</b> A refresh keeps it, but clearing the browser’s data removes it, and undo starts again.
          </li>
          <li>
            <b>No sub-items or custom fields,</b> and no gap in days between linked items.
          </li>
          <li>
            <b>The packages aren’t on npm.</b> The docs explain how to make and install them yourself.
          </li>
          <li>
            <b>Not tried on real devices.</b> Touch, phones and folding screens are tested in Chrome’s emulator only.
          </li>
          <li>
            <b>One person at a time.</b> There are no accounts and no sharing.
          </li>
        </ul>
      </section>
    </Story>
  )
}
