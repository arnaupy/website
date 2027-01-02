import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { PAPER } from '../src/links.ts'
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

test('everything grows in order: the stem before its twigs, and one job after another', async ({ page }, { project }) => {
  await page.goto('/')
  await expect(page.locator('#wood .branch').first()).toBeAttached()
  // Goes down the page step by step and writes down what is half-grown, and what grew too early
  const wrong = await page.evaluate(async (phone) => {
    const wrong: string[] = []
    const stem = document.querySelector('#stem')!
    const jobs = [...document.querySelectorAll('#experience li')]
    const scale = (e: Element) => new DOMMatrix(getComputedStyle(e).transform).a
    for (let y = 0; y < document.documentElement.scrollHeight - innerHeight; y += 60) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise((done) => setTimeout(done, 120))
      const growing = jobs.filter((job, i) => {
        const branch = document.querySelectorAll('.branch .limb')[i]!
        return scale(branch) > 0 && Number(getComputedStyle(job.lastElementChild!).opacity) < 1
      })
      if (growing.length > 1) wrong.push(`${growing.length} jobs at ${y}`)
      const hidden = phone ? 1 - Number(getComputedStyle(stem).opacity) : Number.parseFloat(getComputedStyle(stem).clipPath.slice(6)) / 100 // inset(40% ...
      for (const twig of document.querySelectorAll<SVGElement>('.shoot'))
        if (scale(twig.querySelector('.limb')!) > 0 && 1 - hidden < Number(twig.dataset.at) - 0.03) wrong.push(`a twig before the stem at ${y}`)
    }
    return wrong
  }, project.name === 'phone')
  expect(wrong).toEqual([])
  await expect(page.locator('#contact .glow, #deepest .glow')).toHaveCSS('opacity', '1')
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
  await page.getByRole('link', { name: TEXTS.en.seeCv }).focus()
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
  await expect(background).toHaveCSS('background-color', 'rgb(4, 7, 7)')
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

test('the links at the top stay while the page moves, on both pages', async ({ page }) => {
  for (const address of ['/', '/cv']) {
    await page.goto(address)
    await page.evaluate(() => scrollTo({ top: 1500, behavior: 'instant' }))
    await expect(page.getByRole('link', { name: 'CV', exact: true })).toBeInViewport()
    await expect(page.getByRole('link', { name: 'ES', exact: true })).toBeInViewport()
    expect((await page.locator('.nav').boundingBox())!.y).toBe(0)
  }
})

test('every study has its logo, and the last branch links to the paper', async ({ page }) => {
  await page.goto('/')
  const logos = page.locator('#roots img')
  await expect(logos).toHaveCount(TEXTS.en.studies.length)
  for (const logo of await logos.all()) expect(await logo.evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))).toBe(144)
  await expect(page.locator('#experience li').last().getByRole('link')).toHaveAttribute('href', PAPER)
})

test('the icon of the tab and the image of a shared link are my photo', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/icon.png')
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/photo\.png$/)
  for (const image of ['/icon.png', '/apple-touch-icon.png', '/photo.png']) expect((await request.get(image)).headers()['content-type'], image).toBe('image/png')
})
