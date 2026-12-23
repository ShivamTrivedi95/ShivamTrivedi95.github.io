// Prints resume.html to a PDF beside it. The resume is kept outside this repo, two folders up.
// Copy the result to public/ to put it on the site.
import { chromium } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const folder = new URL('../../../resume-public/', import.meta.url)
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
await page.goto(new URL('resume.html', folder).href)
await page.pdf({ path: fileURLToPath(new URL('Shivam_Trivedi_Resume.pdf', folder)), preferCSSPageSize: true, tagged: true })
await browser.close()
