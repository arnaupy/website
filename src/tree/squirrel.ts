// A squirrel that lives in the hollow of the trunk. It looks out, comes out head first and runs down with the scroll, to the lantern at the end
// of the deepest root. When the scroll stops, it stops too and looks at the visitor.
import { n, type Point } from './shapes.ts'

// The drawing looks to the right, with its feet on 0,0
const EYE = (x: number, y: number) => `<g class="eye" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="1.35" fill="#1a1210"/><circle cx="${x + 0.45}" cy="${y - 0.5}" r=".45" fill="#fff"/></g>`
const FACE =
  `<path fill="var(--fur1)" d="M-6,-3.500 -6.800,-10.500 -1.800,-5.400ZM6,-3.500 6.800,-10.500 1.800,-5.400Z"/><ellipse rx="6.600" ry="5.700" fill="var(--fur0)"/>` +
  `<ellipse cy="2.300" rx="3.700" ry="2.600" fill="var(--belly)"/>${EYE(-2.9, -0.7)}${EYE(2.9, -0.7)}<ellipse cy="1.400" rx="1" ry=".75" fill="#1a1210"/>`
// The parts that change their shape when it runs have no `d` here: pose() writes it
const line = (name: string, color: string, wide: number) => `<path class="${name}" fill="none" stroke="var(--${color})" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`
const DRAWING =
  `<defs><clipPath id="door"><path/></clipPath><clipPath id="sill"><path/></clipPath></defs>` +
  `<g class="peeks"><g clip-path="url(#sill)"><g class="peek">${FACE}</g></g><path class="paws" stroke="var(--fur1)" stroke-width="3" stroke-linecap="round"/></g>` +
  `<g class="out"><g class="runs"><g class="tail"><path class="brush" fill="var(--fur1)"/><path class="brush" fill="var(--fur0)"/></g>` +
  `${line('leg', 'fur1', 2.6)}${line('leg', 'fur1', 2.6)}${line('body', 'fur0', 9.6)}${line('belly', 'belly', 2.6)}${line('thigh', 'fur1', 6.4)}${line('leg', 'fur0', 2.8)}${line('leg', 'fur0', 2.8)}` +
  `<g class="head"><g class="profile"><path fill="var(--fur1)" d="M-4,-2.500 -5,-10 0,-4Z"/><path fill="var(--fur0)" d="M-6.500,1C-6,-6 1,-6.500 4,-2C6,-.6 7,1 6,2.400C3,5.500 -4,6.500 -6.500,1Z"/><path fill="var(--belly)" d="M6,2.400C3,5 -1,5.200 -3,4.200C0,2.500 3,1.500 6.300,1.400Z"/>${EYE(1, -0.6)}<circle cx="6.200" cy="1" r=".9" fill="#1a1210"/></g><g class="front">${FACE}</g></g></g></g>` +
  `<g class="sits"><g class="tail"><path fill="var(--fur1)" d="M3,-1C15,1 21,-9 18,-20C15,-29 5,-29 6,-22C7,-18 12,-14 5,-9Z"/><path fill="var(--fur0)" d="M6,-3C14,-3 17,-11 15,-19C13,-24 9,-25 9.500,-22C11,-18 14,-12 7,-7Z"/></g>` +
  `<path fill="var(--fur0)" d="M-7.500,0C-10,-8 -5,-16 0,-16C5,-16 10,-8 7.500,0Z"/><ellipse cy="-6" rx="4.200" ry="5.800" fill="var(--belly)"/><path d="M-5.500,-10.500 -1.600,-7.500M5.500,-10.500 1.600,-7.500M-6,-.6h4M2,-.6h4" stroke="var(--fur1)" stroke-width="2.400" stroke-linecap="round"/><g transform="translate(0 -19.500)">${FACE}</g></g>`

// The tail, piece by piece from the body: where each one points (180 is back and 270 is up) and how wide it is
const TAIL_STILL = [200, 238, 272, 284, 252, 208]
const TAIL_RUNNING = [196, 206, 208, 200, 190, 184]
const TAIL_WIDE = [2.2, 3.8, 5, 5.4, 4.6, 2.8, 0.4]

const mix = (a: number, b: number, part: number) => a + (b - a) * part
const draw = (points: Point[]) => points.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')

/**
 * The shape of the squirrel in one moment of a jump. `phase` goes around once in each jump: it stretches in the air with the
 * front legs ahead, lands on them, and bends its back to bring the hind legs forward. `run` is 0 when it is still and 1 when it runs.
 */
