import { expect, test } from '@playwright/test'
import { figuresOver, nextNight, sunHeight } from '../src/sky/sky.ts'

const BARCELONA = { city: 'Barcelona', latitude: 41.4, longitude: 2.2 }
const SYDNEY = { city: 'Sydney', latitude: -33.9, longitude: 151.2 }
const names = (place: typeof SYDNEY, when: string) => figuresOver(place, nextNight(place, new Date(when))).map((figure) => figure.name)

test('the constellations are the ones of the place and the season', () => {
  const winter = names(BARCELONA, '2027-01-02T12:00Z')
  expect(winter).toEqual(expect.arrayContaining(['Orion', 'Cassiopeia', 'Ursa Minor']))
  expect(winter).not.toContain('Crux')
  expect(winter).not.toContain('Scorpius')
  const south = names(SYDNEY, '2027-06-20T02:00Z')
  expect(south).toEqual(expect.arrayContaining(['Crux', 'Scorpius', 'Centaurus']))
  expect(south).not.toContain('Ursa Minor')
  expect(south).not.toContain('Orion')
})

test('Orion is in the south from Barcelona, and upside down in the north from Sydney', () => {
  // When it is highest in each place. Star 5 is its shoulder (Betelgeuse) and star 16 its foot (Rigel).
  for (const [place, when, direction, shoulderIsUp] of [[BARCELONA, '2027-01-02T22:35Z', 180, true], [SYDNEY, '2027-01-02T12:40Z', 0, false]] as const) {
    const orion = figuresOver(place, new Date(when)).find((figure) => figure.name === 'Orion')!
    expect(Math.abs(((orion.direction - direction + 540) % 360) - 180)).toBeLessThan(6)
    expect(orion.stars[5]![1] < orion.stars[16]![1]).toBe(shoulderIsUp)
  }
})

test('by day it waits for the night, also where the night never comes', () => {
  const noon = new Date('2027-06-20T12:00Z')
  expect(sunHeight(BARCELONA, noon)).toBeCloseTo(72, 0) // 90 - 41.4 + 23.4
  expect(sunHeight(BARCELONA, nextNight(BARCELONA, noon))).toBeLessThan(-12)
  const night = new Date('2027-06-20T23:30Z')
  expect(nextNight(BARCELONA, night)).toEqual(night)
  const tromso = { city: 'Tromsø', latitude: 69.6, longitude: 18.9 }
  expect(sunHeight(tromso, nextNight(tromso, noon))).toBeCloseTo(3, 0)
})

test('the server reads the place that Vercel sends, and nobody keeps a copy', async ({ request }) => {
  const ask = (city: string, latitude: string, longitude: string) => request.get('/api/place', { headers: { 'x-vercel-ip-city': city, 'x-vercel-ip-latitude': latitude, 'x-vercel-ip-longitude': longitude } })
  const answer = await ask('S%C3%A3o%20Paulo', '-23.5', '-46.6')
  expect(answer.headers()['cache-control']).toContain('no-store')
  expect(await answer.json()).toEqual({ city: 'São Paulo', latitude: -23.5, longitude: -46.6 })
  expect(await (await ask('%E0%A4%A', '1', '1')).json()).toMatchObject({ city: 'Barcelona' })
  expect(await (await request.get('/api/place')).json()).toMatchObject({ city: 'Barcelona' })
})

test('the page draws the sky of the visitor, and it touches no text', async ({ page }) => {
  await page.route('**/api/place', (route) => route.fulfill({ json: { ...SYDNEY, city: '<b>Sydney</b>' } }))
  await page.clock.setFixedTime(new Date('2027-06-20T02:00Z'))
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('#stars .city')).toHaveText('<b>Sydney</b>')
  expect(await page.locator('#stars .figure').count()).toBeGreaterThan(3)
  await expect(page.locator('#stars .line').first()).toHaveCSS('stroke', 'rgb(244, 243, 220)')
  const touching = await page.evaluate(() => {
    const figures = [...document.querySelectorAll('#stars .figure')].map((figure) => figure.getBoundingClientRect())
    const texts = [...document.querySelectorAll('#projects h2, #projects li > *, #experience h2, #experience li > *')]
    return texts.filter((text) => {
      const t = text.getBoundingClientRect()
      return figures.some((f) => t.left < f.right && t.right > f.left && t.top < f.bottom && t.bottom > f.top)
    }).map((text) => text.textContent)
  })
  expect(touching).toEqual([])
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('#stars .line').first()).toHaveCSS('stroke', 'rgba(0, 0, 0, 0)')
})

test('a constellation shines and says its name only under the mouse', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto('/')
  const figure = page.locator('#stars .figure:not(.sign)').first()
  const name = figure.locator('text')
  await expect(name).toHaveCSS('opacity', '0')
  await figure.evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - 300, behavior: 'instant' }))
  const box = (await figure.locator('.dots').boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await expect(name).toHaveCSS('opacity', '1')
  await expect(figure.locator('.dots')).toHaveCSS('fill-opacity', '1')
  await expect(figure.locator('.dots')).toHaveCSS('fill', 'rgb(255, 255, 255)')
  await page.mouse.move(2, 300)
  await expect(name).toHaveCSS('opacity', '0')
  await expect(figure.locator('.dots')).toHaveCSS('fill-opacity', '0.38')
})

test('without the place the page works as before', async ({ page }) => {
  await page.route('**/api/place', (route) => route.abort())
  await page.goto('/')
  await page.evaluate(() => scrollTo({ top: 99_999, behavior: 'instant' }))
  await expect(page.locator('#roots li').last()).toHaveCSS('opacity', '1')
  await expect(page.locator('#stars .figure')).toHaveCount(0)
})
