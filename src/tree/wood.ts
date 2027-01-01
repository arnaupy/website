// The tree: roots, trunk, one branch for each job, and the crown.
// Every part that grows has a class (growth.ts says how it moves) and data-at, the moment when it starts, in seconds.
import { n, type Point, type Random, randomFrom } from './shapes.ts'

export type Place = {
  width: number // of the page
  content: number // of the column with the texts, in the middle of the page
  top: number // where the trunk begins
  ground: number // where the earth begins
  branches: number[] // the height of each branch
  projects: Point[] // where a shoot ends, one for each project
  studies: Point[] // where a root ends, one for each study
  lamp: number // the height where the lantern of the deepest root hangs
  phone: boolean
}

/** One leaf. It starts at x,y and points to `angle`. */
const leaf = (x: number, y: number, angle: number, size: number, color: number, at: number, className = 'leaf') =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)})"><path class="${className}" data-at="${at.toFixed(2)}" fill="var(--leaf${color})" d="M0,0C${n(size * 0.3)},${n(-size * 0.42)} ${n(size * 0.8)},${n(-size * 0.36)} ${n(size)},0C${n(size * 0.8)},${n(size * 0.36)} ${n(size * 0.3)},${n(size * 0.42)} 0,0Z"/></g>`

// x, y and size of the circles of a clump, where 1 is its radius
const PUFFS = [[0, 0, 0.9], [-0.8, 0.18, 0.66], [0.82, 0.14, 0.68], [-0.42, -0.42, 0.66], [0.44, -0.46, 0.7], [0, 0.34, 0.74], [-1.3, 0.36, 0.42], [1.32, 0.34, 0.44], [0.05, -0.72, 0.46], [-0.95, -0.2, 0.42], [1, -0.24, 0.4]] as const
// The circles are drawn three times, darker and lower first: x, y, size and colour
const SHADES = [[0, 0.16, 1, 0], [0.06, -0.06, 0.84, 1], [0.2, -0.26, 0.36, 2]] as const

/** The outline of a leaf that is already in its place, to join many in one drawing. */
function leafShape(x: number, y: number, angle: number, size: number) {
  const [cos, sin] = [Math.cos(angle) * size, Math.sin(angle) * size]
  const at = (a: number, b: number) => `${n(x + a * cos - b * sin)},${n(y + a * sin + b * cos)}`
  return `M${at(0, 0)}C${at(0.3, -0.42)} ${at(0.8, -0.36)} ${at(1, 0)}C${at(0.8, 0.36)} ${at(0.3, 0.42)} ${at(0, 0)}Z`
}
/** A circle, drawn in the same direction as the leaves: the other way round, there would be holes where they overlap. */
const circleShape = (x: number, y: number, r: number) => `M${n(x - r)},${n(y)}a${n(r)},${n(r)} 0 1 1 ${n(r * 2)},0a${n(r)},${n(r)} 0 1 1 ${n(-r * 2)},0Z`

/**
 * A mass of leaves. It opens from `from` (the trunk) outwards: `pace` is the seconds for each pixel.
 * Several leaves move together as one drawing. One movement for each leaf made the scroll slow on phones.
 */
function clump(x: number, y: number, r: number, random: Random, from: number, start: number, pace: number) {
  const size = 7 + r * 0.14 // leaves are almost the same size on a big clump and on a small one
  const puffs = PUFFS.map((p) => [x + (p[0] + (random() - 0.5) * 0.14) * r, y + (p[1] + (random() - 0.5) * 0.14) * r * 0.8, p[2] * r * (0.88 + random() * 0.24)] as const)
  const puff = (shape: string, color: number, at: number, later: number) => `<path class="puff" data-at="${(start + Math.abs(at - from) * pace + later).toFixed(2)}" fill="var(--leaf${color})" d="${shape}"/>`

  // Leaves that stick out of the edge, all around, three by three
  let svg = ''
  const groups = Math.round(4 + r * 0.05)
  for (let i = 0; i < groups; i++) {
    let shape = ''
    const middle = ((i + 0.5) / groups) * 2 * Math.PI
    for (let k = 0; k < 3; k++) {
      const turn = ((i + (k + random() * 0.7) / 3) / groups) * 2 * Math.PI
      shape += leafShape(x + Math.cos(turn) * r * 1.42, y + Math.sin(turn) * r * 0.86 + r * 0.06, turn + random() * 1.2 - 0.6, size * (0.8 + random() * 0.5))
    }
    svg += puff(shape, Math.sin(middle) > 0 ? 0 : 1 + (i % 2), x + Math.cos(middle) * r, 0.3)
  }
  SHADES.forEach(([dx, dy, scale, color], layer) => {
    for (const [px, py, pr] of puffs) {
      const [cx, cy, radius] = [px + r * dx, py + r * dy, pr * scale]
      // Some leaves break the round edge. The light ones of the crown are the biggest, and need more.
      let shape = circleShape(cx, cy, radius)
      for (let k = 0; k < (layer === 2 && r > 40 ? 6 : 2); k++) {
        const angle = random() * 2 * Math.PI
        shape += leafShape(cx + Math.cos(angle) * radius * 0.8, cy + Math.sin(angle) * radius * 0.8, angle + random() * 1.4 - 0.7, size * (0.7 + random() * 0.4))
      }
      svg += puff(shape, color, cx, layer * 0.1 + random() * 0.08)
    }
  })
  return svg
}

