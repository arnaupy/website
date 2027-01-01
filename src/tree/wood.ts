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
      // Two leaves break the round edge
      let shape = circleShape(cx, cy, radius)
      for (let k = 0; k < 2; k++) {
        const angle = random() * 2 * Math.PI
        shape += leafShape(cx + Math.cos(angle) * radius * 0.8, cy + Math.sin(angle) * radius * 0.8, angle + random() * 1.4 - 0.7, size * (0.7 + random() * 0.4))
      }
      svg += puff(shape, color, cx, layer * 0.1 + random() * 0.08)
    }
  })
  return svg
}

const lantern = (x: number, y: number) =>
  `<g class="lamp"><path d="M${n(x)},${n(y)}v12" stroke="var(--bark1)" stroke-width="1.5"/><path d="M${n(x - 7)},${n(y + 14)}h14l-2,17h-10Z" fill="var(--lamp)"/><path d="M${n(x - 9)},${n(y + 14)}l9,-5 9,5Z" fill="var(--bark1)"/></g>` +
  `<g class="glow"><circle cx="${n(x)}" cy="${n(y + 22)}" r="30" fill="#f5c760" opacity=".12"/><circle cx="${n(x)}" cy="${n(y + 22)}" r="17" fill="#f5c760" opacity=".2"/><path d="M${n(x - 5)},${n(y + 16)}h10l-1.5,13h-7Z" fill="#ffdf8a"/></g>`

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

/** Draws a root or a branch that gets thinner along its way, with some thin ones that grow out of it: down from a root, and up from a branch. */
function timber({ at, size }: ReturnType<typeof way>, thick: number, color: string, random: Random, shoots = 0, flare = 0, down = 1): string {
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
    const t = 0.25 + (k + random() * 0.6) * (0.6 / shoots)
    const from = at(t)
    const ahead = at(t + 0.1)
    const side = k % 2 ? 1 : -1
    const angle = Math.atan2(ahead[1] - from[1], ahead[0] - from[0]) + side * (0.45 + random() * 0.35)
    const long = size * (0.16 + random() * 0.14)
    const end: Point = [from[0] + Math.cos(angle) * long, from[1] + down * Math.abs(Math.sin(angle)) * long]
    const half: Point = [from[0] + Math.cos(angle - side * 0.3) * long * 0.5, from[1] + down * Math.abs(Math.sin(angle - side * 0.3)) * long * 0.5]
    svg += timber(way(from, end, [half, half], random), thick * (1 - t) ** 0.8 * 0.6, color, random)
  }
  return `${svg}<path fill="var(--${color})" d="M${left.join(' ')} ${right.join(' ')}Z"/>`
}

/**
 * `wide` is half the width of the trunk at the ground. The light side of the trunk goes from 0.2 to 1 of it, and the dark
 * side from -1 to 0.2. The roots start pointing down with exactly those widths, so they look like one piece with the trunk.
 */
function drawRoots(middle: number, wide: number, ground: number, studies: Point[], phone: boolean, random: Random) {
  const start = (part: number): Point => [middle + wide * part, ground - 1]
  const below = (part: number, deep: number): Point => [middle + wide * part, ground + deep]
  if (phone) {
    // One root goes down beside the texts, and sends an arm to each study
    const light = way(start(0.6), [middle + wide * 0.4, studies.at(-1)![1] + 70], [below(0.6, 90), [middle + wide * 0.2, studies.at(-1)![1] - 40]], random)
    const arms = studies.map(([x, y]) => {
      let t = 0
      while (light.at(t)[1] < y - 30) t += 0.01
      const from = light.at(t)
      return timber(way(from, [x, y], [[from[0] + 2, y - 8], [from[0] + 10, y]], random), 3.5, 'bark1', random)
    })
    const dark = way(start(-0.4), [8, ground + 150], [below(-0.4, 50), [12, ground + 80]], random)
    return timber(dark, wide * 0.6, 'bark0', random) + arms.join('') + timber(light, wide * 0.4, 'bark1', random)
  }
  // Darker ones behind, that end nowhere
  const reach = studies.at(-1)![0] - middle
  let svg = ''
  for (const [side, deep] of [[-0.3, 150], [0.34, 138]] as const)
    svg += timber(way(start(side * 0.6), [middle + reach * side, ground + deep], [below(side * 0.6, 40), [middle + reach * side * 0.75, ground + deep * 0.5]], random), wide * 0.26, 'bark0', random, 2)
  studies.forEach(([x, y], i) => {
    const side = Math.sign(i - (studies.length - 1) / 2) // -1 on the left, 0 in the middle, 1 on the right
    const far = x - middle
    const [from, thick] = side < 0 ? [-0.55, 0.45] : side > 0 ? [0.6, 0.4] : [-0.1, 0.3]
    svg += timber(way(start(from), [x, y], [below(from, 62), [x - far * 0.08, ground + 30]], random), wide * thick, side > 0 ? 'bark1' : 'bark0', random, 3)
  })
  return svg
}

