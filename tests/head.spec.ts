import { expect, test } from '@playwright/test'
import { LANGUAGES, pathOf, TEXTS } from '../src/texts/index.ts'

for (const lang of LANGUAGES) {
  const texts = TEXTS[lang]
  const pages = [
    { address: pathOf(lang), title: texts.title, description: texts.description },
    { address: pathOf(lang, '/cv'), title: `${texts.cv.title} · Arnau Pérez`, description: texts.cv.description },
  ]

  test(`${lang}: search engines and the previews of shared links get the right texts`, async ({ page }) => {
    for (const { address, title, description } of pages) {
      await page.goto(address)
      await expect(page).toHaveTitle(title)
      const metas = { description, 'og:title': title, 'og:description': description, 'og:type': 'website', 'og:site_name': 'Arnau Pérez', 'og:locale': texts.locale, 'og:image:alt': texts.photo, 'twitter:creator': '@arnauprz' }
      for (const [name, content] of Object.entries(metas)) {
        const meta = page.locator(`meta[name="${name}"], meta[property="${name}"]`)
        await expect(meta, `${name} of ${address}`).toHaveAttribute('content', content)
      }
      // Google cuts a longer description
      expect(description.length).toBeLessThanOrEqual(160)
      const person = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
      expect(person).toMatchObject({ '@type': 'Person', name: 'Arnau Pérez', jobTitle: texts.jobs[0]!.role, image: expect.stringMatching(/^http.+\/photo\.png$/) })
      expect(JSON.stringify(person)).not.toContain('@gmail')
    }
  })
}

test('search engines find the list of all the pages', async ({ request }) => {
  const robots = await request.get('/robots.txt')
  expect(robots.headers()['content-type']).toContain('text/plain')
  expect(await robots.text()).toMatch(/^Sitemap: http.+\/sitemap\.xml$/m)
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.headers()['content-type']).toContain('application/xml')
  const addresses = [...(await sitemap.text()).matchAll(/<loc>(.+?)<\/loc>/g)].map(([, address]) => new URL(address!).pathname)
  expect(addresses).toEqual(['', '/cv'].flatMap((page) => LANGUAGES.map((lang) => pathOf(lang, page))))
  for (const address of addresses) expect((await request.get(address)).status(), address).toBe(200)
})
