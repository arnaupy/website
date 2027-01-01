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

// x, y and size of the eight circles of a clump, where 1 is its radius
const PUFFS = [[0, 0, 1], [-0.85, 0.15, 0.72], [0.85, 0.12, 0.74], [-0.45, -0.5, 0.75], [0.48, -0.52, 0.78], [0, 0.35, 0.8], [-1.35, 0.35, 0.45], [1.35, 0.33, 0.46]] as const
// The circles are drawn three times, darker and lower first: x, y, size and colour
const SHADES = [[0, 0.2, 1, 0], [0.05, -0.02, 0.9, 1], [0.24, -0.26, 0.5, 2]] as const

/** A round mass of leaves. It opens from `from` (the trunk) outwards: `pace` is the seconds for each pixel. */
function clump(x: number, y: number, r: number, random: Random, from: number, start: number, pace: number) {
  let svg = ''
  const puffs = PUFFS.map((p) => [x + p[0] * r, y + p[1] * r * 0.8, p[2] * r * (0.9 + random() * 0.2)] as const)
  for (let i = 0; i < 9; i++) {
    const turn = i / 9 + random() * 0.06
    const [dx, dy] = [Math.cos(turn * 2 * Math.PI) * r, Math.sin(turn * 2 * Math.PI) * r]
    svg += leaf(x + dx * 1.35, y + dy * 0.85 + r * 0.1, turn * 360 + random() * 30 - 15, r * (0.42 + random() * 0.2), i % 3, start + Math.abs(x + dx - from) * pace + 0.35)
  }
  SHADES.forEach(([dx, dy, size, color], i) => {
    for (const [px, py, pr] of puffs) {
      const cx = px + r * dx
      const at = start + Math.abs(cx - from) * pace + i * 0.1 + random() * 0.08
      svg += `<circle class="puff" data-at="${at.toFixed(2)}" fill="var(--leaf${color})" cx="${n(cx)}" cy="${n(py + r * dy)}" r="${n(pr * size)}"/>`
    }
  })
  return svg
}

const lantern = (x: number, y: number) =>
  `<g class="lamp"><path d="M${n(x)},${n(y)}v12" stroke="var(--bark1)" stroke-width="1.5"/><path d="M${n(x - 7)},${n(y + 14)}h14l-2,17h-10Z" fill="var(--lamp)"/><path d="M${n(x - 9)},${n(y + 14)}l9,-5 9,5Z" fill="var(--bark1)"/></g>` +
  `<g class="glow"><circle cx="${n(x)}" cy="${n(y + 22)}" r="30" fill="#f5c760" opacity=".12"/><circle cx="${n(x)}" cy="${n(y + 22)}" r="17" fill="#f5c760" opacity=".2"/><path d="M${n(x - 5)},${n(y + 16)}h10l-1.5,13h-7Z" fill="#ffdf8a"/></g>`

/** The way of a root from a to b. It bends, and wanders a little. `at` says where it is, from 0 (the beginning) to 1. */
function way(a: Point, b: Point, bend: [Point, Point], random: Random) {
  const wave = random() * 6
  const size = Math.hypot(b[0] - a[0], b[1] - a[1])
  const at = (t: number): Point => {
    const u = 1 - t
    const curve = (i: 0 | 1) => u ** 3 * a[i] + 3 * u * u * t * bend[0][i] + 3 * u * t * t * bend[1][i] + t ** 3 * b[i]
    // It wanders in the middle, and not at the ends
    const wander = Math.sin(t * 11 + wave) * Math.sin(t * Math.PI) ** 2 * size * 0.018
    return [curve(0) + wander, curve(1) + wander]
  }
  return { at, size }
}