/** A lantern that hangs from x,y. Its glass and its metal appear first, and then the light between them. `glow` is how far the light goes. */
function lantern(x: number, y: number, glow: number, scale = 1) {
  const glass = 'M-6.5,20C-9,26 -8.5,32 -6,37H6C8.5,32 9,26 6.5,20Z'
  return (
    `<g transform="translate(${n(x)} ${n(y)}) scale(${scale})">` +
    `<path class="lamp" fill="var(--lamp)" d="${glass}"/>` +
    `<g class="glow"><circle cy="29" r="${glow}" fill="url(#light)"/><path fill="#ffd577" d="${glass}"/>` +
    `<path fill="#f09a35" d="M0,23C3.6,27.5 4.4,30 3.2,33A3.6,3.6 0 0 1 -3.2,33C-4.4,30.5 -1.6,28 0,23Z"/><path fill="#fff6d6" d="M0,28C1.8,30.4 2,31.6 1.5,33.4A1.8,1.8 0 0 1 -1.5,33.4C-2,31.6 -.8,30.4 0,28Z"/></g>` +
    // The chain, the ring, the two bars beside the glass and the wire around it. Then the roof and the foot.
    `<g class="lamp"><path fill="none" stroke="var(--metal)" stroke-width="1.3" d="M0,-2V5M0,5a3.2,3.2 0 1 0 .01,0M-6.5,20C-9,26 -8.5,32 -6,37M6.5,20C9,26 8.5,32 6,37M-8.2,28.5H8.2"/>` +
    `<path fill="var(--metal)" d="M-1.5,11h3v2C4.5,14 8,16 9.5,19.5a1,1 0 0 1 -1,1.2h-17a1,1 0 0 1 -1,-1.2C-8,16 -4.5,14 -1.5,13ZM-7.5,36.5h15v2.4h-1.5l-1.2,2.4h-9.6l-1.2,-2.4h-1.5Z"/>` +
    `<path fill="none" stroke="var(--bark1)" stroke-width="1" stroke-linecap="round" d="M1.5,14.300C4.5,15.300 6.6,16.8 7.8,18.8"/></g></g>`
  )
}
const LIGHT = '<defs><radialGradient id="light"><stop stop-color="#ffc95c" stop-opacity=".62"/><stop offset=".35" stop-color="#ffc95c" stop-opacity=".26"/><stop offset=".7" stop-color="#ffc95c" stop-opacity=".07"/><stop offset="1" stop-color="#ffc95c" stop-opacity="0"/></radialGradient></defs>'

/** The way of a root or a branch from a to b. It bends, and wanders a little. `at` says where it is, from 0 (the beginning) to 1. */
function way(a: Point, b: Point, bend: [Point, Point], random: Random, wild = 0.018) {
  const wave = random() * 6
  const size = Math.hypot(b[0] - a[0], b[1] - a[1])
  const at = (t: number): Point => {
    const u = 1 - t
    const curve = (i: 0 | 1) => u ** 3 * a[i] + 3 * u * u * t * bend[0][i] + 3 * u * t * t * bend[1][i] + t ** 3 * b[i]
    // It wanders in the middle, and not at the ends
    const wander = Math.sin(t * 11 + wave) * Math.sin(t * Math.PI) ** 2 * size * wild
    return [curve(0) + wander, curve(1) + wander]
  }
  return { at, size }
}

