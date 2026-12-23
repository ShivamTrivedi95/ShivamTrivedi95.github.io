import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

const FILES = { 'quiet-week': 15, 'team-month': 217, 'conference-week': 2000, 'festival-month': 5000, 'awkward-week': 26 }
const PAGE = '/work/daymark/'

for (const [id, count] of Object.entries(FILES))
  test(`the ${id} calendar downloads with the events it promises, on current dates`, async ({ page }) => {
    // Months from when the site was built, so a copy made then would fail.
    await page.clock.setFixedTime(new Date(2031, 4, 14, 12))
    await page.goto(PAGE)
    const row = page.locator('.samples li', { has: page.locator(`a[download="${id}.ics"]`) })
    await expect(row).toContainText(`${count.toLocaleString('en')} events`)
    const waiting = page.waitForEvent('download')
    await row.getByRole('link').click()
    const file = await waiting
    expect(file.suggestedFilename()).toBe(`${id}.ics`)
    const ics = readFileSync(await file.path(), 'utf8')
    // A moved repeat belongs to an event already counted.
    const events = ics.split('BEGIN:VEVENT').slice(1).filter((e) => !e.includes('RECURRENCE-ID'))
    expect(events.length).toBe(count)
    expect(events[0]).toMatch(id === 'festival-month' ? /DTSTART;VALUE=DATE:20310501/ : /DTSTART[^:]*:20310512/)
    for (const line of ics.split('\r\n')) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75)
  })

test('without JavaScript, every calendar is still a real file', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL: 'http://localhost:4321' })
  await page.goto(PAGE)
  for (const link of await page.locator('.samples a').all()) {
    const file = await page.request.get(new URL((await link.getAttribute('href'))!, page.url()).href)
    expect(await file.text()).toContain('BEGIN:VCALENDAR')
  }
  await page.close()
})
