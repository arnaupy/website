// The landscape behind the tree: sky, stars, mountains, rocky hills with pines and a cabin.
// Two big mountains, one at each side, leave a valley in the middle for the tree. Every outline is drawn by hand
// (the numbers below) and then broken like rock, so no mountain is a copy of another.
import { n, type Point, type Random, randomFrom } from './shapes.ts'

type Layer = {
  color: number // 0 is the farthest and lightest, 5 the nearest and darkest
  line: Point[] // x goes from 0 to 1 over the landscape, and the height from 0, the ground, to 1, the highest mountain
  rough: number // how broken the line is
  ridges?: Point[][] // from a peak down: the side to the right of it is in the shade
  mist?: number
  pines?: { height: number; every: number; gap?: [from: number, to: number] } // no pines in the gap, as part of the page
  cabin?: number // where, as part of the page
}

const layers = (phone: boolean): Layer[] => [
  // Far away, at the end of the valley
  { color: 0, rough: 0.1, mist: 0.5, line: [[-0.1, 0.5], [0.3, 0.44], [0.37, 0.53], [0.42, 0.49], [0.47, 0.56], [0.53, 0.46], [0.59, 0.51], [0.64, 0.43], [0.7, 0.5], [1.1, 0.46]] },
  // On the left, a pointed one with a long shoulder towards the valley
  {
    color: 1,
    rough: 0.13,
    mist: 0.6,
    line: [[-0.1, 0.5], [-0.02, 0.6], [0.04, 0.56], [0.09, 0.7], [0.125, 0.73], [0.185, 0.93], [0.215, 0.87], [0.25, 0.77], [0.275, 0.78], [0.33, 0.56], [0.365, 0.53], [0.42, 0.33], [0.5, 0.2], [0.6, 0.1]],
    ridges: [[[0.185, 0.94], [0.178, 0.82], [0.2, 0.7], [0.186, 0.58], [0.225, 0.42], [0.21, 0.2]], [[0.275, 0.79], [0.27, 0.66], [0.3, 0.52], [0.29, 0.36], [0.33, 0.2]]],
  },
  // On the right, a wide and heavy one with a broken flat top
  {
    color: 1,
    rough: 0.12,
    mist: 0.5,
    line: [[0.4, 0.06], [0.47, 0.24], [0.52, 0.31], [0.57, 0.47], [0.605, 0.52], [0.65, 0.76], [0.675, 0.81], [0.7, 0.97], [0.735, 1], [0.765, 0.95], [0.785, 0.84], [0.835, 0.74], [0.875, 0.75], [0.93, 0.6], [1, 0.64], [1.1, 0.5]],
    ridges: [[[0.765, 0.96], [0.748, 0.84], [0.77, 0.72], [0.745, 0.56], [0.79, 0.4], [0.77, 0.2]], [[0.65, 0.77], [0.645, 0.64], [0.665, 0.54], [0.64, 0.4], [0.66, 0.28]], [[0.875, 0.76], [0.868, 0.62], [0.895, 0.5], [0.88, 0.3]]],
  },
  // Rocky hills, high at the sides and low in the valley
  { color: 2, rough: 0.2, mist: 0.28, pines: { height: 40, every: 25 }, line: [[-0.1, 0.4], [0.03, 0.44], [0.07, 0.43], [0.1, 0.35], [0.17, 0.37], [0.21, 0.3], [0.29, 0.28], [0.34, 0.2], [0.46, 0.17], [0.58, 0.14], [0.66, 0.2], [0.7, 0.27], [0.79, 0.28], [0.82, 0.36], [0.9, 0.38], [0.93, 0.45], [1.1, 0.47]] },
  { color: 3, rough: 0.2, pines: { height: 64, every: 44 }, line: [[-0.1, 0.27], [0.04, 0.25], [0.08, 0.19], [0.16, 0.2], [0.2, 0.13], [0.33, 0.1], [0.5, 0.06], [0.62, 0.1], [0.74, 0.09], [0.8, 0.16], [0.87, 0.18], [0.91, 0.27], [1.1, 0.3]] },
  { color: 4, rough: 0.1, pines: { height: 104, every: 62, gap: phone ? [0, 0.55] : [0.25, 0.86] }, cabin: phone ? 0.78 : 0.76, line: [[-0.1, 0.06], [0.1, 0.045], [0.25, 0.02], [0.5, 0.01], [0.7, 0.025], [0.85, 0.02], [1.1, 0.05]] },
  { color: 5, rough: 0.05, line: [[-0.1, -0.02], [0.3, -0.03], [0.6, -0.02], [1.1, -0.03]] },
]

