import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { LANGUAGES, pathOf, TEXTS } from '../src/texts/index.ts'
import { APP_WITHOUT_GITHUB } from './settings.ts'

for (const lang of LANGUAGES) {
  const texts = TEXTS[lang]

  test(`${lang}: the home page is complete`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
    await page.emulateMedia({ reducedMotion: 'reduce' }) // the whole tree at once
    await page.goto(pathOf(lang))

    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Arnau Pérez')
    await expect(page.locator('#experience li')).toHaveCount(texts.jobs.length)
    await expect(page.locator('#wood .branch')).toHaveCount(texts.jobs.length)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    expect(errors).toEqual([])
  })

  test(`${lang}: no text of a job touches a drawing`, async ({ page }, { project }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    // The narrowest of each design, where the texts need the most lines
    await page.setViewportSize({ width: project.name === 'phone' ? 360 : 768, height: 900 })
    await page.goto(pathOf(lang))
    await page.addStyleTag({ content: '.sway { animation: none !important }' })
    await expect(page.locator('#wood .branch')).toHaveCount(texts.jobs.length)
    const touching = await page.evaluate(() => {
      const box = (selector: string) => [...document.querySelectorAll(selector)].map((e) => ({ name: e.textContent, ...e.getBoundingClientRect().toJSON() }) as DOMRect & { name: string })
      const leaves = box('.puff, .leaf')
      // The mountains are the first drawing after the stars, and their highest point is enough
      const mountains = box('#land > path')[0]!
      return box('#projects h2, #projects li > *, #experience h2, #experience li > *')
        .filter((t) => t.bottom > mountains.top || leaves.some((l) => t.left < l.right && t.right > l.left && t.top < l.bottom && t.bottom > l.top))
        .map((t) => t.name)
    })
    expect(touching).toEqual([])
  })
}

test('the tree grows when scrolling down and folds back when scrolling up', async ({ page }) => {
  await page.goto('/')
  const job = page.locator('#experience li').nth(2)
  const text = job.locator('p')
  const branch = page.locator('#wood .branch').nth(2).locator('.limb')
  const top = await job.evaluate((e) => e.getBoundingClientRect().top + scrollY)
  const goTo = (y: number) => page.evaluate((to) => scrollTo({ top: to, behavior: 'instant' }), y)

  await expect(text).toHaveCSS('opacity', '0')
  await expect(branch).toHaveCSS('transform', 'matrix(0, 0, 0, 0, 0, 0)')
  await goTo(top - 100)
  await expect(text).toHaveCSS('opacity', '1')
  await expect(branch).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
  await goTo(0)
  await expect(text).toHaveCSS('opacity', '0')
  await expect(branch).toHaveCSS('transform', 'matrix(0, 0, 0, 0, 0, 0)')
  // The roots, at the end of the page, also grow whole
  await goTo(99_999)
  await expect(page.locator('#roots li').last()).toHaveCSS('opacity', '1')
})

test('day and night: it follows the device, and the button is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  const background = page.locator('html')
  await expect(background).toHaveCSS('background-color', 'rgb(13, 31, 43)')
  await page.getByRole('button', { name: TEXTS.en.nav.mode }).click()
  await expect(background).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await page.goto('/cv')
  await expect(background).toHaveCSS('background-color', 'rgb(255, 255, 255)')
})

test('the projects come from GitHub, without the hidden ones', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#projects li a')).toHaveText(['first', 'without-description'])
  await expect(page.getByText('About first')).toBeVisible()
})

test('if GitHub fails, the page still works and its status asks Vercel to keep the last copy', async ({ page }) => {
  const response = await page.goto(APP_WITHOUT_GITHUB)
  expect(response?.status()).toBe(503)
  await expect(page.getByRole('link', { name: TEXTS.en.allProjects })).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('every text can be read', async ({ page }) => {
    await page.goto('/')
    for (const job of TEXTS.en.jobs) await expect(page.getByText(job.summary)).toBeVisible()
    await expect(page.getByText('About first')).toBeVisible()
  })
})
