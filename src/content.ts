export const EMAIL = 'shivtrivedi197@gmail.com'
export const GITHUB = 'https://github.com/ShivamTrivedi95'
export const AFTERLIGHT = './afterlight/'
export const LINKEDIN = 'https://www.linkedin.com/in/shivam-trivedi-83b21614b'

const live = (name: string) => `https://shivamtrivedi95.github.io/${name}/`

export const PROJECTS = {
  tideline: {
    // Each line reads on from the headline.
    rest: 'Scroll up in the log and it holds still while you read.',
    name: 'Tideline',
    line: 'Ten thousand logs a second, and you can still read them.',
    about:
      'You spot an error in a live log, scroll up to read it, and new lines push it away. In Tideline the rows you were reading stay, while the stream carries on behind them. In English and Arabic.',
    decision: 'When you scroll up, it copies the whole log. That costs about 35 MB, and nothing you’re reading can move or disappear.',
    facts: [
      'Holds 500,000 events in memory at 60 fps',
      'Parsing, filtering and sorting run in a worker',
      'One key switches the whole layout to right-to-left',
    ],
    live: live('tideline'),
    story: './work/tideline/',
    code: `${GITHUB}/tideline`,
  },
  daymark: {
    rest: 'Drag an event onto another and watch the day make room.',
    name: 'Daymark',
    line: 'A calendar that feels instant.',
    about:
      'Many calendars cut overlapping meetings into slivers you can’t read. Daymark makes room for them. Bring your calendar from Google, Outlook or Apple and take it out again. No account and no server.',
    decision: 'Events that start together share the width. A later one sits on top, pushed in a little, so you can still read the earlier title.',
    facts: [
      'Repeating events keep their time when the clocks change',
      'Every theme colour is generated, then checked for contrast',
      '60 fps while scrolling a week of 300 events',
    ],
    live: live('daymark'),
    story: './work/daymark/',
    code: `${GITHUB}/daymark`,
  },
  fieldnotes: {
    rest: 'Tap a word you wouldn’t want to leak.',
    name: 'Fieldnotes',
    line: 'Share the lesson, not the secret.',
    about:
      'The best lessons from a hard bug are often tangled up with names you can’t share. Fieldnotes is a journal that turns each bug into a lesson you can post, and checks it for your private words first.',
    decision: 'A warning is easy to ignore. So while a private word is in your text, the normal copy button is gone.',
    facts: [
      'Works entirely from the keyboard',
      'Checked at 18 screen sizes, from 320 px to 4K',
      'Typing saves as you go, and deleting can be undone',
    ],
    live: live('fieldnotes'),
    story: './work/fieldnotes/',
    code: `${GITHUB}/fieldnotes`,
  },
  steadline: {
    rest: 'Pick an item, change the view, and it comes with you.',
    name: 'Steadline',
    line: 'One plan, five views, and you keep your place.',
    about:
      'You change the view in a planning tool, and have to find your item again. Steadline shows one plan as a list, board, Gantt chart, calendar and workload, and your filter, selection and undo stay with you. Each view is also a package for other React apps.',
    decision: 'Only the item you’re on moves between views. With thirty items in the air, you couldn’t follow any of them.',
    facts: [
      'Says when the plan will really end, and what is holding it up',
      'Shows what a delay will move before you let go',
      'Filters 50,000 items in about 30 ms',
    ],
    live: live('steadline'),
    story: './work/steadline/',
    code: `${GITHUB}/steadline`,
  },
}
export type Project = (typeof PROJECTS)[keyof typeof PROJECTS]

/** How I work with AI. Every line is something I do on these projects, so keep it true. */
export const WITH_AI: [step: string, what: string][] = [
  ['Before', 'I decide what we’re building and why, and give AI the context and clear steps.'],
  ['After', 'I review the code and check that the architecture still makes sense.'],
  ['Tests', 'I look at what was tested, and what wasn’t.'],
  ['Beyond tests', 'I use it myself. A test can pass on something that feels wrong.'],
]

export const RESUME = './Shivam_Trivedi_Resume.pdf'

export const SUMMARY =
  'More than eight years of building production web, mobile and browser software with React, TypeScript and React Native. Strongest in design systems, data-heavy screens, server state, internationalization, accessibility and performance.'