/** Breaks a line like rock: every piece is broken in two at a random place, again and again, until the pieces are short. */
function broken(points: Point[], rough: number, random: Random): Point[] {
  const split = (a: Point, b: Point): Point[] => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (length < 16) return [a]
    const t = 0.35 + random() * 0.3
    const off = (random() - 0.5) * 2 * rough * Math.min(length, 190)
    const middle: Point = [a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / length) * off, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / length) * off]
    return [...split(a, middle), ...split(middle, b)]
  }
  return [...points.slice(1).flatMap((b, i) => split(points[i]!, b)), points.at(-1)!]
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

/** Long thin marks down a slope, like the strokes of a brush. */
function strokes(points: Point[], tall: number, random: Random) {
  let shape = ''
  for (let i = 6; i < points.length - 6; i += 3 + Math.floor(random() * 6)) {
    const [x, y] = points[i]!
    const down = Math.sign(points[i + 6]![1] - points[i - 6]![1]) || 1 // to the right or to the left
    const long = tall * (0.08 + random() * 0.2)
    const top = y + tall * (0.03 + random() * 0.3)
    const lean = down * long * (0.45 + random() * 0.5)
    const wide = long * (0.1 + random() * 0.14)
    shape += `M${n(x)},${n(top)} ${n(x + lean * 0.4 + wide)},${n(top + long * 0.45)} ${n(x + lean)},${n(top + long)} ${n(x + lean * 0.35 - wide * 0.4)},${n(top + long * 0.6)}Z`
  }
  return shape
}

function cabin(x: number, y: number) {
  return `<g transform="translate(${n(x)} ${n(y)})"><path d="M-17,0V-15H17V0Z" fill="var(--land5)"/><path d="M-23,-13 0,-31 23,-13Z" fill="var(--land4)"/><path d="M0,-31 23,-13H4Z" fill="var(--land5)"/><path d="M9,-25v-11h5v15Z" fill="var(--land5)"/><path d="M-10,-11h7v7h-7ZM4,-11h7v7H4Z" fill="var(--window)"/></g>`
}

/** How high the highest mountain is. */
export const mountains = (width: number) => (width < 700 ? 315 : Math.min(660, Math.max(430, width * 0.36)))

/** From 0 to 1 between two heights, little by little at both ends. Where a gradient begins suddenly, the eye sees a line. */
const soft = (value: number, from: number, to: number) => {
  const part = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return part * part * (3 - 2 * part)
}

export type Box = { left: number; right: number; top: number; bottom: number }

