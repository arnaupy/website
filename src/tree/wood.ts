// The tree: roots, trunk, one branch for each job, and the crown.
// Every part that grows has a class (growth.ts says how it moves) and data-at, the moment when it starts, in seconds.
import { n, type Random, randomFrom } from './shapes.ts'

export type Place = {
  width: number // of the page
  content: number // of the column with the texts, in the middle of the page
  top: number // where the trunk begins
  ground: number // where the earth begins
  branches: number[] // the height of each branch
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

export function drawWood({ width, content, top, ground, branches, phone }: Place) {
  const random = randomFrom(5)
  const left = (width - content) / 2
  const middle = phone ? 36 : width / 2

  // The trunk: a wavy line that gets thicker towards the ground
  const trunkX = (y: number) => middle + Math.sin(y / 130) * (phone ? 2 : 5)
  const trunkWidth = (y: number) => {
    const t = (y - top) / (ground - top)
    return (phone ? 4 : 6) + (phone ? 13 : 20) * t + (Math.max(0, t - 0.8) / 0.2) ** 2.4 * (phone ? 12 : 30)
  }
  const ys: number[] = []
  for (let y = top; y <= ground + 14; y += 14) ys.push(y)
  const line = (x: (y: number) => number) => ys.map((y) => `${n(x(y))},${n(y)}`)
  const center = line(trunkX)
  const rightSide = line((y) => trunkX(y) + trunkWidth(y)).reverse().join(' ')
  const trunk =
    `<path fill="var(--bark0)" d="M${line((y) => trunkX(y) - trunkWidth(y)).join(' ')} ${rightSide}Z"/>` +
    `<path fill="var(--bark1)" d="M${line((y) => trunkX(y) + trunkWidth(y) * 0.2).join(' ')} ${rightSide}Z"/>` +
    // The sap: a golden line that comes down the trunk with the scroll
    `<path id="sap" fill="none" stroke="#f5c760" stroke-width="2.5" stroke-linecap="round" opacity=".9" d="M${center.join(' ')}"/>`

  // Three roots end at the studies, and some thin ones only fill the ground
  const earth = ground + 10
  const ends = phone
    ? [[middle + 34, earth + 118], [middle + 30, earth + 210], [middle + 34, earth + 300]]
    : [[left + content * 0.16, ground + 196], [left + content * 0.49, ground + 196], [left + content * 0.8, ground + 196]]
  let roots = ends
    .map(([x, y], i) => {
      const from = middle + (phone ? 0 : (i - 1) * 14)
      const b = phone ? 6 : 10
      return `<path fill="var(--bark1)" d="M${n(from - b)},${n(earth - 6)} C${n(from - b)},${n(earth + 70)} ${n(x!)},${n(y! - 110)} ${n(x!)},${n(y!)} C${n(x! + 3)},${n(y! - 96)} ${n(from + b)},${n(earth + 84)} ${n(from + b)},${n(earth - 6)}Z"/>`
    })
    .join('')
  if (!phone)
    for (const [side, deep] of [[-0.36, 90], [-0.1, 120], [0.14, 112], [0.42, 84]] as const) {
      const x = content * side
      roots += `<path fill="var(--bark0)" d="M${n(middle - 7)},${n(earth - 4)} C${n(middle + x * 0.3)},${n(earth + 20)} ${n(middle + x * 0.7)},${n(earth + deep * 0.5)} ${n(middle + x)},${n(earth + deep)} C${n(middle + x * 0.72)},${n(earth + deep * 0.72)} ${n(middle + x * 0.3)},${n(earth + 40)} ${n(middle + 9)},${n(earth - 4)}Z"/>`
    }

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

  return `<g id="root-wood" style="transform-origin:${n(middle)}px ${n(earth - 4)}px">${roots}</g>${trunk}${limbs}<g id="crown"><g class="sway" style="transform-origin:${n(middle)}px ${n(crownY + r)}px">${crown}</g></g>`
}