/** Draws a root that gets thinner along its way, with some thin ones that grow out of it. */
function root({ at, size }: ReturnType<typeof way>, thick: number, color: string, random: Random, shoots = 0): string {
  const left: string[] = []
  const right: string[] = []
  let svg = ''
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    const [x, y] = at(t)
    const [x0, y0] = at(Math.max(0, t - 0.002))
    const [x1, y1] = at(Math.min(1, t + 0.002))
    const length = Math.hypot(x1 - x0, y1 - y0) || 1
    const half = thick * (1 - t) ** 0.8 + 0.6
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
    const end: Point = [from[0] + Math.cos(angle) * long, from[1] + Math.abs(Math.sin(angle)) * long]
    const half: Point = [from[0] + Math.cos(angle - side * 0.3) * long * 0.5, from[1] + Math.abs(Math.sin(angle - side * 0.3)) * long * 0.5]
    svg += root(way(from, end, [half, half], random), thick * (1 - t) ** 0.8 * 0.6, color, random)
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
      return root(way(from, [x, y], [[from[0] + 2, y - 8], [from[0] + 10, y]], random), 3.5, 'bark1', random)
    })
    const dark = way(start(-0.4), [8, ground + 150], [below(-0.4, 50), [12, ground + 80]], random)
    return root(dark, wide * 0.6, 'bark0', random) + arms.join('') + root(light, wide * 0.4, 'bark1', random)
  }
  // Darker ones behind, that end nowhere
  const reach = studies.at(-1)![0] - middle
  let svg = ''
  for (const [side, deep] of [[-0.3, 150], [0.34, 138]] as const)
    svg += root(way(start(side * 0.6), [middle + reach * side, ground + deep], [below(side * 0.6, 40), [middle + reach * side * 0.75, ground + deep * 0.5]], random), wide * 0.26, 'bark0', random, 2)
  studies.forEach(([x, y], i) => {
    const side = Math.sign(i - (studies.length - 1) / 2) // -1 on the left, 0 in the middle, 1 on the right
    const far = x - middle
    const [from, thick] = side < 0 ? [-0.55, 0.45] : side > 0 ? [0.6, 0.4] : [-0.1, 0.3]
    svg += root(way(start(from), [x, y], [below(from, 62), [x - far * 0.08, ground + 30]], random), wide * thick, side > 0 ? 'bark1' : 'bark0', random, 3)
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
      const from: Point = phone ? [middle, y + 14] : fromTree ? [middle + Math.sign(Math.round(far)) * 22, top - 84] : [x, y + 34]
      const bend: [Point, Point] = phone
        ? [[middle + 4, y + 2], [middle + 16, y]]
        : fromTree ? [[from[0] + far * 0.18, y + 46], [x - far * 0.3, y + 34]] : [[x - 3, y + 22], [x + 2, y + 10]]
      const shoot = way(from, [x, y], bend, random)
      svg += `<g class="limb" style="transform-origin:${n(from[0])}px ${n(from[1])}px">${root(shoot, phone || !fromTree ? 2 : 3.2, 'leaf1', random)}</g>`
      // Two leaves open at the tip, like a seedling, and some more along a long shoot
      const [px, py] = shoot.at(phone ? 0.8 : 0.9)
      svg += phone ? leaf(px, py, -75, 13, 2, 0.95) + leaf(px, py, 62, 11, 1, 1.05) : leaf(px, py, -152, 20, 1, 0.95) + leaf(px, py, -28, 20, 2, 1.05)
      if (fromTree && Math.abs(far) > 60 && !phone)
        for (const [t, angle] of [[0.45, -100], [0.58, 80], [0.72, -75]] as const) svg += leaf(...shoot.at(t), angle - Math.sign(far) * 15, 12 + random() * 3, angle > 0 ? 1 : 2, 0.45 + t * 0.6)
      return `<g class="shoot">${svg}</g>`
    })
    .join('')
}