function pose(phase: number, run: number) {
  const stretch = Math.sin(phase) * run // 1 is long and low, and -1 short with a round back
  const lift = Math.max(0, Math.sin(phase + 0.35)) * 3.4 * run
  const hip: Point = [-5.500 - stretch * 2.2, -5.800 - lift + stretch * 0.5]
  const chest: Point = [5 + stretch * 2.4, -7 - lift - Math.cos(phase) * 1.1 * run]
  const back: Point = [(hip[0] + chest[0]) / 2, -10.500 - lift + stretch * 3.6]

  /** A leg from the body to the ground. `swing` is its own moment: the foot goes back on the ground and comes forward in the air. */
  const leg = ([x, y]: Point, swing: number, long: number, knee: number, rest: number): Point[] => {
    const foot: Point = [x + rest + Math.cos(swing) * long * run, Math.min(0, -Math.max(0, -Math.sin(swing)) * 4.6 * run - lift * 0.75)]
    return [[x, y + 1], [(x + foot[0]) / 2 + knee, (y + foot[1]) / 2], foot, [foot[0] + 2.2, foot[1] + 0.2]]
  }
  // The two legs of a pair do nearly the same, one a little later
  const front = (later: number) => leg([chest[0] + 0.5, chest[1] + 2], phase - 1.5 + later, 7.5, -0.8, 1)
  const hind = (later: number) => leg([hip[0] - 0.5, hip[1] + 1.5], phase + 1.5 + later, 7, 2, 0.5)

  // Each piece of the tail repeats what the one before did, a little later: a wave
  const middle: Point[] = [[hip[0] - 2.5, hip[1] - 0.5]]
  const turns = TAIL_STILL.map((still, i) => ((mix(still, TAIL_RUNNING[i]!, run) + Math.sin(phase - 0.6 - i * 0.75) * (5 + i * 3.4) * run) * Math.PI) / 180)
  for (const turn of turns) middle.push([middle.at(-1)![0] + Math.cos(turn) * 4.9, middle.at(-1)![1] + Math.sin(turn) * 4.9])
  const brush = (thin: number) => {
    const side = (sign: number) =>
      middle.map(([x, y], i): Point => {
        const turn = turns[Math.min(i, turns.length - 1)]!
        const half = TAIL_WIDE[i]! * thin * sign
        return [x - Math.sin(turn) * half, y + Math.cos(turn) * half]
      })
    const around = [...side(1), ...side(-1).reverse()]
    // A curve that passes between its points, with no corners
    const between = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    return `M${draw([between(around.at(-1)!, around[0]!)])}${around.map((point, i) => `Q${draw([point, between(point, around[(i + 1) % around.length]!)])}`).join('')}Z`
  }
  const bend = (points: Point[]) => `M${draw([points[0]!])}Q${draw([points[1]!, points[2]!])}L${draw([points[3]!])}`
  return {
    brushes: [brush(1), brush(0.55)],
    body: `M${draw([hip])}Q${draw([back, chest])}`,
    belly: `M${draw([[hip[0] + 4, hip[1] + 3.400]])}Q${draw([[back[0] + 1, back[1] + 7.400], [chest[0] + 2.500, chest[1] + 2.800]])}`,
    thigh: `M${draw([[hip[0] + 0.3, hip[1] + 0.6], [hip[0] + 1, hip[1] + 1.4]])}`,
    // The far ones first: they are drawn behind the body
    legs: [hind(0.5), front(0.5), hind(0), front(0)].map(bend),
    head: [chest[0] + 7, chest[1] - 5.400 + Math.sin(phase - 0.8) * 0.9 * run] as Point,
  }
}

/** Points along a line, all at the same distance from the next, and with its corners made round. */
function even(line: Point[], every: number): Point[] {
  const points: Point[] = [line[0]!]
  let rest = every
  for (let i = 1; i < line.length; i++) {
    const [[x0, y0], [x1, y1]] = [line[i - 1]!, line[i]!]
    const long = Math.hypot(x1 - x0, y1 - y0)
    let at = rest
    for (; at <= long; at += every) points.push([x0 + ((x1 - x0) * at) / long, y0 + ((y1 - y0) * at) / long])
    rest = at - long
  }
  points.push(line.at(-1)!)
  const middle = (i: 0 | 1, [a, b, c]: [Point, Point, Point]) => (a[i] + 2 * b[i] + c[i]) / 4
  for (let round = 0; round < 14; round++)
    for (let i = 1; i < points.length - 1; i++) {
      const three: [Point, Point, Point] = [points[i - 1]!, points[i]!, points[i + 1]!]
      points[i] = [middle(0, three), middle(1, three)]
    }
  return points
}