/** `ground` is the height on the page where the earth begins, and `deep` where it gets darker. No star goes inside `texts`, where it looks like an accent, and no mountain reaches them. */
export function drawLand(width: number, height: number, ground: number, deep: number, phone: boolean, texts: Box[]) {
  const random = randomFrom(77)
  const sky = ground - 60
  let defs = '<linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--sky0)"/><stop offset="1" stop-color="var(--sky1)"/></linearGradient>'
  let svg = `<rect width="${width}" height="${n(sky)}" fill="url(#sky)"/><rect y="${n(sky - 1)}" width="${width}" height="${height}" fill="var(--sky1)"/>`
  for (let i = 0; i < 170; i++) {
    const [x, y, r, opacity] = [random() * width, random() * sky * 0.8, 0.5 + random() * 0.9, 0.35 + random() * 0.6]
    if (texts.some((t) => x > t.left - 16 && x < t.right + 16 && y > t.top - 4 && y < t.bottom + 4)) continue
    svg += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="var(--star)" opacity="${n(opacity)}"/>`
  }

  // A phone sees only the right half of the landscape: all of it would be too narrow for such high mountains
  const wide = phone ? 900 : Math.max(width, 1000)
  const left = phone ? -470 : (width - wide) / 2
  const tall = mountains(width)
  /**
   * The colour of a mountain from its top to the ground: its shade gets lost on the way down, and then comes the mist.
   * It is only one gradient with the final colours. With one transparent layer over another, the screen rounds the colour
   * every time, and horizontal lines appear.
   */
  const colors = (id: string, color: number, shade: number, mist: number, [from, to]: readonly [number, number]) => {
    const stops = Array.from({ length: 41 }, (_, i) => {
      const height = 1 - i / 40
      const dark = shade * (1 - soft(height, 0.85, 0.25)) * 100
      const white = mist * soft(height, from, to) * 100
      return `<stop offset="${i / 40}" stop-color="color-mix(in srgb, var(--mist) ${white.toFixed(2)}%, color-mix(in srgb, var(--land2) ${dark.toFixed(2)}%, var(--land${color})))"/>`
    })
    defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${n(ground - tall)}" y2="${n(ground)}">${stops.join('')}</linearGradient>`
    return `url(#${id})`
  }
  const onPage = (points: Point[]) => points.map(([x, y]): Point => [left + x * wide, ground - y * tall])
  /** How much of its height a mountain can have to stay under the texts: 1 is all of it. */
  const room = (line: Point[]) => {
    const points = onPage(line)
    return Math.min(1, ...texts.flatMap((text) => {
      // The highest point between the sides of the text, or what there is of the mountain there
      const [start, end] = [Math.max(text.left, points[0]![0]), Math.min(text.right, points.at(-1)![0])]
      if (start >= end) return 1
      const top = Math.min(heightAt(points, start), heightAt(points, end), ...points.filter(([x]) => x > text.left && x < text.right).map(([, y]) => y))
      return top < text.bottom + 16 ? (ground - text.bottom - 16) / (ground - top) : 1
    }))
  }
  const path = (points: Point[]) => points.map((p) => `${n(p[0])},${n(p[1])}`).join(' ')

  layers(phone).forEach(({ color, line, rough, ridges, mist, pines, cabin: home }, i) => {
    const scale = color < 2 ? room(line) : 1
    const lower = (points: Point[]) => onPage(points.map(([x, y]): Point => [x, y * scale]))
    const points = broken(lower(line), rough, random)
    const shape = `M${path(points)} ${n(points.at(-1)![0])},${height + 20} ${n(points[0]![0])},${height + 20}Z`
    let trees = ''
    if (pines)
      for (let x = random() * pines.every; x < width; x += pines.every * (0.25 + random() ** 2 * 2.2)) {
        // Most are small and a few are much higher
        const h = pines.height * (0.45 + random() ** 2 * 0.95)
        if (pines.gap && x > width * pines.gap[0] && x < width * pines.gap[1]) continue
        trees += pine(x, heightAt(points, x) + 4, h, random)
      }
    const misty = ridges ? ([0.62, 0.15] as const) : ([0.5, 0.05] as const)
    // The pines go behind their hill, so nobody sees where their feet are
    svg += `<path d="${trees}" fill="var(--land${color})"/><path d="${shape}" fill="${mist ? colors(`mountain${i}`, color, 0, mist, misty) : `var(--land${color})`}"/>`
    if (ridges) {
      defs += `<clipPath id="inside${i}"><path d="${shape}"/></clipPath>`
      const shade = ridges.map((ridge) => {
        const edge = broken(lower(ridge), 0.2, random)
        const [[x0, y0], [x1, y1]] = [edge[0]!, edge.at(-1)!]
        // It is wider towards the ground, and its other side is broken too
        const other = broken([[x1 + tall * 0.42, y1], [x0 + tall * 0.27, (y0 + y1) / 2], [x0 + tall * 0.16, y0 + tall * 0.1]], 0.2, random)
        return `<path d="M${path(edge)} ${path(other)}Z"/>`
      })
      svg += `<g clip-path="url(#inside${i})"><g fill="${colors(`shade${i}`, color, 0.3, mist ?? 0, misty)}">${shade.join('')}</g><path d="${strokes(points, tall, random)}" fill="${colors(`strokes${i}`, color, 0.4, mist ?? 0, misty)}"/></g>`
    }
    if (home) svg += cabin(width * home, heightAt(points, width * home) + 5)
  })
  // Deep earth behind the contact form, stones at the sides, and rock where the page ends
  const under = (line: Point[], rough: number, color: string) => {
    const points = broken(line.map(([x, y]): Point => [x * width, y]), rough, random)
    svg += `<path d="M${path(points)} ${n(points.at(-1)![0])},${height + 20} ${n(points[0]![0])},${height + 20}Z" fill="var(--${color})"/>`
  }
  under([[-0.05, deep - 20], [0.12, deep + 14], [0.3, deep - 6], [0.47, deep + 22], [0.66, deep + 2], [0.85, deep + 24], [1.05, deep - 16]], 0.12, 'deep0')
  const side = (width - 1080) / 2 - 30
  const stone = (x: number, y: number, size: number) => {
    const corners = Array.from({ length: 7 }, (_, k): Point => {
      const turn = ((k + random() * 0.5) / 7) * 2 * Math.PI
      return [x + Math.cos(turn) * size * (0.8 + random() * 0.3), y + Math.sin(turn) * size * (0.5 + random() * 0.2)]
    })
    return `M${path(corners)}Z`
  }
  let stones = ''
  if (side > 60)
    for (let y = deep + 70; y < height - 90; y += 55 + random() * 60) stones += stone(random() > 0.5 ? random() * side : width - random() * side, y, 7 + random() ** 2 * 26)
  svg += `<path d="${stones}" fill="var(--land5)"/>`
  under([[-0.05, height - 104], [0.06, height - 88], [0.13, height - 52], [0.3, height - 40], [0.52, height - 30], [0.7, height - 44], [0.84, height - 58], [0.92, height - 96], [1.05, height - 112]], 0.2, 'deep1')
  return `<defs>${defs}</defs>${svg}`
}
