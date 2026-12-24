import { Redact } from './Redact'
import { Code, Source, Story, Table } from './Story'

/** Every behaviour in the table was run against Fieldnotes' own redact(). */
export function FieldnotesStory() {
  return (
    <Story
      id="fieldnotes"
      title="A share button that can say no."
      intro="The best lessons from a hard bug are often tangled up with names you can’t share. Fieldnotes helps you write the lesson down, then checks it before you copy it. This is how the check works, and what it can’t catch."
      demo={<Redact />}
      note="A small working version. Tap a word to hide it, then copy the text and paste it somewhere."
    >
      <section>
        <h2>Put the check in the way</h2>
        <p>
          A warning is easy to ignore, most of all when you’re about to post something you’re pleased with. So in Fieldnotes the check
          isn’t a message beside the copy button. It decides which copy button you get.
        </p>
        <p>
          You keep a list of private words. If one of them is in your text, the normal copy button is gone. You can edit the lesson, or
          copy a version with the words blacked out. When none are left, the normal button comes back.{' '}
          <Source id="fieldnotes" file="src/components/ShareDialog.tsx" />
        </p>
      </section>

      <section>
        <h2>One pattern for every word</h2>
        <p>All your private words go into a single search pattern. Two details matter more than they look.</p>
        <p>
          <b>Longest first.</b> If your list has “Acme” and “Acme Cloud”, the short one would match first and leave “Cloud” standing next
          to a black bar. That’s a good clue. Sorting by length fixes it.
        </p>
        <p>
          <b>What counts as a word.</b> The usual way to match whole words in JavaScript is <code>\b</code>, which only knows English
          letters. It can’t see the end of “Zoë”. Fieldnotes checks for a letter or number in any script instead:
        </p>
        <Code from="redact.ts">{`words.sort((a, b) => b.length - a.length)
\`(?<![\\\\p{L}\\\\p{N}])(\${words})(?![\\\\p{L}\\\\p{N}])\``}</Code>
        <Table
          caption="What the pattern does when the private words are Acme, Acme Cloud and Zoë."
          head={['Text', 'Result', 'Why']}
          rows={[
            ['Acme Cloud', '██████████', 'Longest match wins'],
            ['sam@acme.com', 'sam@████.com', 'Case doesn’t matter'],
            ['Zoë met Zoëlle', '███ met Zoëlle', 'Whole words only'],
            ['AcmeCorp', 'AcmeCorp', 'Missed'],
          ]}
        />
        <p>
          <Source id="fieldnotes" file="src/lib/redact.ts" />
        </p>
      </section>

      <section>
        <h2>What it can’t catch</h2>
        <p>
          The last row of that table is the honest limit. Fieldnotes knows the words you gave it and nothing else. A misspelled name, a
          name glued to another word, or an email address you never listed will go straight through.
        </p>
        <p>
          So this is a safety net, and you still have to read what you share. The next step I want is a second check for things that look
          private without being on your list, such as email addresses, links and access keys.
        </p>
      </section>

      <section>
        <h2>Five boxes instead of a blank page</h2>
        <p>
          A blank note asks you to be a writer. Fieldnotes asks five smaller questions: what happened, why it looked right, the root
          cause, the fix, and the one rule you’d tell a teammate.
        </p>
        <p>
          “Why it looked right” is the one I care about most. It’s easy to skip, because by then the mistake feels obvious. But it’s the
          part that helps the next person, who is still looking at code that seems fine.
        </p>
        <p>The rules collect themselves into a handbook, grouped by tag. You never have to go back and organise it.</p>
      </section>

      <section>
        <h2>The detail that broke the field</h2>
        <p>
          When you finish a rule, it gets a yellow highlight, like a marker pen. It’s a small thing, and I like it. For the first day it
          also ate what you typed.
        </p>
        <p>
          The highlight appeared when there was some text and nobody was editing. Clicking a finished rule marked it as being edited.
          Clicking the empty box didn’t. So after your first letter the box turned into the highlight, and the rest of the sentence went
          to the keyboard shortcuts.
        </p>
        <p>
          It looked finished, so I believed it was. A test found it by typing one letter at a time, like a person does. The fix was one
          line. <Source id="fieldnotes" file="src/components/LessonEditor.tsx" />
        </p>
      </section>

      <section>
        <h2>Saving without a save button</h2>
        <p>
          The editor keeps its own draft and writes it to the browser’s database 300 ms after you stop typing. The risk is in that gap.
          Switch lessons too quickly, and the last words could be lost or land in the wrong lesson.
        </p>
        <p>
          Each lesson therefore gets its own editor, which React removes when you move to another. On its way out it saves whatever is
          waiting. It does the same when you close the tab, though there a browser doesn’t promise to finish the write.{' '}
          <Source id="fieldnotes" file="src/components/LessonEditor.tsx" />
        </p>
      </section>

      <section>
        <h2>Knowing when to stay quiet</h2>
        <p>
          One-key shortcuts are quick until you type the letter C in a sentence and a new lesson opens. The shortcuts do nothing while
          you’re typing, while a dialog is open, or while you hold a key such as Ctrl.
        </p>
        <p>
          A dialog that is fading out counts as closed. Otherwise the keyboard feels dead for a moment every time you dismiss one.{' '}
          <Source id="fieldnotes" file="src/lib/shortcuts.ts" />
        </p>
      </section>

      <section>
        <h2>What I left out</h2>
        <ul>
          <li>
            <b>Sync.</b> Lessons live in one browser. For notes this private, that felt like the right place to start. You can export a
            backup and import it elsewhere.
          </li>
          <li>
            <b>Rich text.</b> Lessons are plain text, and code isn’t coloured yet.
          </li>
        </ul>
      </section>
    </Story>
  )
}
