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

  test(`${lang}: no text touches a drawing, also with six projects`, async ({ page }, { project }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    // The narrowest of each design, where the texts need the most lines
    await page.setViewportSize({ width: project.name === 'phone' ? 360 : 768, height: 900 })
    await page.goto(pathOf(lang))
    await page.addStyleTag({ content: '.sway { animation: none !important }' })
    await expect(page.locator('#wood .branch')).toHaveCount(texts.jobs.length)
    // Six projects with long descriptions, the most that GitHub lets me pin. The page draws the tree again when its size changes.
    await page.evaluate(() => {
      const list = document.querySelector('#projects ul')!
      while (list.children.length < 6) list.append(list.children[0]!.cloneNode(true))
      for (const text of list.querySelectorAll('p:not(.language)')) text.textContent = 'Stop nodding along to AI. /teach makes it question you until you can explain it yourself. For Claude Code, Codex, Cursor and more.'
    })
    await expect(page.locator('#wood .shoot')).toHaveCount(6)
    const touching = await page.evaluate(() => {
      const box = (selector: string) => [...document.querySelectorAll(selector)].map((e) => ({ name: e.textContent, ...e.getBoundingClientRect().toJSON() }) as DOMRect & { name: string })
      const leaves = box('.puff, .leaf')
      const land = [...document.querySelectorAll<SVGPathElement>('#land > path')]
      const page = document.querySelector('.home')!.getBoundingClientRect()
      const onLand = (t: DOMRect) => [0, 0.25, 0.5, 0.75, 1].some((part) => land.some((shape) => shape.isPointInFill(new DOMPoint(t.left + t.width * part - page.left, t.bottom - page.top))))
      return box('#projects h2, #projects li > *, #experience h2, #experience li > *')
        .filter((t) => onLand(t) || leaves.some((l) => t.left < l.right && t.right > l.left && t.top < l.bottom && t.bottom > l.top))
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

test('the first screen is black by night and white by day, and fades out while the tree appears', async ({ page }) => {
  const intro = page.locator('.intro')
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(intro).toHaveCSS('background-color', 'rgb(4, 7, 7)')
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const name = page.locator('.hero')
  const crown = page.locator('#crown .puff').last()
  await expect(intro).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(crown).toHaveCSS('transform', 'matrix(0, 0, 0, 0, 0, 0)')
  await page.getByRole('link', { name: TEXTS.en.more }).click()
  await expect(name).toHaveCSS('opacity', '0')
  await expect(intro).toHaveCSS('background-color', 'rgba(255, 255, 255, 0)')
  await expect(crown).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
  await expect(page.locator('#projects li').first()).toHaveCSS('opacity', '1')
  // Somebody who comes back with the keyboard sees where they are
  await page.getByRole('link', { name: 'CV', exact: true }).focus()
  await expect(name).toHaveCSS('opacity', '1')
})

test('scrolling before the first drawing does not stop the tree', async ({ page }) => {
  // A slow device: the drawing comes half a second late
  await page.addInitScript(() => {
    const Original = ResizeObserver
    window.ResizeObserver = class extends Original {
      constructor(callback: ResizeObserverCallback) {
        super((...data) => setTimeout(() => callback(...data), 500))
      }
    }
  })
  await page.goto('/')
  await expect(page.locator('.grows')).toBeVisible()
  await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }))
  await expect(page.locator('#wood .branch').first()).toBeAttached()
  await page.evaluate(() => scrollTo({ top: 99_999, behavior: 'instant' }))
  await expect(page.locator('.hero')).toHaveCSS('opacity', '0')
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

test('the projects are the ones pinned on GitHub, never a private one', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#projects li a')).toHaveText(['first', 'without-description'])
  await expect(page.getByText('About first')).toBeVisible()
  await expect(page.locator('#projects .language')).toHaveText(['Python'])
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
