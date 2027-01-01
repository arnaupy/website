import { expect, type Page, test } from '@playwright/test'
import { TEXTS } from '../src/texts/index.ts'

const height = (page: Page) => page.evaluate(() => scrollY)
const more = (page: Page) => page.getByRole('link', { name: TEXTS.en.more })
const projects = (page: Page) => page.evaluate(() => document.querySelector<HTMLElement>('#projects')!.offsetTop)

const controls: [name: string, use: (page: Page) => Promise<void>][] = [
  ['the wheel', (page) => page.mouse.wheel(0, 40)],
  ['a click', (page) => page.mouse.click(5, 300)],
  ['a key', (page) => page.keyboard.press('Shift')],
  ['the scroll bar', (page) => page.evaluate(() => scrollBy({ top: -200, behavior: 'instant' }))],
]
for (const [name, use] of controls)
  test(`the page goes down by itself until the visitor uses ${name}`, async ({ page, isMobile }) => {
    test.skip(isMobile && name === 'the wheel', 'a phone has no wheel')
    await page.goto('/')
    await expect(page.locator('#wood .branch').first()).toBeAttached()
    await more(page).click()
    const start = await projects(page)
    await expect.poll(() => height(page)).toBeGreaterThan(start)
    await page.mouse.move(200, 200) // this does not stop it
    const moving = await height(page)
    await expect.poll(() => height(page)).toBeGreaterThan(moving + 40)
    await use(page)
    await page.waitForTimeout(300)
    const stopped = await height(page)
    await page.waitForTimeout(400)
    expect(await height(page)).toBe(stopped)
  })

test('with the keyboard, or without movement, the link only goes to the projects', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await more(page).click()
  await expect(page).toHaveURL(/#projects$/)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/es')
  await page.getByRole('link', { name: TEXTS.es.more }).press('Enter')
  await expect(page).toHaveURL(/#projects$/)
})