/** How thick a piece of wood is along its way, as half of its width. `flare` makes the beginning wider, where a branch joins the trunk. */
const thickness = (thick: number, t: number, flare = 0) => thick * (1 - t) ** 0.8 * (1 + flare * Math.exp(-t * 14)) + 0.6

/**
 * Draws a root or a branch that gets thinner along its way, with some thin ones that grow out of it: down from a root, and up from a branch.
 * `finer` is how many even thinner ones each of those has. A negative `flare` makes the beginning thin.
 */
function timber({ at, size }: ReturnType<typeof way>, thick: number, color: string, random: Random, shoots = 0, flare = 0, down = 1, finer = 0): string {
  const left: string[] = []
  const right: string[] = []
  let svg = ''
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    const [x, y] = at(t)
    const [x0, y0] = at(Math.max(0, t - 0.002))
    const [x1, y1] = at(Math.min(1, t + 0.002))
    const length = Math.hypot(x1 - x0, y1 - y0) || 1
    const half = thickness(thick, t, flare)
    const [dx, dy] = [(-(y1 - y0) / length) * half, ((x1 - x0) / length) * half]
    left.push(`${n(x + dx)},${n(y + dy)}`)
    right.unshift(`${n(x - dx)},${n(y - dy)}`)
  }
  for (let k = 0; k < shoots; k++) {
    const t = (finer ? 0.36 : 0.25) + (k + random() * 0.6) * ((finer ? 0.52 : 0.6) / shoots)
    const from = at(t)
    const ahead = at(t + 0.1)
    const side = k % 2 ? 1 : -1
    const angle = Math.atan2(ahead[1] - from[1], ahead[0] - from[0]) + side * (0.45 + random() * 0.35)
    const long = size * (0.16 + random() * 0.14)
    const end: Point = [from[0] + Math.cos(angle) * long, from[1] + down * Math.abs(Math.sin(angle)) * long]
    if (finer) end[1] = Math.min(end[1], at(1)[1] - 8) // there is a text under the end of a root
    const half: Point = [from[0] + Math.cos(angle - side * 0.3) * long * 0.5, from[1] + down * Math.abs(Math.sin(angle - side * 0.3)) * long * 0.5]
    svg += timber(way(from, end, [half, half], random), thick * (1 - t) ** 0.8 * 0.6, color, random, finer)
  }
  return `${svg}<path fill="var(--${color})" d="M${left.join(' ')} ${right.join(' ')}Z"/>`
}

/** The left or upper edge of a piece of wood that goes down. */
const outside = ({ at }: ReturnType<typeof way>, from: number, to: number, thick: number, flare: number) =>
  Array.from({ length: 21 }, (_, i): Point => {
    const t = from + ((to - from) * i) / 20
    const [[x, y], [x1, y1]] = [at(t), at(t + 0.002)]
    const length = Math.hypot(x1 - x, y1 - y) || 1
    const half = thickness(thick, t, flare)
    return [x - ((y1 - y) / length) * half, y + ((x1 - x) / length) * half]
  })

/** A thin line of light or bark that follows a piece of wood, sharp at both ends. `off` is its place, from one edge (-1) to the other (1). */
function streak({ at }: ReturnType<typeof way>, thick: number, flare: number, [from, to]: readonly [number, number], off: number, wide: number, color: string) {
  const [one, other]: [string[], string[]] = [[], []]
  for (let i = 0; i <= 16; i++) {
    const t = from + ((to - from) * i) / 16
    const [x, y] = at(t)
    const [x1, y1] = at(t + 0.002)
    const length = Math.hypot(x1 - x, y1 - y) || 1
    const half = thickness(thick, t, flare)
    const [dx, dy] = [(-(y1 - y) / length) * half, ((x1 - x) / length) * half]
    const w = wide * Math.sin((i / 16) * Math.PI) ** 0.7
    one.push(`${n(x + dx * (off - w))},${n(y + dy * (off - w))}`)
    other.unshift(`${n(x + dx * (off + w))},${n(y + dy * (off + w))}`)
  }
  return `<path fill="var(--${color})" d="M${one.join(' ')} ${other.join(' ')}Z"/>`
}

/**
 * The roots begin inside the trunk, above the ground: thin there, and with its colours, its light and its bark.
 * So nobody sees where the trunk ends and a root begins. `inside` gives a point of the trunk, like inTrunk in drawWood.
 */