export type Job = { when: string; where: string; role: string; what: [name: string, text: string][] }
export const JOBS: Job[] = [
  {
    when: 'May 2024 to present',
    where: 'Resolvr',
    role: 'Technical specialist, frontend',
    what: [
      ['Ownership', 'I own frontend work across web, mobile and the browser, together with product, backend and QA.'],
      [
        'Architecture',
        'Set the standards for modules, a single HTTP layer, TanStack Query key factories, scoped cache invalidation, optimistic updates and route-level code splitting.',
      ],
      [
        'Design system',
        'Drove the move to shared tokens, dark mode and consistent layouts, and to translated text, with automated checks that block hardcoded strings.',
      ],
      ['Quality', 'Unit, accessibility, screenshot and smoke tests with Vitest, Playwright and axe-core.'],
    ],
  },
  {
    when: 'Dec 2023 to May 2024',
    where: 'ArcelorMittal Nippon Steel India',
    role: 'Full-stack developer, Surat',
    what: [['Internal applications', 'Built screens and APIs for plant and business workflows, with React and Django REST Framework.']],
  },
  {
    when: 'Aug 2022 to Dec 2023',
    where: 'Marine Electricals',
    role: 'Software engineer, Ahmedabad and Mumbai',
    what: [
      [
        'Ship management system',
        'Built the frontend from scratch: propulsion, engine, power and ballast. Resizable dashboards with React Flow and live SVG diagrams over WebSocket, delivered as a PWA.',
      ],
      ['Document library', 'A portal for manuals, drawings, contracts and video tutorials, with a custom theme, dark mode and role-based access.'],
    ],
  },
  {
    when: 'Aug 2021 to Aug 2022',
    where: 'Nstack Softech',
    role: 'Software engineer, remote',
    what: [
      ['Media and events website', 'Moved it from Drupal to Next.js in a team of two, with custom components and a CMS integration.'],
      ['Online store', 'Login, signup and checkout, with Razorpay payments. Team of ten.'],
      ['HR assessment platform', 'Admin dashboard, attendance, surveys and reports, with role-based access. Team of four.'],
      ['Healthcare', 'A hospital and age-care management system, and a doctor and patient platform with chat, report sharing and video calls.'],
      ['Music streaming', 'A custom audio player library for a streaming app.'],
    ],
  },
  {
    when: 'Jun 2018 to Jul 2021',
    where: 'Freelance',
    role: 'Web developer, Rajkot',
    what: [
      ['Inventory portal', 'A tool for online marketplace sellers, from nothing to deployment, with Stripe subscriptions and permission-based pages. Cut the bundle by replacing heavy dependencies.'],
      ['Stock trading platform', 'Order placement, watchlists and a real-time dashboard, with WebSocket and AG Grid.'],
      ['Marketplaces and analytics', 'Frontends for a car marketplace, a B2B marketplace and a social media analytics portal.'],
    ],
  },
]

export const EDUCATION = [
  ['Master of Engineering, Computer Engineering', 'V.V.P. Engineering College, Rajkot', 'CPI 8.88 of 10'],
  ['Bachelor of Engineering, Computer Engineering', 'Atmiya Institute of Technology and Science, Rajkot', 'CPI 7.78 of 10'],
]

/** What the page shows. Everything else is in the PDF and on paper. */
export const STRENGTHS = [
  ['Every day', 'TypeScript, React, React Native, Next.js'],
  ['Data-heavy screens', 'TanStack Query, Table and Virtual, AG Grid, WebSocket, Web Workers'],
  ['Interaction and design systems', 'React Aria, Motion, React Flow, Tiptap, Tailwind CSS, design tokens'],
  ['Quality', 'Playwright, Vitest, axe-core, WCAG, web performance'],
]

/** The full list, for the printed resume. */
export const TOOLS = [
  ['Languages', 'TypeScript, JavaScript, HTML, CSS'],
  ['Frameworks', 'React 18 and 19, React Native, Expo, Next.js, React Router, React Compiler'],
  ['State and data', 'TanStack Query, Redux Toolkit, Redux Saga, Zustand, React Hook Form, Zod, WebSocket'],
  ['Interface', 'Tailwind CSS, React Aria, Radix UI, Headless UI, PrimeReact, Material UI, Chakra UI, Motion, design tokens'],
  ['Charts and editors', 'React Flow, ELK.js, Recharts, TanStack Table and Virtual, AG Grid, Tiptap, dnd-kit'],
  ['Mobile', 'Expo SDK, EAS Build, secure storage, biometrics, right-to-left layouts, MMKV'],
  ['Quality', 'Vitest, Playwright, axe-core, ESLint, WCAG, web performance'],
  ['Backend', 'Node.js, Django REST Framework, Stripe, Razorpay, OAuth'],
]