export function drawWood({ width, content, top, ground, branches, projects, studies, phone }: Place) {
  const random = randomFrom(5)
  const middle = phone ? 36 : width / 2

  // The trunk: a wavy line that gets thicker towards the ground
  const trunkX = (y: number) => middle + Math.sin(y / 130) * (phone ? 2 : 5)
  const trunkWidth = (y: number) => {
    const t = (y - top) / (ground - top)
    return (phone ? 4 : 6) + (phone ? 13 : 20) * t + (Math.max(0, t - 0.8) / 0.2) ** 2.4 * (phone ? 8 : 20)
  }
  const ys: number[] = []
  for (let y = top; y < ground; y += 14) ys.push(y)
  ys.push(ground)
  const line = (x: (y: number) => number) => ys.map((y) => `${n(x(y))},${n(y)}`)
  const center = line(trunkX)
  const rightSide = line((y) => trunkX(y) + trunkWidth(y)).reverse().join(' ')
  const trunk =
    `<path fill="var(--bark0)" d="M${line((y) => trunkX(y) - trunkWidth(y)).join(' ')} ${rightSide}Z"/>` +
    `<path fill="var(--bark1)" d="M${line((y) => trunkX(y) + trunkWidth(y) * 0.2).join(' ')} ${rightSide}Z"/>` +
    // The sap: a golden line that comes down the trunk with the scroll
    `<path id="sap" fill="none" stroke="#f5c760" stroke-width="2.5" stroke-linecap="round" opacity=".9" d="M${center.join(' ')}"/>`

  const roots = drawRoots(trunkX(ground), trunkWidth(ground), ground, studies, phone, random)

  const limbs = branches
    .map((y, i) => {
      // On a computer the branches go to the left and to the right in turns
      const side = phone || i % 2 ? 1 : -1
      const reach = phone ? width * 0.62 : content * 0.34
      const x = trunkX(y + 40)
      const along = (part: number) => x + side * reach * part
      const thick = trunkWidth(y + 40) * 0.55 + 3
      const limb = `<path class="limb" style="transform-origin:${n(x)}px ${n(y + 40)}px" fill="var(--bark0)" d="M${n(x)},${n(y + 40 - thick)} C${n(along(0.35))},${n(y + 22)} ${n(along(0.6))},${n(y + 14)} ${n(along(1))},${n(y - 8)} C${n(along(0.6))},${n(y + 24)} ${n(along(0.35))},${n(y + 36)} ${n(x)},${n(y + 42 + thick)}Z"/>`

      let leaves = ''
      for (let k = 0; k < 9; k++) {
        const part = 0.3 + k * 0.075
        const angle = (side > 0 ? 0 : 180) + (k % 2 ? -1 : 1) * (48 + random() * 22)
        leaves += leaf(along(part), y + 36 - 46 * part * part - 4 * part, angle, 11 + random() * 5, 1 + (k % 2), 0.55 + part * 0.45)
      }
      const size = phone ? 0.72 : 1
      for (const [part, up, r] of [[0.98, 14, 34], [0.5, 4, 26], [0.75, 28, 40]] as const)
        leaves += clump(along(part), y - up, r * size, random, x, 0.55, 0.75 / reach)

      const falling = leaf(Math.min(width - 14, Math.max(4, along(1.12))), y + 6, 30, 11, 2, 0, 'fall')
      return `<g class="branch">${limb}${lantern(along(0.25), y + 27)}<g class="sway" style="transform-origin:${n(along(0.3))}px ${n(y + 24)}px;animation-delay:${-i * 1.7}s">${leaves}</g>${falling}</g>`
    })
    .join('')

  const r = phone ? 25 : 60
  const crownY = top + (phone ? 8 : -6)
  const pace = 0.5 / (r * 2.4)
  const crown =
    clump(middle - r * (phone ? 0 : 1.1), crownY + r * 0.5, r * 0.85, random, middle, 0.1, pace) +
    clump(middle + r * 1.15, crownY + r * 0.45, r * 0.85, random, middle, 0.1, pace) +
    clump(middle + r * 0.05, crownY - r * 0.35, r, random, middle, 0.3, pace)

  return `<g id="root-wood">${roots}</g>${trunk}${limbs}${drawShoots(middle, top, projects, phone, randomFrom(9))}<g id="crown"><g class="sway" style="transform-origin:${n(middle)}px ${n(crownY + r)}px">${crown}</g></g>`
}