function drawRoots(inside: (y: number, part: number) => Point, ground: number, studies: Point[], lamp: number, phone: boolean, random: Random) {
  type Way = ReturnType<typeof way>
  const middle = inside(ground, 0)[0]
  const wide = inside(ground, 1)[0] - middle
  const thin = -0.92

  /** `part` is where it leaves the trunk, `high` how far above the ground, and `out` how far to the side it is at the ground. */
  const plan = (part: number, high: number, out: number, end: Point, sag = 0.4, pull = 0.3) => {
    const deep = end[1] - ground
    return way(inside(ground - high, part), end, [[middle + wide * out, ground + deep * 0.15], [end[0] - (end[0] - middle) * pull, ground + deep * sag]], random, 0.026)
  }
  /** A root with its bark. `light` is for the side of the trunk in the light. */
  const paint = (wood: Way, thick: number, light: boolean, shoots: number) => {
    const side = wood.at(1)[0] < middle - 9 ? 1 : -1 // its upper side
    const line = (from: number, to: number, off: number, width: number, color: string) => streak(wood, thick, thin, [from, to], side * off, width, color)
    const body = timber(wood, thick, light ? 'bark1' : 'bark0', random, shoots, thin, 1, 2)
    return light
      ? body + line(0.08, 0.95, -0.66, 0.32, 'bark0') + line(0.02, 0.38, 0.1, 0.07, 'bark0') + line(0.12, 0.5, 0.52, 0.06, 'bark0') + line(0.34, 0.75, 0.25, 0.07, 'bark0')
      : body + line(0.1, 0.92, 0.5, 0.25, 'bark1') + line(0.02, 0.36, -0.05, 0.08, 'bark2') + line(0.1, 0.8, -0.6, 0.14, 'bark2') + line(0.14, 0.4, 0.55, 0.05, 'bark0')
  }
  /** The wood between two roots: a groove that begins in the trunk, gets wider, and ends under the ground in an arch. */
  const web = (a: Way, b: Way, high: number) => {
    const level = ground + (phone ? 14 : 30)
    const foot = (wood: Way) => {
      let t = 0
      while (t < 1 && wood.at(t)[1] < level) t += 0.01
      return wood.at(t)
    }
    const [[x0, y0], [x1, y1]] = [foot(a), foot(b)]
    const top: Point = [(a.at(0.06)[0] + b.at(0.06)[0]) / 2, ground - high]
    const half = (x0 + x1) / 2
    const arch = (y0 + y1) / 2 - Math.min(44, Math.abs(x1 - x0) * 0.75)
    const shape = (lower: number) =>
      `M${n(top[0])},${n(top[1] + lower)}Q${n((top[0] + x0) / 2 + (half - x0) * 0.25)},${n(ground - high * 0.35)} ${n(x0)},${n(y0)}Q${n(half)},${n(arch)} ${n(x1)},${n(y1)}Q${n((top[0] + x1) / 2 + (half - x1) * 0.25)},${n(ground - high * 0.35)} ${n(top[0])},${n(top[1] + lower)}Z`
    return `<path fill="var(--bark0)" d="${shape(0)}"/><path fill="var(--bark2)" d="${shape(high * 0.45)}"/>`
  }
  const webs = (ways: Way[], high: number) => ways.slice(1).map((b, i) => web(ways[i]!, b, high * (i % 2 ? 0.8 : 1))).join('')

  /** A thin root that leaves another one and goes deeper, with a lantern at its end for who writes to me. */
  const deepest = (parent: Way, t: number, x: number) => {
    const from = parent.at(t)
    const wood = way(from, [x, lamp], [[from[0] + (from[0] - parent.at(t - 0.1)[0]) * 1.5, from[1] + 50], [x - 14, lamp - 60]], random, 0.03)
    const scale = phone ? 1.3 : 1.6
    const svg = `<g id="deepest"><g class="stem">${timber(wood, 3.6, phone ? 'bark1' : 'bark0', random, 0, -0.5)}</g>${lantern(x, lamp - 4, phone ? 44 : 62, scale)}</g>`
    // The way of the squirrel: over this root, over the thin one, and to the roof of the lantern
    return { svg, trail: [...outside(parent, 0.22, t, wide * (phone ? 0.6 : 0.42), thin), ...outside(wood, 0.06, 0.9, 3.6, -0.5), [x, lamp - 4 + 13 * scale] as Point] }
  }

  if (phone) {
    // One root goes down beside the texts, and sends an arm to each study
    const last = studies.at(-1)![1]
    const far = plan(-0.55, 64, -0.95, [3, ground + 120])
    const near = plan(-0.12, 50, -0.35, [14, ground + 215])
    const main = way(inside(ground - 74, 0.3), [middle + 10, last + 76], [[middle + wide * 0.45, ground + 70], [middle - 2, last - 60]], random, 0.022)
    const short = plan(0.6, 56, 1, [middle + 42, ground + 28], 0.7)
    const arms = studies.map(([x, y]) => {
      let t = 0
      while (main.at(t)[1] < y - 30) t += 0.01
      const from = main.at(t)
      return timber(way(from, [x, y], [[from[0] + 2, y - 8], [from[0] + 10, y]], random), 3.5, 'bark1', random)
    })
    const svg = webs([far, near, main, short], 40) + paint(far, wide * 0.5, false, 2) + paint(short, wide * 0.36, true, 0) + arms.join('') + paint(near, wide * 0.42, false, 3) + paint(main, wide * 0.6, true, 0)
    return { roots: svg, ...deepest(main, 0.8, middle + 8) }
  }

  const reach = studies.at(-1)![0] - middle
  const main = studies.map((end, i) => {
    const side = Math.sign(i - (studies.length - 1) / 2) // -1 on the left, 0 in the middle, 1 on the right
    return side ? plan(side * 0.4, 150, side * 0.5, end, 0.3, 0.56) : plan(0.06, 96, 0.1, end, 0.5)
  })
  // Between the ones of the studies, two that end nowhere
  const between = [plan(-0.3, 84, -0.72, [middle - reach * 0.42, ground + 196], 0.5), plan(0.36, 78, 0.78, [middle + reach * 0.4, ground + 182], 0.5)]
  // And two near the surface, that leave a big root
  const shallow = [main[0]!, main.at(-1)!].map((big, i) => {
    const from = big.at(0.3)
    const side = i ? 1 : -1
    return way(from, [middle + side * reach * 0.84, ground + 104 + i * 10], [[from[0] + side * 40, from[1] + 22], [middle + side * reach * 0.6, ground + 62]], random, 0.028)
  })
  const all = [...main, ...between].sort((a, b) => a.at(0)[0] - b.at(0)[0])
  const svg =
    webs(all, 62) +
    shallow.map((wood, i) => paint(wood, wide * 0.34, i > 0, 4)).join('') +
    between.map((wood, i) => paint(wood, wide * 0.42, i > 0, 4)).join('') +
    main.map((wood) => paint(wood, wide * (Math.abs(wood.at(1)[0] - middle) < 9 ? 0.5 : 0.62), wood.at(1)[0] > middle + 9, 5)).join('')
  return { roots: svg, ...deepest(between[0]!, 0.66, middle - reach * 0.43) }
}

