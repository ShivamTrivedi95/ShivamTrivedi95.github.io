import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { existsSync, readFileSync } from 'node:fs'
import { VERSIONS } from '../../src/versions'

/** A fingerprint of what a canvas has drawn. */
const drawn = async (page: Page, where: string) => (await page.locator(where).screenshot()).toString('base64')
const box = async (page: Page, name: RegExp) => (await page.getByRole('button', { name }).boundingBox())!

test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.waitForTimeout(300)
  expect(errors).toEqual([])
})

test('the line follows a pull, swings, and comes back to rest', async ({ page }) => {
  test.slow()
  await page.mouse.move(700, 20)
  await page.waitForTimeout(900)
  const rest = await drawn(page, '.line canvas:last-of-type')
  const g = (await page.getByTestId('line').boundingBox())!
  await page.mouse.move(700, g.y + 32)
  await page.mouse.down()
  await page.mouse.move(700, g.y + 130, { steps: 6 })
  await page.waitForTimeout(200)
  expect(await drawn(page, '.line canvas:last-of-type')).not.toBe(rest)
  await page.mouse.up()
  await expect(page.getByText('Pull the line')).toHaveCSS('opacity', '0')
  await page.mouse.move(700, 20)
  await page.waitForTimeout(7000)
  const after = await drawn(page, '.line canvas:last-of-type')
  await page.waitForTimeout(500)
  expect(await drawn(page, '.line canvas:last-of-type')).toBe(after)
})

const held = (page: Page, name: string, role: 'switch' | 'button' = 'switch') =>
  page.getByRole(role, { name, exact: true }).evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--held')))

test('a switch holds light while it is on, and lets it go slowly', async ({ page }) => {
  const share = page.getByRole('switch', { name: 'Share my status' })
  expect(await held(page, 'Share my status')).toBe(0)
  await share.click()
  await expect(share).toHaveAttribute('aria-checked', 'true')
  await expect.poll(() => held(page, 'Share my status')).toBe(1)
  await share.press('Space')
  await expect(share).toHaveAttribute('aria-checked', 'false')
  expect(await held(page, 'Share my status')).toBeGreaterThan(0)
  await expect.poll(() => held(page, 'Share my status')).toBe(0)
})

test('hold to send acts only when it is full', async ({ page }) => {
  const box = page.getByRole('textbox', { name: 'Message' })
  await box.fill('On my way')
  const send = page.getByRole('button', { name: 'Hold to send' })
  await send.hover()
  await page.mouse.down()
  await page.waitForTimeout(300)
  await page.mouse.up()
  await page.waitForTimeout(900)
  await expect(box).toHaveValue('On my way')
  await page.mouse.down()
  await expect(page.getByRole('button', { name: 'Sent' })).toBeVisible()
  await page.mouse.up()
  await expect(box).toHaveValue('')
  // By keyboard too, and by the plain click a screen reader sends.
  await expect(send).toBeVisible()
  await box.fill('Again')
  await send.focus()
  await page.keyboard.down('Enter')
  await page.keyboard.down('Enter')
  expect(await box.inputValue()).toBe('Again')
  await expect(page.getByRole('button', { name: 'Sent' })).toBeVisible()
  await page.keyboard.up('Enter')
  await expect(box).toHaveValue('')
  await expect(send).toBeVisible()
  await box.fill('Once more')
  await send.evaluate((el: HTMLElement) => el.click())
  await expect(box).toHaveValue('')
})

test('sliders and choices work by keyboard', async ({ page }) => {
  const slider = page.getByRole('slider', { name: 'Brightness' })
  await slider.press('ArrowRight')
  await expect(slider).toHaveValue('69')
  await page.getByRole('radio', { name: 'Week' }).press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Month' })).toBeChecked()
})

test('the resume downloads as the real PDF, from the page and the menu', async ({ page }) => {
  const original = readFileSync('public/Shivam_Trivedi_Resume.pdf')
  const check = async (start: () => Promise<void>) => {
    const [file] = await Promise.all([page.waitForEvent('download'), start()])
    expect(file.suggestedFilename()).toBe('Shivam_Trivedi_Resume.pdf')
    expect(readFileSync(await file.path()).equals(original)).toBe(true)
  }
  await check(() => page.getByRole('link', { name: 'Download resume (PDF)' }).click())
  await check(async () => {
    await page.keyboard.press('Control+k')
    await page.keyboard.type('download')
    await page.keyboard.press('Enter')
  })
})

