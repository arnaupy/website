import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { extractText, getDocumentProxy } from 'unpdf'
import { PAPER_PDF } from '../src/links.ts'
import { LANGUAGES, pathOf, pdfOf, TEXTS } from '../src/texts/index.ts'

// A PDF cuts the lines in other places, so only the letters and numbers are compared
const plain = (text: string) => text.normalize('NFKC').replace(/[\s-]+/g, '')

for (const lang of LANGUAGES) {
  test(`${lang}: the CV page and its PDF say the same`, async ({ page }) => {
    await page.goto(pathOf(lang, '/cv'))
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

    const link = page.getByRole('link', { name: TEXTS[lang].cv.download })
    await expect(link).toHaveAttribute('href', pdfOf(lang))
    const file = await page.request.get(pdfOf(lang))
    const pdf = await extractText(await getDocumentProxy(new Uint8Array(await file.body())), { mergePages: true })
    // If this fails, run `npm run pdf`
    for (const text of await page.locator('main :is(h1, h2, h3, p, li, .when)').allTextContents()) expect(plain(pdf.text)).toContain(plain(text))
    expect(pdf.totalPages).toBeLessThanOrEqual(3)
    await expect(page.locator('article').nth(3).getByRole('link')).toHaveAttribute('href', PAPER_PDF)
    // The phone number is private
    expect(pdf.text).not.toMatch(/\+?\d{3}[ .]?\d{2,3}[ .]?\d{2,3}[ .]?\d{2,3}/)
  })
}

test('the background is white by day and black by night', async ({ page }) => {
  for (const [colorScheme, colour] of [['light', 'rgb(255, 255, 255)'], ['dark', 'rgb(4, 7, 7)']] as const) {
    await page.emulateMedia({ colorScheme })
    await page.goto('/cv')
    await expect(page.locator('html')).toHaveCSS('background-color', colour)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  }
})

test('the CV also says who I am in the format for machines', async ({ page }) => {
  await page.goto('/cv')
  const person = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
  expect(person).toMatchObject({ '@type': 'Person', name: 'Arnau Pérez', jobTitle: TEXTS.en.jobs[0]!.role })
  expect(JSON.stringify(person)).not.toContain('@gmail')
})

test('changing the language keeps the page', async ({ page }) => {
  await page.goto('/cv')
  await page.getByRole('link', { name: 'CA', exact: true }).click()
  await expect(page).toHaveURL(/\/ca\/cv$/)
})

test('an unknown address says so, in the language of the address', async ({ page }) => {
  for (const [address, lang] of [['/nope', 'en'], ['/es/nope', 'es'], ['/en', 'en'], ['/nope/cv', 'en']] as const) {
    expect((await page.goto(address))?.status()).toBe(404)
    await expect(page.getByRole('heading', { name: TEXTS[lang].notFound })).toBeVisible()
  }
})
