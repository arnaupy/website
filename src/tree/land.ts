// The landscape behind the tree: sky, stars, two rows of mountains, hills with pines and a cabin.
import { n, type Point, type Random, randomFrom } from './shapes.ts'

type Layer = {
  y: number // height of the line on the page
  size: number // how tall its mountains or waves are
  color: number // 0 is the farthest and lightest, 5 the nearest and darkest
  sharp?: boolean // mountains instead of soft hills
  mist?: number
  pines?: { height: number; every: number; gap?: [from: number, to: number] } // no pines in the gap, as part of the width
  cabin?: number // where, as part of the width
}

/** The line of a hill or a row of mountains, as points from left to right. */
function ridge(width: number, { y, size, sharp }: Layer, random: Random): Point[] {
  let points: Point[] = []
  if (!sharp) {
    const a = random() * 6
    const b = random() * 6
    for (let x = -20; x <= width + 20; x += 10) points.push([x, y + Math.sin(x / 170 + a) * size * 0.6 + Math.sin(x / 67 + b) * size * 0.25])
    return points
  }
  // Peaks and valleys in turns
  let up = random() > 0.5
  for (let x = -60; x < width + 120; x += size * (0.75 + random() * 0.75)) {
    points.push([x, y + (up ? -size * (0.55 + random() * 0.45) : size * (0.1 + random() * 0.35))])
    up = !up
  }
  // Break every slope in two, three times, to make it look like rock
  for (let round = 1; round <= 3; round++) {
    points = points.flatMap((a, i) => {
      const b = points[i + 1]
      if (!b) return [a]
      const middle: Point = [(a[0] + b[0]) / 2 + (random() - 0.5) * size * 0.12, (a[1] + b[1]) / 2 + ((random() - 0.5) * size * 0.34) / round]
      return [a, middle]
    })
  }
  return points
}

/** The height of a line at one x. */
function heightAt(points: Point[], x: number) {
  const i = Math.max(1, points.findIndex((p) => p[0] >= x))
  const [a, b] = [points[i - 1]!, points[i]!]
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1)
}

function pine(x: number, y: number, h: number, random: Random) {
  const left: string[] = []
  const right: string[] = []
  for (let i = 1; i <= 8; i++) {
    const t = i / 8
    const w = h * 0.21 * t * (0.8 + random() * 0.4)
    const v = h * 0.21 * t * (0.8 + random() * 0.4)
    const level = y - h + h * 0.93 * t
    left.push(`${n(x - w)},${n(level + h * 0.025)} ${n(x - w * 0.38)},${n(level - h * 0.02)}`)
    right.unshift(`${n(x + v * 0.38)},${n(level - h * 0.02)} ${n(x + v)},${n(level + h * 0.025)}`)
  }
  return `M${n(x)},${n(y - h)} ${left.join(' ')} ${n(x - h * 0.014)},${n(y + 12)} ${n(x + h * 0.014)},${n(y + 12)} ${right.join(' ')}Z`
}

/** The shaded side of every mountain, to the right of its peak. */
function shade(points: Point[], size: number) {
  return points
    .filter(([, y], k) => {
      const [a, b] = [points[k - 4], points[k + 4]]
      const isPeak = points.slice(Math.max(0, k - 4), k + 5).every((p) => p[1] >= y)
      return a && b && isPeak && y < a[1] - size * 0.2 && y < b[1] - size * 0.2
    })
    .map(([x, y]) => `M${n(x)},${n(y - 2)} l${n(-size * 0.1)},${n(size * 0.35)} ${n(size * 0.14)},${n(size * 0.22)} ${n(-size * 0.2)},${n(size * 0.42)} ${n(size * 0.2)},${n(size * 0.5)} ${n(size * 1.9)},0Z`)
    .join('')
}

function cabin(x: number, y: number) {
  return `<g transform="translate(${n(x)} ${n(y)})"><path d="M-17,0V-15H17V0Z" fill="var(--land5)"/><path d="M-23,-13 0,-31 23,-13Z" fill="var(--land4)"/><path d="M0,-31 23,-13H4Z" fill="var(--land5)"/><path d="M9,-25v-11h5v15Z" fill="var(--land5)"/><path d="M-10,-11h7v7h-7ZM4,-11h7v7H4Z" fill="var(--window)"/></g>`
}

export type Box = { left: number; right: number; top: number; bottom: number }

/** `ground` is the height on the page where the earth begins. No star goes inside `texts`: on a letter it looks like an accent. */
export function drawLand(width: number, height: number, ground: number, phone: boolean, texts: Box[]) {
  const random = randomFrom(77)
  const sky = ground - 60
  let defs = '<linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--sky0)"/><stop offset="1" stop-color="var(--sky1)"/></linearGradient>'
  let svg = `<rect width="${width}" height="${n(sky)}" fill="url(#sky)"/><rect y="${n(sky - 1)}" width="${width}" height="${height}" fill="var(--sky1)"/>`
  for (let i = 0; i < 170; i++) {
    const [x, y, r, opacity] = [random() * width, random() * sky * 0.8, 0.5 + random() * 0.9, 0.35 + random() * 0.6]
    if (texts.some((t) => x > t.left - 4 && x < t.right + 4 && y > t.top - 4 && y < t.bottom + 4)) continue
    svg += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="var(--star)" opacity="${n(opacity)}"/>`
  }

  const layers: Layer[] = [
    { y: ground - 165, size: 86, color: 0, sharp: true, mist: 0.5 },
    { y: ground - 105, size: 72, color: 1, sharp: true, mist: 0.38 },
    { y: ground - 46, size: 14, color: 2, pines: { height: 38, every: 19 } },
    { y: ground - 8, size: 9, color: 3, pines: { height: 78, every: 40, gap: phone ? [0, 0.55] : [0.3, 0.86] }, cabin: phone ? 0.78 : 0.76 },
    { y: ground + 12, size: 5, color: 5 },
  ]
  for (const layer of layers) {
    const { y, size, color, pines } = layer
    const points = ridge(width, layer, random)
    const shape = `M${points.map((p) => `${n(p[0])},${n(p[1])}`).join(' ')} ${width + 200},${height + 20} -60,${height + 20}Z`
    let trees = ''
    if (pines)
      for (let k = 0; k < Math.round(width / pines.every); k++) {
        const x = (k + random() * 0.9) * pines.every
        const h = pines.height * (0.55 + random() * 0.6)
        if (pines.gap && x > width * pines.gap[0] && x < width * pines.gap[1]) continue
        trees += pine(x, heightAt(points, x) + 3, h, random)
      }
    svg += `<path d="${shape}" fill="var(--land${color})"/><path d="${trees}" fill="var(--land${color})"/>`
    if (layer.sharp) {
      defs += `<clipPath id="inside${color}"><path d="${shape}"/></clipPath>`
      svg += `<path clip-path="url(#inside${color})" d="${shade(points, size)}" fill="var(--land${color + 1})" opacity=".42"/>`
    }
    if (layer.mist) {
      defs += `<linearGradient id="mist${color}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${n(y - size * 0.5)}" y2="${n(y + size * 0.9)}"><stop stop-color="var(--mist)" stop-opacity="0"/><stop offset="1" stop-color="var(--mist)" stop-opacity="${layer.mist}"/></linearGradient>`
      svg += `<path d="${shape}" fill="url(#mist${color})"/>`
    }
    if (layer.cabin) svg += cabin(width * layer.cabin, heightAt(points, width * layer.cabin) + 5)
  }
  return `<defs>${defs}</defs>${svg}`
}