test('every icon the page names exists', async ({ page }) => {
  const links = await page.locator('link[rel*=icon], link[rel=manifest]').evaluateAll((all) => all.map((l) => (l as HTMLLinkElement).href))
  expect(links).toHaveLength(4)
  for (const url of [...links, new URL('icon-192.png', links[0]).href, new URL('icon-512.png', links[0]).href]) {
    const r = await page.request.get(url)
    expect(r.ok() && !r.headers()['content-type']?.includes('text/html'), url).toBe(true)
  }
})

test('a hidden calendar takes its events with it', async ({ page }) => {
  await page.getByRole('switch', { name: 'Family' }).click()
  await expect(page.getByRole('button', { name: /^Lunch with Sam/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Focus time/ })).toHaveCount(1)
})

test('calendar events move by mouse and by keyboard', async ({ page }) => {
  const from = await box(page, /^Drag me/)
  await page.getByRole('button', { name: /^Drag me/ }).scrollIntoViewIfNeeded()
  const at = await box(page, /^Drag me/)
  const x = at.x + 40
  const y = at.y + 20
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - from.width - 8, y, { steps: 8 })
  await page.mouse.up()
  await expect(page.getByRole('button', { name: /^Drag me 2:00 – 3:30 Monday/ })).toBeVisible()
  await page.keyboard.press('Tab')
  await page.getByRole('button', { name: /^Drag me/ }).focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('button', { name: /^Drag me 2:15 – 3:45 Tuesday/ })).toBeFocused()
})

test('scrolling up freezes the log on the same rows', async ({ page }) => {
  const list = page.getByRole('region', { name: /Sample log/ })
  await list.scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  await list.hover()
  await page.mouse.wheel(0, -200)
  await expect(page.locator('.tide-state')).toHaveText('Paused')
  const before = await list.innerText()
  await page.waitForTimeout(800)
  expect(await list.innerText()).toBe(before)
  await page.getByRole('button', { name: /new, jump to latest/ }).click()
  await expect(page.locator('.tide-state')).toHaveText('Live')
  await expect.poll(() => list.innerText()).not.toBe(before)
})

test('hidden words stay out of the copied text', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.getByRole('textbox', { name: /Tap a word/ }).fill('Priya')
  await page.keyboard.press('Enter')
  await expect(page.getByText('3 words hidden')).toBeVisible()
  await page.getByRole('button', { name: 'Copy clean version' }).click()
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()
  const text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text).not.toMatch(/acme|priya/i)
  expect(text).toContain('████')
})

test('the plan keeps your item when the view changes, and pushes only what it must', async ({ page }) => {
  const plan = page.locator('.plan')
  const on = plan.locator('[aria-pressed=true]')
  await plan.getByRole('button', { name: /^Wire the base/ }).click()
  await plan.getByRole('radio', { name: 'List' }).press('ArrowRight')
  await expect(plan.getByRole('region', { name: 'In progress' }).locator('[aria-pressed=true]')).toHaveText(/^Wire the base/)
  // Only the item you're on travels.
  expect(await plan.evaluate((el) => el.querySelectorAll('.plan-item').length)).toBe(6)
  await plan.getByRole('radio', { name: 'Gantt' }).check({ force: true })
  await expect(on).toHaveText(/^Wire the base/)
  await plan.getByRole('switch', { name: 'Glass is 3 days late' }).click()
  await expect(plan.getByRole('status')).toContainText('Launch day moves 2 days')
  await expect(on).toHaveText(/day 5 to 8/)
})