/**
 * The youngest part of the tree: a green stem that goes up from its top, with a twig for each project.
 * data-at of a twig says how much of the stem is under it, from 0 to 1: it cannot grow before the stem gets there.
 */
function drawShoots(middle: number, top: number, projects: Point[], phone: boolean, random: Random) {
  // A twig leaves the stem lower than the name of its project
  const joint = ([, y]: Point) => y + (phone ? 14 : 66)
  const tip = projects[0] ? joint(projects[0]) - (phone ? 24 : 52) : top
  const grown = (y: number) => (y - tip) / (top - tip) // 0 at the tip and 1 at the tree
  const stemX = (y: number) => middle + Math.sin(y / (phone ? 31 : 62)) * (phone ? 1.6 : 7) * Math.min(1, (1 - grown(y)) * 4)
  const stemWidth = (y: number) => (phone ? 1.2 + grown(y) * 1.4 : 1.6 + grown(y) * 3.6)

  if (!projects.length) return ''
  const ys: number[] = []
  for (let y = tip; y < top; y += 8) ys.push(y)
  ys.push(top)
  const edge = (side: number) => ys.map((y) => `${n(stemX(y) + side * stemWidth(y))},${n(y)}`)
  const stem = `<path id="stem" fill="var(--leaf1)" d="M${edge(-1).join(' ')} ${edge(1).reverse().join(' ')}Z"/>`

  const twigs = projects.map((project, i) => {
    const [x, y] = project
    const side = x > middle ? 1 : -1
    const far = Math.abs(x - middle)
    const from: Point = [stemX(joint(project)), joint(project)]
    // Each twig bends in its own way
    const bend = 0.3 + random() * 0.3
    const twig = way(from, [x, y], phone ? [[middle + 4, y + 2], [middle + 16, y]] : [[from[0] + side * far * bend, from[1] - 8], [x - side * far * 0.3, y + 26 - bend * 30]], random, 0.024)
    let svg = `<g class="limb" style="transform-origin:${n(from[0])}px ${n(from[1])}px">${timber(twig, phone ? 2 : 3.4, 'leaf1', random)}</g>`

    const ahead = side > 0 ? -12 : -168 // the direction of the tip
    const open = (t: number, angle: number, size: number, color: number, at: number) => leaf(...twig.at(t), side > 0 ? angle : 180 - angle, size * (0.9 + random() * 0.25), color, at)
    if (phone) svg += open(0.8, -75, 13, 2, 0.95) + open(0.8, 62, 11, 1, 1.05)
    else {
      svg += leaf(...twig.at(1), ahead, 20, 2, 1.1) + open(0.97, -66, 19, 1, 1) + open(0.95, 46, 17, 1, 1.05)
      for (const [t, angle, size, color] of [[0.74, -84, 16, 2], [0.62, 52, 15, 1], [0.44, -92, 14, 1], [0.3, 30, 11, 2]] as const) svg += open(t, angle + random() * 20 - 10, size, color, 0.45 + t * 0.6)
    }
    // The stem ends in two new leaves
    if (!i) svg += leaf(stemX(tip), tip + 2, -140, phone ? 11 : 19, 1, 1.1) + leaf(stemX(tip), tip + 2, -48, phone ? 12 : 22, 2, 1.2)
    return `<g class="shoot" data-at="${(1 - grown(from[1])).toFixed(2)}">${svg}</g>`
  })
  return stem + twigs.join('')
}

