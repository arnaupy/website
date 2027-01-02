import { expect, type Page, test } from '@playwright/test'
import { GITHUB, LINKEDIN, X } from '../src/links.ts'
import { TEXTS } from '../src/texts/index.ts'
import { APP, FAKES } from './settings.ts'

const texts = TEXTS.en.contact

async function write(page: Page, email: string) {
  await page.goto('/')
  await page.getByLabel(texts.email).fill(email)
  await page.getByLabel(texts.message).fill('Hello\nfrom a test')
  await page.waitForTimeout(2_100) // faster than two seconds looks like a robot
  await page.getByRole('button', { name: texts.send }).click()
}
const sentBy = async (page: Page, email: string) => (await (await page.request.get(`${FAKES}/sent`)).json()).filter((sent: { reply_to: string }) => sent.reply_to === email)

test('a message arrives in my email', async ({ page }, { project, repeatEachIndex }) => {
  const email = `visitor-${project.name}-${repeatEachIndex}@example.com`
  await write(page, email)
  await expect(page.getByText(texts.sent)).toBeVisible()
  await expect(page.getByRole('status')).toBeFocused()
  await expect(page.getByLabel(texts.message)).toBeHidden()
  expect(await sentBy(page, email)).toMatchObject([{ to: '01arnauperez@gmail.com', text: 'Hello\nfrom a test' }])
})

test('if it cannot be sent, the page says so and keeps the message', async ({ page }) => {
  await write(page, 'fail@example.com')
  await expect(page.getByText(texts.failed)).toBeVisible()
  await expect(page.getByRole('status').getByRole('link')).toHaveAttribute('href', 'mailto:01arnauperez@gmail.com')
  await expect(page.getByLabel(texts.message)).toHaveValue('Hello\nfrom a test')
})

test('if the limit stops it, the page says to wait and keeps the message', async ({ page }) => {
  // The limit is in the Vercel firewall, so here the answer is a fake one
  await page.route('**/api/contact', (route) => route.fulfill({ status: 429 }))
  await write(page, 'limited@example.com')
  await expect(page.getByText(texts.limited)).toBeVisible()
  await expect(page.getByText(texts.failed)).toBeHidden()
  await expect(page.getByLabel(texts.message)).toHaveValue('Hello\nfrom a test')
})

test('spam, wrong data and other sites are not sent', async ({ page }, { project, repeatEachIndex }) => {
  const email = `robot-${project.name}-${repeatEachIndex}@example.com`
  const post = async (data: object, origin = APP) => (await page.request.post('/api/contact', { headers: { origin }, data: { email, message: 'Buy', website: '', seconds: 30, ...data } })).status()
  expect(await post({ website: 'https://spam.example' })).toBe(204)
  expect(await post({ seconds: 0.1 })).toBe(204)
  expect(await post({ seconds: undefined })).toBe(204)
  expect(await post({ message: ' ' })).toBe(400)
  expect(await post({ message: 'x'.repeat(5_001) })).toBe(400)
  expect(await post({ email: 'a@b.com, c@d.com' })).toBe(400)
  expect(await post({}, 'https://other.example')).toBe(403)
  expect(await sentBy(page, email)).toEqual([])
})

test('the logos are links with the name of their site', async ({ page }) => {
  await page.goto('/')
  for (const [name, address] of [['LinkedIn', LINKEDIN], ['GitHub', GITHUB], ['X', X]] as const) await expect(page.locator('#contact').getByRole('link', { name, exact: true })).toHaveAttribute('href', address)
})
