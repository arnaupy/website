// Draws the constellations in the free places of the sky. The top of the landscape is the sky over your head and the
// mountains are the horizon, so the height of each one is near its real one. Its shape, size and turn are the real ones.
import type { Box } from '../tree/land.ts'
import { n } from '../tree/shapes.ts'
import type { Figure } from './sky.ts'

type Sky = { width: number; top: number; bottom: number; phone: boolean; busy: Box[] }

const clean = (text: string) => text.replace(/[&<>]/g, (letter) => `&#${letter.charCodeAt(0)};`)

/** The drawing, and the heights on the page between which each part of it is. `title` goes over the name of the city. */
export function drawSky(figures: Figure[], title: string, city: string, south: boolean, { width, top, bottom, phone, busy }: Sky) {
  const taken = [...busy]
  const gap = phone ? 14 : 24
  const edge = phone ? 18 : 32
  /** The free place nearest to x,y for something of this size, or nothing if it is too far up or down. */
  const placeFor = (x: number, y: number, wide: number, high: number, reach: number) => {
    let best: { box: Box; away: number } | undefined
    for (let left = edge; left + wide <= width - edge; left += 12)
      for (let up = top; up + high <= bottom; up += 12) {
        const box = { left, right: left + wide, top: up, bottom: up + high }
        const down = Math.abs(up + high / 2 - y)
        const away = down * 2 + Math.abs(left + wide / 2 - x)
        if (down > reach || (best && away >= best.away)) continue
        if (taken.some((t) => box.left < t.right + gap && box.right > t.left - gap && box.top < t.bottom + gap && box.bottom > t.top - gap)) continue
        best = { box, away }
      }
    if (best) taken.push(best.box)
    return best?.box
  }

  const parts: { top: number; bottom: number }[] = []
  let svg = ''
  const sign = placeFor(width / 2, top, Math.max(title.length * 7.2, city.length * 11), 48, bottom - top)
  if (sign) {
    const x = n((sign.left + sign.right) / 2)
    svg += `<g class="figure sign"><text x="${x}" y="${n(sign.top + 14)}">${clean(title)}</text><text class="city" x="${x}" y="${n(sign.top + 41)}">${clean(city)}</text></g>`
    parts.push(sign)
  }
  const size = phone ? 3.7 : 7 // pixels for each degree of the sky, the same for all
  let left = phone ? 7 : 10
  for (const { name, height, direction, stars, lines } of figures) {
    if (!left) break
    const [xs, ys] = [stars.map((star) => star[0] * size), stars.map((star) => star[1] * size)]
    const [west, high] = [Math.min(...xs), Math.min(...ys)]
    const wide = Math.max(Math.max(...xs) - west, name.length * 7.5)
    const tall = Math.max(...ys) - high + 26 // and its name below
    // In the middle of the page is the side where the sun passes: the south, or the north from the other half of the Earth
    const turn = ((direction - (south ? 0 : 180) + 540) % 360) - 180
    const box = placeFor(width * (0.5 + turn / 360), top + (1 - height / 90) * (bottom - top), wide, tall, (bottom - top) * 0.3)
    if (!box) continue
    left--
    const shift = box.left + (wide - (Math.max(...xs) - west)) / 2 - west
    const at = (i: number) => `${n(xs[i]! + shift)},${n(ys[i]! - high + box.top)}`
    const dots = stars.map(([, , magnitude], i) => {
      const [x, y] = at(i).split(',')
      return `<circle cx="${x}" cy="${y}" r="${n(Math.max(1, 3.1 - magnitude * 0.45))}"/>`
    })
    svg += `<g class="figure">${lines.map((line) => `<path class="line" pathLength="1" d="M${line.map(at).join(' ')}"/>`).join('')}<g class="dots">${dots.join('')}</g><text x="${n((box.left + box.right) / 2)}" y="${n(box.bottom - 4)}">${name}</text></g>`
    parts.push(box)
  }
  return { svg, parts }
}