// The branches. Each one has its own shape: where its end is, and the boughs that come out of it, each with its leaves.
// `part` is how far from the trunk, where 1 is the whole length, and `up` the pixels above the height of the branch.
type Bough = [from: number, part: number, up: number, leaves: number]
const BRANCHES: { end: [part: number, up: number, leaves: number]; boughs: Bough[] }[] = [
  { end: [1.02, 16, 27], boughs: [[0.24, 0.4, 42, 25], [0.44, 0.64, 62, 35], [0.62, 0.86, 48, 30], [0.56, 0.72, 14, 23]] },
  { end: [0.93, 46, 29], boughs: [[0.3, 0.35, 24, 19], [0.36, 0.5, 60, 27], [0.55, 0.74, 76, 36], [0.66, 1.05, 14, 24]] },
  { end: [1.06, 4, 23], boughs: [[0.2, 0.34, 54, 28], [0.4, 0.53, 26, 24], [0.5, 0.72, 50, 35], [0.72, 0.93, 32, 27]] },
  { end: [0.98, 30, 28], boughs: [[0.32, 0.5, 70, 33], [0.3, 0.42, 20, 21], [0.52, 0.75, 46, 31], [0.6, 0.87, 72, 24]] },
]

export function drawWood({ width, content, top, ground, branches, projects, studies, lamp, phone }: Place) {
  const random = randomFrom(5)
  const middle = phone ? 36 : width / 2

  // The trunk: it bends a little, gets thicker towards the ground, and swells where a branch comes out
  const trunkX = (y: number) => middle + Math.sin(y / 130) * (phone ? 2 : 6) + Math.sin(y / 58) * (phone ? 0.8 : 2.2)
  const trunkWidth = (y: number) => {
    const t = (y - top) / (ground - top)
    const smooth = (phone ? 4 : 6) + (phone ? 13 : 20) * t + (Math.max(0, t - 0.8) / 0.2) ** 2.4 * (phone ? 5 : 13)
    const uneven = Math.min(1, (ground - y) / 90) * (Math.sin(y / 31) * 0.05 + Math.sin(y / 13) * 0.025) * smooth
    const joints = branches.reduce((sum, b) => sum + Math.exp(-(((y - b - 42) / 20) ** 2)), 0) * (phone ? 1.6 : 3.5)
    return smooth + uneven + joints
  }
  /** A point of the trunk: `part` goes from -1, its left edge, to 1, its right edge. */
  const inTrunk = (y: number, part: number) => `${n(trunkX(y) + trunkWidth(y) * part)},${n(y)}`
  const ys: number[] = []
  for (let y = top; y < ground; y += 7) ys.push(y)
  ys.push(ground)
  const rightSide = ys.map((y) => inTrunk(y, 1)).reverse().join(' ')
  // Where the light begins: not a straight line, because the bark is rough. At the ground it has to meet the root.
  const lightEdge = (y: number) => 0.2 + Math.min(1, (ground - y) / 90) * (Math.sin(y / 23) * 0.1 + Math.sin(y / 9) * 0.05)

  const bark = randomFrom(21)
  let grooves = ''
  for (let y = top + 50; y < ground - 70; y += phone ? 26 : 13) {
    const part = bark() * 1.7 - 0.85
    const long = 26 + bark() * 60
    const wide = (0.05 + bark() * 0.07) * (part < 0.2 ? 1 : 0.8)
    const end = Math.min(ground - 20, y + long)
    const half = (y + end) / 2
    grooves += `<path fill="var(--${part < lightEdge(half) ? 'bark2' : 'bark0'})" opacity=".75" d="M${inTrunk(y, part)}Q${inTrunk(half, part + wide + 0.05)} ${inTrunk(end, part + 0.04)}Q${inTrunk(half, part - wide + 0.05)} ${inTrunk(y, part)}Z"/>`
  }
  // A knot, where an old branch was
  {
    const y = top + (ground - top) * 0.36
    const [x, r] = [trunkX(y) - trunkWidth(y) * 0.4, trunkWidth(y) * 0.3]
    grooves += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 1.6)}" fill="var(--bark2)"/><ellipse cx="${n(x + r * 0.15)}" cy="${n(y + r * 0.2)}" rx="${n(r * 0.55)}" ry="${n(r)}" fill="var(--bark0)"/>`
  }
  // And a hollow, where the squirrel lives: a rim of bark around the dark
  const holeY = top + (ground - top) * 0.7
  const wideHere = trunkWidth(holeY)
  const hole = { x: trunkX(holeY) + wideHere * 0.3, y: holeY, rx: wideHere * 0.42, ry: wideHere * 0.56 }
  const ring = (more: number, color: string) => `<ellipse cx="${n(hole.x)}" cy="${n(hole.y)}" rx="${n(hole.rx + more)}" ry="${n(hole.ry + more * 1.3)}" fill="${color}"/>`
  grooves += ring(phone ? 2 : 3.4, 'var(--bark2)') + ring(phone ? 1.2 : 2, 'var(--bark1)') + ring(0, '#130d0b')

  const trunk =
    `<path fill="var(--bark0)" d="M${ys.map((y) => inTrunk(y, -1)).join(' ')} ${rightSide}Z"/>` +
    `<path fill="var(--bark1)" d="M${ys.map((y) => inTrunk(y, lightEdge(y))).join(' ')} ${rightSide}Z"/>` +
    grooves
  const inside = (y: number, part: number): Point => [trunkX(y) + trunkWidth(y) * part, y]
  const { roots, svg: deepest, trail: down } = drawRoots(inside, ground, studies, lamp, phone, randomFrom(12))

  const limbs = branches
    .map((y, i) => {
      // On a computer the branches go to the left and to the right in turns
      const side = phone || i % 2 ? 1 : -1
      const { end, boughs } = BRANCHES[i % BRANCHES.length]!
      const reach = phone ? width * 0.62 : content * 0.34
      const [lift, size] = phone ? [0.45, 0.68] : [1, 1] // on a phone there is a text just above
      const x = trunkX(y + 40)
      const along = (part: number) => x + side * reach * part
      const thick = trunkWidth(y + 40) * 0.46 + 2.5
      // The branch leaves the trunk upwards, bends under its weight, and its end looks for the light
      const branch = way([x, y + 44], [along(end[0]), y - end[1] * lift + 4], [[along(0.2), y + 8], [along(0.58), y + 30 - end[1] * lift * 0.5]], random, 0.026)
      /** A thin piece that follows a branch from one place to another, `off` its middle: for the light and the bark. */
      const beside = (wood: ReturnType<typeof way>, of: number, flare: number, off: number, from = 0, to = 1) => ({
        ...wood,
        at: (t: number): Point => {
          const place = from + (to - from) * t
          const [px, py] = wood.at(place)
          return [px, py + thickness(of, place, flare) * off]
        },
      })
      // The boughs leave in the direction of the branch and then turn up, and carry the leaves
      const arms = boughs.map(([from, part, up]) => {
        const start = branch.at(from)
        const to: Point = [along(part), y - up * lift + 6]
        const half = (to[0] - start[0]) * 0.55
        const of = thickness(thick, from) * 0.62
        const bough = way(start, to, [[start[0] + half, start[1] - 2], [to[0] - half * 0.3, to[1] + (start[1] - to[1]) * 0.45]], random, 0.03)
        return timber(bough, of, 'bark0', random, 2, 0, -1) + timber(beside(bough, of, 0, -0.4), of * 0.34, 'bark1', random)
      })
      const marks = [[0.05, 0.3, 0.25], [0.2, 0.5, -0.1], [0.42, 0.7, 0.3]] as const
      const grain = marks.map(([from, to, off]) => timber(beside(branch, thick, 0.9, off, from, to), 0.9, 'bark2', random))
      const limb = `<g class="limb" style="transform-origin:${n(x)}px ${n(y + 44)}px">${arms.join('')}${timber(branch, thick, 'bark0', random, 0, 0.9)}${timber(beside(branch, thick, 0.9, -0.42), thick * 0.42, 'bark1', random, 0, 0.6)}${grain.join('')}</g>`

      let leaves = ''
      for (let k = 0; k < 9; k++) {
        const part = 0.34 + k * 0.07
        const angle = (side > 0 ? 0 : 180) + (k % 2 ? -1 : 1) * (48 + random() * 22)
        leaves += leaf(...branch.at(part), angle, 10 + random() * 5, 1 + (k % 2), 0.55 + part * 0.45)
      }
      for (const [part, up, r] of [end, ...boughs.map(([, ...leaves]) => leaves)]) leaves += clump(along(part), y - up * lift, r * size, random, x, 0.55, 0.75 / reach)
      const hang = phone ? 0.15 : 0.22 // near the trunk, away from the date of the job
      const hook = branch.at(hang)

      const falling = leaf(Math.min(width - 14, Math.max(4, along(1.12))), y + 6, 30, 11, 2, 0, 'fall')
      return `<g class="branch">${limb}${lantern(hook[0], hook[1] + thickness(thick, hang) - 1, phone ? 36 : 44)}<g class="sway" style="transform-origin:${n(along(0.3))}px ${n(y + 24)}px;animation-delay:${-i * 1.7}s">${leaves}</g>${falling}</g>`
    })
    .join('')

  const r = phone ? 25 : 60
  const crownY = top + (phone ? 8 : -6)
  const pace = 0.5 / (r * 2.4)
  const forks = ([[-1.15, 0.5], [-0.5, 0], [0.55, -0.05], [1.2, 0.45]] as const)
    .map(([dx, dy], i) => {
      const from: Point = [trunkX(top + r * (1.5 - (i % 3) * 0.12)), top + r * (1.5 - (i % 3) * 0.12)]
      const to: Point = [middle + r * dx, crownY + r * dy]
      return timber(way(from, to, [[from[0] + r * dx * 0.12, from[1] - r * 0.4], [to[0] - r * dx * 0.2, to[1] + r * 0.35]], random), trunkWidth(top + r) * 0.62, dx > 0 ? 'bark1' : 'bark0', random)
    })
    .join('')
  const crown =
    clump(middle - r * (phone ? 0.1 : 1.15), crownY + r * 0.42, r * 0.78, random, middle, 0.1, pace) +
    clump(middle + r * 1.18, crownY + r * 0.38, r * 0.78, random, middle, 0.1, pace) +
    clump(middle - r * 0.35, crownY - r * 0.2, r * 0.85, random, middle, 0.2, pace) +
    clump(middle + r * 0.42, crownY - r * 0.48, r * 0.86, random, middle, 0.3, pace)

  // Over the ground the roots are part of the trunk, so that piece is always there. Only what is under the ground grows (growth.ts).
  const foot = `<clipPath id="over-ground"><rect width="${n(width)}" height="${n(ground)}"/></clipPath><use id="foot" href="#root-shapes" clip-path="url(#over-ground)"/>`
  // The squirrel goes around the trunk to its left edge, and down to the roots
  const trail: Point[] = [[hole.x, hole.y], ...ys.filter((y) => y > hole.y + (phone ? 60 : 96) && y < ground - 110).map((y) => inside(y, -1)), ...down]
  const svg = `${LIGHT}${limbs}${trunk}${foot}<g id="root-wood"><g id="root-shapes">${roots}</g></g>${deepest}${drawShoots(middle, top, projects, phone, randomFrom(9))}<g id="crown"><g class="limb" style="transform-origin:${n(middle)}px ${n(top + r * 1.5)}px">${forks}</g><g class="sway" style="transform-origin:${n(middle)}px ${n(crownY + r)}px">${crown}</g></g>`
  return { svg, trail, hole }
}