for (const [id, folder] of Object.entries({ daymark: 'daymark/src', tideline: 'tideline/src', fieldnotes: 'fieldnotes/src', steadline: 'steadline/src/features/versions' }))
  test(`the versions listed for ${id} are the ones in the app`, () => {
    const file = `../${folder}/versions.ts`
    test.skip(!existsSync(file), 'The app is not in the next folder')
    const numbers = [...readFileSync(file, 'utf8').matchAll(/number: '([\d.]+)'/g)].map((m) => m[1])
    expect(VERSIONS[id as keyof typeof VERSIONS].rows.map((r) => r[0])).toEqual(numbers)
  })

test('command menu finds, runs and closes', async ({ page }) => {
  const theme = await page.locator('html').getAttribute('data-theme')
  await page.keyboard.press('Control+k')
  await page.keyboard.type('light dark')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', theme!)
  await page.keyboard.press('Control+k')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('less motion starts the log paused', async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: 'reduce', baseURL: 'http://localhost:4321' })
  await page.goto('/')
  await expect(page.locator('.tide-state')).toHaveText('Paused')
  await page.close()
})

for (const width of [320, 375, 600, 768, 1024, 1440, 2560, 3840])
  test(`nothing spills sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.waitForTimeout(300)
    const spill = await page.evaluate(() => {
      const wide = [...document.querySelectorAll('.screen *')].filter((e) => {
        const r = e.getBoundingClientRect()
        return r.width > 0 && r.right > innerWidth + 1 && !e.closest('.tide-list, .sr-only, .skip')
      })
      return wide.map((e) => e.className || e.tagName)
    })
    expect(spill).toEqual([])
  })

for (const scheme of ['light', 'dark'] as const)
  test(`axe finds nothing in ${scheme}`, async ({ page }) => {
    await page.evaluate((s) => (document.documentElement.dataset.theme = s), scheme)
    await page.waitForTimeout(500)
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
  })

const STORIES = { daymark: 'Making room', tideline: 'Pausing takes a photograph', fieldnotes: 'What it can’t catch', steadline: 'Only one thing moves' }
for (const [id, section] of Object.entries(STORIES)) {
  test(`the ${id} case study opens from the page, and leads back`, async ({ page }) => {
    const title = await page.title()
    await page.locator(`#${id}`).getByRole('link', { name: 'How it’s built' }).click()
    await expect(page).toHaveURL(new RegExp(`/work/${id}/$`))
    await expect(page).not.toHaveTitle(title)
    expect(await page.locator('.nav img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0)
    for (const link of await page.getByRole('navigation', { name: 'More case studies' }).getByRole('link').all())
      expect((await page.request.get(new URL((await link.getAttribute('href'))!, page.url()).href)).ok()).toBe(true)
    await page.getByRole('link', { name: 'Back to all work' }).click()
    await expect(page).toHaveURL(new RegExp(`/#${id}$`))
  })

  test(`the ${id} case study reads without JavaScript`, async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, baseURL: 'http://localhost:4321' })
    await page.goto(`/work/${id}/`)
    await expect(page.getByRole('heading', { name: section })).toBeVisible()
    await expect(page.locator('#versions tbody th')).toHaveText(VERSIONS[id as keyof typeof VERSIONS].rows.map((r) => r[0]))
    await page.close()
  })

  for (const scheme of ['light', 'dark'] as const)
    test(`the ${id} case study fits every width and passes axe in ${scheme}`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(String(e)))
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
      await page.goto(`/work/${id}/`)
      await page.evaluate((s) => (document.documentElement.dataset.theme = s), scheme)
      for (const width of [320, 768, 3840, 1280]) {
        await page.setViewportSize({ width, height: 900 })
        await page.waitForTimeout(300)
        const spill = await page.evaluate(() =>
          [...document.querySelectorAll('.screen *')]
            .filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.tide-list, .skip, .sr-only, pre'))
            .map((e) => e.className || e.tagName),
        )
        expect(spill, `${width}px`).toEqual([])
      }
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
      expect(errors).toEqual([])
    })
}

test('says how AI is used, without JavaScript too', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL: 'http://localhost:4321' })
  await page.goto('/')
  const section = page.getByRole('region', { name: 'AI writes a lot of my code. I answer for all of it.' })
  await expect(section.getByRole('term')).toHaveText(['Before', 'After', 'Tests', 'Beyond tests'])
  await page.close()
})
