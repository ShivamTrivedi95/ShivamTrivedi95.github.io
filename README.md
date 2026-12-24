<a href="https://shivamtrivedi95.github.io/"><img src="docs/banner.png" alt="Shivam Trivedi. Software you can feel." width="100%"></a>

# <img src="public/favicon.svg" alt="" width="28" height="28"> shivamtrivedi95.github.io

**Software you can feel.** My portfolio: four open-source products you can use on the page, an interface material I'm trying out, and my resume.

## Afterlight, the material

Glass bends the light behind it. Afterlight keeps the light you give it. How much light a piece holds tells you what it is: the button that matters is lit, a switch that's on is lit, a slider fills with light. Press anything and light enters where you touched it, spreads, and takes a moment to leave.

```html
<button class="light button">At rest</button>
<button class="light button" data-lit>The one that matters</button>
<button class="light switch" role="switch" aria-checked="true"><i></i></button>
<div class="light quiet">A surface that only catches light at its edge</div>
```

- **The looks are all CSS,** in `src/afterlight.css`. State comes from the attributes assistive technology already reads, such as `aria-checked`.
- **The script only says where things are:** the pointer, the press, and the nearest lit neighbour inside a `data-room`. See `src/lib/afterlight.ts`.
- **Components:** button, switch, slider, choices, text field, hold to confirm and surfaces. See `src/ui/kit.tsx`.

### On native HTML

[/afterlight/](https://shivamtrivedi95.github.io/afterlight/) is a page where you can use fifteen native elements made of the same material: button, link, text input, textarea, select, checkbox, radio, switch, range, progress, meter, disclosure, dialog, popover and form.

- **One file.** `public/afterlight/afterlight.css` is what the page uses and what you download. 5.0 KB gzipped, with a limit of 5.5 KB. The build fails above it.
- **No JavaScript needed.** `afterlight.js` (0.6 KB) only adds the light that follows the pointer.
- **It is separate from `src/afterlight.css`,** which this site's React components use. The two share an idea, not code yet.
- **Versions** live in `afterlight/CHANGELOG.md`. The page's version history is made from it, and the build fails if the CSS or script names a different version.
- **The HTML you copy is the demo itself.** `scripts/afterlight.ts` prints each demo's markup under it, so the two can't differ.

To release a version: add it to the top of the changelog, change the number in the first lines of both files, and build.

## The rest

- **One motion language.** Things settle without overshooting. Only the line at the top may swing, because it's the only thing under tension. It's a plucked string: the shape you let go of is split into 8 sine waves that swing at their own speeds. See `src/lib/motion.ts`.
- **Small working versions, not screenshots.** The calendar uses the same overlap layout as [Daymark](https://github.com/ShivamTrivedi95/daymark). The log holds still while you read, like [Tideline](https://github.com/ShivamTrivedi95/tideline). The sentence hides words like [Fieldnotes](https://github.com/ShivamTrivedi95/fieldnotes), including in what you copy. The plan changes view and keeps your place, like [Steadline](https://github.com/ShivamTrivedi95/steadline).
- **The versions I rejected.** This is the third one. The page says what was wrong with the first two, and what stayed.
- **A case study for each product,** in `work/`: what was hard, how it works, what it costs, what is missing and what changed in each version. They share one frame, `src/ui/Story.tsx`. The versions are in `src/versions.ts`, and a test compares them with the apps when they are in the next folder.
- **Calendars to test Daymark with,** from 15 events to 5,000. The page writes them as you download them, so they land on the current week. See `src/lib/samples.ts`.
- **The resume is a real PDF** you can download. Printing the page also gives one, as plain text in reading order.
- **It reads without JavaScript.** The build renders the page to HTML first.

## Measured

Chrome, 1440 × 900, production build.

| | Normal CPU | CPU slowed 4× |
|---|---|---|
| Line swinging | 60 fps | 60 fps |
| Dragging a slider | 60 fps | 55 fps |
| Log streaming | 60 fps | 56 fps |
| Scrolling the page | 59 fps | 54 fps |

- **JavaScript:** 117 KB gzipped, plus 6 KB of CSS.
- **Accessibility:** axe finds no problems in light or dark. Everything works by keyboard, calendar events included. With reduced motion on, nothing swings and the log starts paused.
- **Layout:** nothing spills sideways at 8 widths from 320 px to 3840 px. Tested in desktop Chrome, not on real phones yet. The Afterlight page is also tested in Edge.

## Built with AI

**AI writes fast. I think first, check everything, and own the result.**

I use AI extensively, and I'm responsible for everything here. I decide what to build, review the code, check the architecture and what the tests cover, then use it myself, because passing tests don't tell you how something feels.

To check it yourself: `npm run test:e2e` runs 69 browser tests, including accessibility and eight screen widths.

## Run it

```
npm install
npm run dev
npm run build && npm run test:e2e
node tests/perf.mjs    # needs `npm run preview -- --port 4321` running
```

React 19, TypeScript, Vite, Motion and Mona Sans.

## License

MIT
