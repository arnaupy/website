import { expect, type Page, test } from '@playwright/test'

const goTo = (page: Page, y: number) => page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y)
/** Where its feet are on the page. */
const feet = (page: Page) => page.locator('#squirrel').evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).f)

test('the squirrel leaves its hole, looks at the visitor when the scroll stops, and ends on the lantern', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#wood .branch').first()).toBeAttached()
  await expect(page.locator('#squirrel')).toBeHidden()
  const job = await page.locator('#experience li').last().evaluate((e) => e.getBoundingClientRect().top + scrollY)
  const drawing = page.locator('#squirrel')
  // First it only looks out of the hole, and then it comes out
  const hole = await drawing.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).f)
  await goTo(page, hole + 20 - (await page.evaluate(() => innerHeight * 0.58)))
  await expect(drawing.locator('.peek')).toBeVisible()
  await expect(drawing.locator('.runs')).toBeHidden()
  await goTo(page, job - 200)
  await expect(drawing).toHaveClass(/looking/)
  await expect(drawing.locator('.front')).toHaveCSS('opacity', '1')
  const first = await feet(page)
  expect(first).toBeGreaterThan(hole + 60)
  // It follows the scroll down and up
  await goTo(page, job - 100)
  await expect(drawing).not.toHaveClass(/looking/)
  await expect.poll(() => feet(page)).toBeGreaterThan(first + 60)
  await goTo(page, 99_999)
  await expect(drawing).toHaveClass(/sitting/)
  const roof = await page.locator('#deepest .lamp').first().evaluate((e) => e.getBoundingClientRect().top + scrollY)
  expect(Math.abs((await feet(page)) - roof)).toBeLessThan(25)
  await goTo(page, 0)
  await expect(drawing).toBeHidden()
})

test('without movement it is already on the lantern', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('#squirrel')).toHaveClass(/sitting/)
})

for (const path of ['/', '/es', '/ca'])
  test(`the squirrel never steps on a text of ${path}`, async ({ page }, { project }) => {
    await page.setViewportSize({ width: project.name === 'phone' ? 360 : 768, height: 800 })
    await page.goto(path)
    await expect(page.locator('#wood .branch').first()).toBeAttached()
    const touched = await page.evaluate(async () => {
      const touched = new Set<string | null>()
      const texts = [...document.querySelectorAll('#experience li > *, #roots h2, #roots h3, #roots li p, #roots img, #contact h2, #contact p, #contact form')]
      const end = document.documentElement.scrollHeight - innerHeight
      for (let y = end - 1500; y <= end; y += 50) {
        scrollTo({ top: y, behavior: 'instant' })
        await new Promise((done) => setTimeout(done, 150))
        const sitting = document.querySelector('#squirrel')!.classList.contains('sitting')
        const box = document.querySelector(sitting ? '#squirrel .sits' : '#squirrel .runs')!.getBoundingClientRect()
        for (const text of texts) {
          const range = document.createRange()
          range.selectNodeContents(text)
          const t = text.matches('img, form') ? text.getBoundingClientRect() : range.getBoundingClientRect()
          if (box.width && box.left < t.right && box.right > t.left && box.top < t.bottom && box.bottom > t.top) touched.add(text.textContent || text.tagName)
        }
      }
      return [...touched]
    })
    expect(touched).toEqual([])
  })