/** New shoots above the top of the tree, one for each project: the opposite of the roots. They are thin, to look lighter than a job. */
function drawShoots(middle: number, top: number, projects: Point[], phone: boolean, random: Random) {
  const lastRow = Math.max(...projects.map(([, y]) => y))
  return projects
    .map(([x, y], i) => {
      let svg = ''
      if (phone) {
        // A stem beside the texts, in pieces: each one goes from its project to the next, and the last one to the tree
        const end = projects[i + 1]?.[1] ?? top
        svg += `<path class="stem" fill="var(--leaf1)" d="M${n(middle - 1.5)},${n(y + 6)}h3L${n(middle + 2.5)},${n(end + 8)}h-5Z"/>`
      }
      // The projects of the upper row are far from the tree, and only get the tip of a shoot
      const fromTree = y > lastRow - 40
      const far = x - middle
      const from: Point = phone ? [middle, y + 14] : fromTree ? [middle + Math.sign(Math.round(far)) * 22, top - 52] : [x, y + 34]
      const bend: [Point, Point] = phone
        ? [[middle + 4, y + 2], [middle + 16, y]]
        : fromTree ? [[from[0] + far * 0.18, y + 46], [x - far * 0.3, y + 34]] : [[x - 3, y + 22], [x + 2, y + 10]]
      const shoot = way(from, [x, y], bend, random)
      svg += `<g class="limb" style="transform-origin:${n(from[0])}px ${n(from[1])}px">${timber(shoot, phone || !fromTree ? 2 : 3.2, 'leaf1', random)}</g>`
      // Two leaves open at the tip, like a seedling, and some more along a long shoot
      const [px, py] = shoot.at(phone ? 0.8 : 0.9)
      svg += phone ? leaf(px, py, -75, 13, 2, 0.95) + leaf(px, py, 62, 11, 1, 1.05) : leaf(px, py, -152, 20, 1, 0.95) + leaf(px, py, -28, 20, 2, 1.05)
      if (fromTree && Math.abs(far) > 60 && !phone)
        for (const [t, angle] of [[0.45, -100], [0.58, 80], [0.72, -75]] as const) svg += leaf(...shoot.at(t), angle - Math.sign(far) * 15, 12 + random() * 3, angle > 0 ? 1 : 2, 0.45 + t * 0.6)
      return `<g class="shoot">${svg}</g>`
    })
    .join('')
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

export function drawWood({ width, content, top, ground, branches, projects, studies, phone }: Place) {
  const random = randomFrom(5)
  const middle = phone ? 36 : width / 2

  // The trunk: it bends a little, gets thicker towards the ground, and swells where a branch comes out
  const trunkX = (y: number) => middle + Math.sin(y / 130) * (phone ? 2 : 6) + Math.sin(y / 58) * (phone ? 0.8 : 2.2)
  const trunkWidth = (y: number) => {
    const t = (y - top) / (ground - top)
    const smooth = (phone ? 4 : 6) + (phone ? 13 : 20) * t + (Math.max(0, t - 0.8) / 0.2) ** 2.4 * (phone ? 8 : 20)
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
  // Two knots, where old branches were
  for (const [height, part, size] of [[0.36, -0.4, 0.3], [0.7, 0.45, 0.26]] as const) {
    const y = top + (ground - top) * height
    const [x, r] = [trunkX(y) + trunkWidth(y) * part, trunkWidth(y) * size]
    grooves += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 1.6)}" fill="var(--bark2)"/><ellipse cx="${n(x + r * 0.15)}" cy="${n(y + r * 0.2)}" rx="${n(r * 0.55)}" ry="${n(r)}" fill="var(--bark0)"/>`
  }

  const trunk =
    `<path fill="var(--bark0)" d="M${ys.map((y) => inTrunk(y, -1)).join(' ')} ${rightSide}Z"/>` +
    `<path fill="var(--bark1)" d="M${ys.map((y) => inTrunk(y, lightEdge(y))).join(' ')} ${rightSide}Z"/>` +
    grooves
  const roots = drawRoots(trunkX(ground), trunkWidth(ground), ground, studies, phone, random)

  const limbs = branches
    .map((y, i) => {
      // On a computer the branches go to the left and to the right in turns
      const side = phone || i % 2 ? 1 : -1
      const { end, boughs } = BRANCHES[i % BRANCHES.length]!
      const reach = phone ? width * 0.62 : content * 0.34
      const [lift, size] = phone ? [0.55, 0.7] : [1, 1] // on a phone there is a text just above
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
      const hook = branch.at(0.24)

      const falling = leaf(Math.min(width - 14, Math.max(4, along(1.12))), y + 6, 30, 11, 2, 0, 'fall')
      return `<g class="branch">${limb}${lantern(hook[0], hook[1] + thickness(thick, 0.24) - 1)}<g class="sway" style="transform-origin:${n(along(0.3))}px ${n(y + 24)}px;animation-delay:${-i * 1.7}s">${leaves}</g>${falling}</g>`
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

  return `<g id="root-wood">${roots}</g>${limbs}${trunk}${drawShoots(middle, top, projects, phone, randomFrom(9))}<g id="crown"><g class="limb" style="transform-origin:${n(middle)}px ${n(top + r * 1.5)}px">${forks}</g><g class="sway" style="transform-origin:${n(middle)}px ${n(crownY + r)}px">${crown}</g></g>`
}
