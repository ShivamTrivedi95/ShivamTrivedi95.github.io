import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const URL_ = '/afterlight/'
const held = (el: Locator) => el.evaluate((e) => Number(getComputedStyle(e).getPropertyValue('--al-held')))
const spilling = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('body *')]
      .filter((e) => {
        const r = e.getBoundingClientRect()
        return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1) && !e.closest('pre, .skip, .sr-only')
      })
      .map((e) => e.className || e.tagName),
  )

/** Everything a person can do here with only the keys, so it can run with JavaScript on and off. */
async function useByKeyboard(page: Page) {
  const tick = page.getByRole('checkbox', { name: 'Tell me when it’s done' })
  await tick.focus()
  await page.keyboard.press('Space')
  await expect(tick).toBeChecked()

  await page.getByRole('radio', { name: 'A week' }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('radio', { name: 'A month' })).toBeChecked()
  await expect(page.getByRole('radio', { name: 'A month' })).toBeFocused()

  const share = page.getByRole('switch', { name: 'Share my status' })
  await share.focus()
  await page.keyboard.press('Space')
  await expect(share).toBeChecked()

  const range = page.getByRole('slider', { name: 'Brightness' })
  await range.focus()
  await page.keyboard.press('ArrowRight')
  await expect(range).toHaveValue('61')
  await page.keyboard.press('End')
  await expect(range).toHaveValue('100')

  const select = page.getByRole('combobox', { name: 'Time of day' })
  await select.focus()
  await page.keyboard.press('Space')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(select).toHaveValue('Midnight')

  const [first, second] = [page.locator('#details .demo summary').first(), page.locator('#details .demo summary').last()]
  await first.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#details .demo p').first()).toBeVisible()
  await second.focus()
  await page.keyboard.press('Space')
  await expect(page.locator('#details .demo p').last()).toBeVisible()
  await expect(page.locator('#details .demo p').first()).toBeHidden()

  const opener = page.getByRole('button', { name: 'Leave the page' })
  await opener.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Leave without saving?' })
  await expect(dialog).toBeVisible()
  await expect(page.getByRole('button', { name: 'Stay' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Leave', exact: true })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(dialog).toBeHidden()

  const sound = page.getByRole('button', { name: 'Sound' })
  await sound.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('group', { name: 'Sound' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('switch', { name: 'Notifications' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('group', { name: 'Sound' })).toBeHidden()
  await expect(sound).toBeFocused()

  // Too early: the browser stops at the first problem. Then complete, with Enter from a field.
  await page.getByRole('button', { name: 'Send' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Name', { exact: true })).toBeFocused()
  await page.keyboard.type('Sam')
  await page.keyboard.press('Tab')
  await page.keyboard.type('sam@example.com')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Everything was valid.')).toBeVisible()
  expect(page.url()).not.toContain('sam')
}

test.describe('the Afterlight page', () => {
  test.beforeEach(async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(m.text()))
    await page.goto(URL_)
    await page.waitForTimeout(200)
    expect(errors).toEqual([])
  })

  test('opens from the home page and from the menu', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Try it on native HTML' }).click()
    await expect(page).toHaveURL(/\/afterlight\/$/)
    await page.getByRole('link', { name: 'Back to Afterlight on the home page' }).click()
    await expect(page).toHaveURL(/\/#material$/)
    // The menu listens only once React has started on the page.
    await expect(async () => {
      await page.keyboard.press('Control+k')
      await expect(page.getByRole('dialog')).toBeVisible({ timeout: 500 })
    }).toPass()
    await page.keyboard.type('native')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { level: 1, name: 'Native HTML, holding light.' })).toBeVisible()
  })

  test('works by keyboard alone', async ({ page }) => {
    await useByKeyboard(page)
  })

  test('works by keyboard without JavaScript', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, baseURL: 'http://localhost:4321' })
    await page.goto(URL_)
    await expect(page.locator('noscript p')).toBeVisible()
    await expect(page.locator('[data-copy], [data-theme-button]').filter({ visible: true })).toHaveCount(0)
    await expect(page.getByRole('heading', { name: '0.1.0' })).toBeVisible()
    await useByKeyboard(page)
    await page.close()
  })

  for (const [colorScheme, background] of [['light', 'rgb(243, 243, 246)'], ['dark', 'rgb(8, 9, 11)']] as const)
    test(`follows a ${colorScheme} system without JavaScript`, async ({ browser }) => {
      const page = await browser.newPage({ javaScriptEnabled: false, colorScheme, baseURL: 'http://localhost:4321' })
      await page.goto(URL_)
      await expect(page.locator('html')).toHaveCSS('background-color', background)
      await page.close()
    })

  test('Tab reaches every element in order, with a visible ring, and lights its keys', async ({ page }) => {
    const expected = await page.locator('.demo').evaluateAll((demos) =>
      demos.flatMap((d) =>
        [...d.querySelectorAll<HTMLElement>('a, button, input, select, textarea, summary')]
          .filter((e) => !e.matches(':disabled') && e.checkVisibility() && !(e.matches('[type=radio]') && !(e as HTMLInputElement).checked))
          .map((e) => (e.closest('label') ?? e).textContent!.trim().split('\n')[0]),
      ),
    )
    expect(expected).toHaveLength(20)
    await page.getByText('Skip to the elements').focus()
    const reached: string[] = []
    for (let i = 0; i < 90; i++) {
      await page.keyboard.press('Tab')
      const at = await page.evaluate(() => {
        const e = document.activeElement as HTMLElement
        const s = getComputedStyle(e)
        return {
          name: (e.closest('label') ?? e).textContent!.trim().split('\n')[0],
          demo: !!e.closest('.demo'),
          ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2,
          body: e === document.body,
        }
      })
      if (at.body) break
      expect(at.ring, at.name).toBe(true)
      if (at.demo) reached.push(at.name)
    }
    expect(reached).toEqual(expected)

    const key = page.locator('#button kbd').first()
    const rest = await key.evaluate((e) => getComputedStyle(e).backgroundColor)
    await page.getByRole('button', { name: 'Cancel' }).focus()
    await expect.poll(() => key.evaluate((e) => getComputedStyle(e).backgroundColor)).not.toBe(rest)
  })

  test('light follows state', async ({ page }) => {
    const share = page.getByRole('switch', { name: 'Share my status' })
    expect(await held(share)).toBe(0)
    await share.click()
    await expect.poll(() => held(share)).toBe(1)

    const send = page.getByRole('button', { name: 'Send' })
    expect(await held(send)).toBe(0)
    await page.getByLabel('Name', { exact: true }).fill('Sam')
    await page.getByRole('textbox', { name: /Email/ }).fill('sam@example.com')
    expect(await held(send)).toBe(0)
    await page.getByLabel('I know this goes nowhere').check()
    await expect.poll(() => held(send)).toBe(1)

    const sound = page.getByRole('button', { name: 'Sound' })
    await sound.click()
    await expect.poll(() => held(sound)).toBe(1)
    await page.keyboard.press('Escape')
    await expect.poll(() => held(sound)).toBe(0)

    const tick = page.getByRole('checkbox', { name: 'Tell me when it’s done' })
    await tick.evaluate((e: HTMLInputElement) => (e.indeterminate = true))
    await expect.poll(() => held(tick)).toBe(1)
  })

  test('only the piece under the pointer catches its light', async ({ page }) => {
    const near = (el: Locator) => el.evaluate((e) => Number(getComputedStyle(e).getPropertyValue('--al-near')))
    const [first, second] = [page.locator('#details .demo details').first(), page.locator('#details .demo details').last()]
    await first.hover()
    await expect.poll(() => near(first)).toBe(1)
    expect(await near(second)).toBe(0)
    await second.hover()
    await expect.poll(() => near(second)).toBe(1)
    await expect.poll(() => near(first)).toBe(0)
  })

  // Margins outside the height that moves arrive all at once when it ends, which looks like a jump.
  test('the height a disclosure animates includes its margins', async ({ page }) => {
    const details = page.locator('#details .demo details').first()
    await details.locator('summary').click()
    await expect
      .poll(() =>
        details.evaluate((d) => {
          const p = d.querySelector('p')!
          const { marginTop, marginBottom } = getComputedStyle(p)
          const whole = p.getBoundingClientRect().height + parseFloat(marginTop) + parseFloat(marginBottom)
          return Math.abs(parseFloat(getComputedStyle(d, '::details-content').height) - whole) < 0.5
        }),
      )
      .toBe(true)
  })

  test('copies exactly the HTML that is on the page', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    const copies = page.locator('[data-copy]')
    await expect(copies).toHaveCount(13)
    for (let i = 0; i < 13; i++) {
      const button = copies.nth(i)
      const name = (await button.locator('.sr-only').innerText()).trim()
      await button.press('Enter')
      await expect(button.getByRole('status')).toHaveText('Copied')
      const same = await page.evaluate(async (index) => {
        const box = document.createElement('div')
        box.innerHTML = await navigator.clipboard.readText()
        const demo = document.querySelectorAll('.demo')[index]
        return box.innerHTML.trim() === demo.innerHTML.trim()
      }, i)
      expect(same, name).toBe(true)
    }
  })

  test('the version, the history and the sizes on the page are the real ones', async ({ page, request }) => {
    const log = readFileSync('afterlight/CHANGELOG.md', 'utf8')
    const versions = [...log.matchAll(/^## (\S+) \(/gm)].map((m) => m[1])
    await expect(page.locator('#versions h3')).toHaveText(versions)
    await expect(page.locator('#versions h4 + ul li')).toHaveCount(log.match(/^- /gm)!.length)
    await expect(page.locator('.facts dd').first()).toHaveText(versions[0])

    const weigh = async (path: string) => gzipSync(await (await request.get(path)).text()).length
    const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`
    const [css, js] = [await weigh('/afterlight/afterlight.css'), await weigh('/afterlight/afterlight.js')]
    await expect(page.locator('.facts dd').nth(1)).toContainText(kb(css))
    await expect(page.locator('.facts dd').nth(2)).toContainText(kb(js))
    const files = await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .map((r) => new URL(r.name).pathname)
        .filter((p) => /\.(css|js)$/.test(p)),
    )
    let total = await weigh(URL_)
    for (const f of new Set(files)) total += await weigh(f)
    const shown = parseFloat((await page.locator('.facts dd').nth(3).innerText()).match(/[\d.]+/)![0])
    expect(Math.abs(shown - total / 1024)).toBeLessThan(0.15)
  })

  test('the theme button changes the theme and keeps it', async ({ page }) => {
    const before = await page.locator('html').getAttribute('data-theme')
    await page.getByRole('button', { name: /^Use (light|dark) theme$/ }).press('Enter')
    const after = await page.locator('html').getAttribute('data-theme')
    expect(after).not.toBe(before)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', after!)
  })

  for (const scheme of ['light', 'dark'] as const)
    test(`axe finds nothing in ${scheme}, closed and open`, async ({ page }) => {
      await page.evaluate((s) => (document.documentElement.dataset.theme = s), scheme)
      const check = async (state: string) => {
        await page.waitForTimeout(1100)
        const { violations } = await new AxeBuilder({ page }).analyze()
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`), state).toEqual([])
      }
      await check('closed')
      await page.locator('details').evaluateAll((all) => all.forEach((d) => ((d as HTMLDetailsElement).open = true)))
      await page.getByRole('button', { name: 'Sound' }).click()
      await check('details and popover open')
      await page.keyboard.press('Escape')
      await page.getByRole('button', { name: 'Leave the page' }).click()
      await check('dialog open')
    })

  for (const dir of ['ltr', 'rtl'])
    test(`nothing spills at any width, ${dir}`, async ({ page }) => {
      await page.evaluate((d) => (document.documentElement.dir = d), dir)
      await page.locator('.source details').evaluateAll((all) => all.forEach((d) => ((d as HTMLDetailsElement).open = true)))
      for (const width of [320, 375, 600, 768, 1024, 1440, 2560, 3840]) {
        await page.setViewportSize({ width, height: 900 })
        await page.waitForTimeout(150)
        expect(await spilling(page), `${width}px`).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBeLessThanOrEqual(width)
      }
    })

  test('forced colours leave these controls to the system', async ({ page }) => {
    const box = page.getByRole('checkbox', { name: 'Keep a copy' })
    await expect(box).toHaveCSS('appearance', 'none')
    await page.emulateMedia({ forcedColors: 'active' })
    await expect(box).toHaveCSS('appearance', 'auto')
    await expect(page.getByRole('button', { name: 'Cancel' })).toHaveCSS('background-image', 'none')
  })

  test('less motion makes changes at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const share = page.getByRole('switch', { name: 'Share my status' })
    await expect(share).toHaveCSS('transition-duration', '0.01s')
    await expect(share).toHaveCSS('transition-delay', '0s')
    await share.click()
    await expect.poll(() => held(share)).toBe(1)
    expect(await page.locator('progress').nth(1).evaluate((e) => getComputedStyle(e).animationName)).toBe('none')
  })

  test('works by touch, with targets big enough to press', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, baseURL: 'http://localhost:4321' })
    await page.goto(URL_)
    await page.locator('#switch .demo label').last().tap()
    await expect(page.getByRole('switch', { name: 'Share my status' })).toBeChecked()
    await page.getByRole('button', { name: 'Leave the page' }).tap()
    await page.getByRole('button', { name: 'Stay' }).tap()
    await expect(page.getByRole('dialog')).toBeHidden()
    const small = await page.locator('.demo').evaluateAll((demos) =>
      demos.flatMap((d) =>
        [...d.querySelectorAll('button, select, textarea, summary, input')]
          .map((e) => (e.matches('[type=checkbox], [type=radio]') ? e.closest('label')! : e))
          .filter((e) => e.checkVisibility() && e.getBoundingClientRect().height < 44)
          .map((e) => e.textContent!.trim()),
      ),
    )
    expect(small).toEqual([])
    await page.close()
  })
})