const EVERY = 5 // pixels between two points of its way
const HIDDEN = 38 // how deep inside the hole it has to be, so nothing of it is seen
const LOOKS = 1100 // milliseconds that it looks around before it comes out

type Hole = { x: number; y: number; rx: number; ry: number }

/** `trail` goes from the hole to the lantern, where its feet go. `calm` is for who does not want movement: it is already at the end. */
export function startSquirrel(svg: SVGSVGElement, trail: Point[], hole: Hole, scale: number, calm: boolean) {
  svg.innerHTML = DRAWING
  // It begins deep inside the hole, in a straight line with the way out. Its feet go a little to one side, so its body passes through the middle.
  const out: Point = [-0.3, 0.954]
  const along = (distance: number): Point => [hole.x + (out[0] * distance + out[1] * 7) * scale, hole.y + (out[1] * distance - out[0] * 7) * scale]
  const points = [...even([along(-HIDDEN), along(34)], EVERY), ...even([along(38), ...trail.slice(1)], EVERY)]
  const end = (points.length - 1) * EVERY
  const find = (selector: string) => svg.querySelector<SVGElement>(selector)!
  const all = (selector: string) => [...svg.querySelectorAll<SVGElement>(selector)]
  const [runs, head, front, body, belly, thigh] = [find('.runs'), find('.head'), find('.front'), find('.body'), find('path.belly'), find('.thigh')]
  const [brushes, legs] = [all('.brush'), all('.leg')]
  const [peeks, face, paws, outside, door, sill] = [find('.peeks'), find('.peek'), find('.paws'), find('.out'), find('#door path'), find('#sill path')]
  let [at, target] = [0, 0] // how far along its way it is, and where it wants to be
  let speed = 0 // pixels a second, less than 0 when it goes up
  let ahead = 1 // 1 when it goes down, and -1 when it goes back to its hole
  let run = 0 // from 0, still, to 1, running
  let phase = 0
  let still = 0 // milliseconds since it stopped
  let peeking = false // it wants to look out of the hole
  let peek = 0 // from 0, inside, to 1
  let looked = 0 // milliseconds
  let [frame, before] = [0, 0]

  const pointAt = (distance: number): Point => {
    const place = Math.max(0, Math.min(end, distance)) / EVERY
    const [a, b] = [points[Math.floor(place)]!, points[Math.ceil(place)]!]
    const part = place % 1
    return [mix(a[0], b[0], part), mix(a[1], b[1], part)]
  }

  function show() {
    const [x, y] = pointAt(at)
    const [[x0, y0], [x1, y1]] = [pointAt(at - 12), pointAt(at + 12)]
    svg.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${scale.toFixed(3)})`
    svg.classList.toggle('inside', at === 0 && peek === 0)
    // The hole, as this drawing sees it
    const [hx, hy, rx, ry] = [(hole.x - x) / scale, (hole.y - y) / scale, hole.rx / scale, hole.ry / scale]
    const ellipse = `M${draw([[hx - rx, hy]])}a${n(rx)},${n(ry)} 0 0 0 ${n(rx * 2)},0`
    if (at === 0) {
      // The head comes up from behind the lower edge of the hole, and looks to one side and to the other
      sill.setAttribute('d', `${ellipse}v-60h${n(-rx * 2)}Z`)
      const side = Math.sin(looked / 260) * Math.min(1, looked / 300) * 1.6
      face.setAttribute('transform', `translate(${n(hx + side)} ${n(hy + ry * 0.1 + (1 - peek) * (ry + 13))}) rotate(${n(side * 4)}) scale(0.92)`)
      const rim = hy + ry - 0.6
      paws.setAttribute('d', `M${draw([[hx - 3.6, rim - 1], [hx - 3.6, rim + 1.2]])}M${draw([[hx + 3.6, rim - 1], [hx + 3.6, rim + 1.2]])}`)
      paws.style.opacity = n(Math.max(0, peek * 3 - 2))
    }
    peeks.style.display = at === 0 ? '' : 'none'
    outside.style.display = at === 0 ? 'none' : ''
    // While it comes out, what is still inside is not seen: only what is in the hole, or already past it
    const coming = at < (HIDDEN + 50) * scale
    if (coming) {
      const beyond = [[-80, 0], [-80, 160], [80, 160], [80, 0]].map(([across, far]): Point => [hx + out[1] * across! + out[0] * far!, hy - out[0] * across! + out[1] * far!])
      door.setAttribute('d', `${ellipse}a${n(rx)},${n(ry)} 0 0 0 ${n(-rx * 2)},0ZM${draw(beyond)}Z`)
      outside.setAttribute('clip-path', 'url(#door)')
    } else outside.removeAttribute('clip-path')
    svg.classList.toggle('sitting', at > end - 1)
    svg.classList.toggle('looking', still > 220)
    const turn = Math.atan2(y1 - y0, x1 - x0) + Math.cos(phase) * 0.07 * run
    // Its back is always on the outer side of the wood, also when it goes up
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
    const [a, b] = [cos * ahead, sin * ahead]
    const matrix = (...values: number[]) => `matrix(${values.map((value) => value.toFixed(3)).join(' ')} 0 0)`
    runs.setAttribute('transform', matrix(a, b, sin, -cos))
    const shape = pose(phase, run)
    brushes.forEach((one, i) => {
      one.setAttribute('d', shape.brushes[i]!)
    })
    legs.forEach((one, i) => {
      one.setAttribute('d', shape.legs[i]!)
    })
    body.setAttribute('d', shape.body)
    belly.setAttribute('d', shape.belly)
    thigh.setAttribute('d', shape.thigh)
    head.setAttribute('transform', `translate(${draw([shape.head])})`)
    // The head that looks at the visitor is never upside down
    front.setAttribute('transform', matrix(a, sin, b, -cos))
  }

  function move(now: number) {
    const seconds = Math.min(0.05, Math.max(0, now - before) / 1000)
    before = now
    // In the hole it first looks out. If the visitor is already far, it comes out at once.
    if (at === 0) {
      const leaving = target > 0 && (looked > LOOKS || target > 700)
      looked = peeking && !leaving ? looked + seconds * 1000 : looked
      peek += ((peeking && !leaving ? 1 : 0) - peek) * Math.min(1, seconds * (leaving ? 22 : 9))
      if (peek < 0.02 && (leaving || !peeking)) peek = 0
      if (!peeking && peek === 0) looked = 0
      if (peek > 0 || !leaving) {
        show()
        frame = peeking || peek > 0 ? requestAnimationFrame(move) : 0
        return
      }
    }
    // Like something on a spring: it gains speed little by little, and slows down before it stops. In small steps, to be exact.
    for (let i = 0; i < 4; i++) {
      speed += ((target - at) * 36 - speed * 12) * (seconds / 4)
      if (at < (HIDDEN + 50) * scale) speed = Math.max(-260, Math.min(260, speed)) // without hurry through the hole
      at += speed * (seconds / 4)
    }
    at = Math.max(0, Math.min(end, at))
    const arrived = Math.abs(target - at) < 1 && Math.abs(speed) < 12
    if (arrived) [at, speed] = [target, 0]
    if (Math.abs(speed) > 12) ahead = Math.sign(speed)
    run += ((arrived ? 0 : Math.min(1, Math.abs(speed) / 70)) - run) * Math.min(1, seconds * 11)
    if (arrived && run < 0.01) run = 0
    // The faster it goes, the longer its jumps
    phase += ((Math.abs(speed) * seconds) / (30 + Math.abs(speed) * 0.09)) * 2 * Math.PI
    still = arrived ? still + seconds * 1000 : 0
    show()
    frame = !arrived || run > 0 || still <= 220 ? requestAnimationFrame(move) : 0
  }

  if (calm) at = end
  show()
  return {
    /** Sends it to this height on the page. */
    goTo(height: number) {
      let i = 0
      if (height > hole.y) while (i < points.length - 1 && points[i]![1] < height) i++
      // It looks out before, when the hole is coming up on the screen
      const close = height > hole.y - 150
      const wanted = i * EVERY > end - EVERY * 2 ? end : i * EVERY
      if (calm || (wanted === target && close === peeking)) return
      target = wanted
      peeking = close
      if (frame) return
      before = performance.now()
      frame = requestAnimationFrame(move)
    },
    stop: () => cancelAnimationFrame(frame),
  }
}
