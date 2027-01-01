// Draws the landscape and the tree behind the texts, and makes the tree grow and shrink with the scroll.
// Without JavaScript the texts are still on the page: this file only adds to it.
import type { Place } from '../sky/sky.ts'
import { type Box, drawLand, mountains } from './land.ts'
import { startSquirrel } from './squirrel.ts'
import { drawWood } from './wood.ts'

const LONGEST = 2450 // milliseconds that one part needs to grow whole. The scroll moves along them.

const SOFT = 'cubic-bezier(0.35, 0, 0.2, 1)' // begins and ends slowly

const RISE: Keyframe[] = [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }]
const FADE: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }]

// How each kind of part grows: what changes, how long it takes, and when it starts.
// With no start here, every piece says its own in data-at.
const KINDS: { select: string; frames: Keyframe[]; lasts: number; start?: number }[] = [
  { select: '.limb', frames: [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], lasts: 700, start: 300 },
  { select: '.stem', frames: [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], lasts: 1200, start: 0 },
  { select: '.puff', frames: [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], lasts: 850 },
  { select: '.leaf', frames: [{ transform: 'scale(0) rotate(-50deg)' }, { transform: 'scale(1) rotate(0deg)' }], lasts: 700 },
  { select: '.lamp', frames: FADE, lasts: 400, start: 900 },
  { select: '.glow', frames: FADE, lasts: 500, start: 1300 },
  // One leaf falls after the branch is whole, and is gone before it reaches the text
  {
    select: '.fall',
    frames: [
      { opacity: 0, transform: 'none' },
      { opacity: 1, transform: 'translate(4px,8px) rotate(30deg)', offset: 0.1 },
      { transform: 'translate(14px,22px) rotate(90deg)', offset: 0.45 },
      { opacity: 1, transform: 'translate(-6px,36px) rotate(190deg)', offset: 0.8 },
      { opacity: 0, transform: 'translate(0,46px) rotate(250deg)' },
    ],
    lasts: 2400,
    start: LONGEST,
  },
]

/** An animation that waits: we move its time by hand. */
function prepare(element: Element, frames: Keyframe[], duration: number, delay: number, easing = SOFT) {
  const animation = element.animate(frames, { duration, delay, fill: 'both', easing })
  animation.pause()
  return animation
}

/** `later` is how many milliseconds all of it waits. */
const prepareAll = (group: Element, later = 0) =>
  KINDS.flatMap(({ select, frames, lasts, start }) =>
    [...group.querySelectorAll<SVGElement>(select)].map((piece) => prepare(piece, frames, lasts, later + (start ?? Number(piece.dataset.at) * 1000))),
  )

const limit = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

/** Starts everything inside `page` (the element of the home page) and returns a function that stops it. */
export function growTree(page: HTMLElement) {
  const find = <T extends Element = HTMLElement>(selector: string) => page.querySelector<T>(selector)!
  const intro = find('.intro')
  const [land, stars, wood, projects, tree, roots] = [find('#land'), find('#stars'), find('#wood'), find('#projects'), find('#experience'), find('#roots')]
  const [contact, contactTitle] = [find('#contact'), find('#contact h2')]
  const jobs = [...tree.querySelectorAll<HTMLElement>('li')]
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  // `drawing` is what the part draws, and `end` the height on the page where nothing of it is left
  // A part is whole after `step` pixels of scroll, or after its own `distance`
  let parts: { y: number; distance?: number; time: number; animations: Animation[]; drawing?: SVGElement; end?: number }[] = []
  let trunkTop = 0
  let squirrel: ReturnType<typeof startSquirrel> | undefined
  let lantern = 0 // where its way ends
  let busy: Box[] = [] // where a constellation would be over a text or behind the tree
  let figureBoxes: Box[] = []
  let sky: { place: Place; draw: typeof import('../sky/draw.ts').drawSky; figures: import('../sky/sky.ts').Figure[] } | undefined
  let step = 0 // pixels of scroll that one part needs
  let current = scrollY + innerHeight // the bottom of the screen, which follows the scroll with a little delay
  let frame = 0
  let before = 0 // when the last one was
  let pace = 0 // how fast `current` moves
  let stopped = false

  function draw() {
    for (const animation of parts.flatMap((part) => part.animations)) animation.cancel()
    const width = page.clientWidth
    const phone = width < 700
    const shoots = [...projects.querySelectorAll('li')]
    const ground = roots.offsetTop
    const column = getComputedStyle(tree)
    trunkTop = tree.offsetTop + (phone ? -44 : 20)
    // styles.css decides where the texts go, and each branch is drawn just above its text
    const branches = jobs.map((job) => tree.offsetTop + job.offsetTop - (phone ? 82 : 84))
    // The space between two jobs: when a branch is whole, the next one begins
    step = Number.parseFloat(column.getPropertyValue('--step'))
    const edge = page.getBoundingClientRect().top
    const texts = [...page.querySelectorAll('#projects h2, #projects li, #experience h2, #experience li')].map((text) => {
      const { left, right, top, bottom } = text.getBoundingClientRect()
      return { left, right, top: top - edge, bottom: bottom - edge }
    })
    land.innerHTML = drawLand(width, page.clientHeight, ground, contact.offsetTop, phone, texts)
    const { svg, trail, hole } = drawWood({
      width,
      // 72 more than the texts: the branches reach a little further
      content: Math.min(width, width - Number.parseFloat(column.paddingLeft) * 2 + 72),
      top: trunkTop,
      ground,
      branches,
      // A twig ends beside the name of its project
      projects: shoots.map((project) => {
        const name = project.querySelector('a')!
        const left = project.offsetLeft + name.offsetLeft
        const y = projects.offsetTop + project.offsetTop + name.offsetTop + name.offsetHeight / 2
        if (phone) return [left - 8, y]
        return [left > width / 2 ? left - 34 : left + name.offsetWidth + 34, y]
      }),
      studies: [...roots.querySelectorAll('li')].map((study) => {
        const y = ground + study.offsetTop
        return phone ? [study.offsetLeft + study.clientLeft - 8, y + 12] : [study.offsetLeft + study.offsetWidth / 2, y - 12]
      }),
      lamp: contact.offsetTop + contactTitle.offsetTop - (phone ? 16 : 4),
      phone,
    })
    wood.innerHTML = svg
    squirrel?.stop()
    squirrel = startSquirrel(find<SVGSVGElement>('#squirrel'), trail, hole, phone ? 0.74 : Math.min(1.15, width / 1000), calm)
    lantern = trail.at(-1)![1]
    const inPage = (piece: SVGGraphicsElement): Box => {
      const { x, y, width: wide, height } = piece.getBBox()
      return { left: x, right: x + wide, top: y, bottom: y + height }
    }
    const trunk = phone ? { left: 0, right: 76 } : { left: width / 2 - 46, right: width / 2 + 46 }
    busy = [...texts, { ...trunk, top: trunkTop, bottom: ground }, ...[...wood.querySelectorAll<SVGGraphicsElement>('.branch, .shoot, #crown, #stem')].map(inPage)]
    parts = []
    drawStars()
    if (calm) return // the whole tree, without movement

    const limbs = wood.querySelectorAll<SVGElement>('.branch')
    parts.unshift(...branches.map((y, i) => ({
      y: y + 30,
      time: -1,
      drawing: limbs[i]!,
      end: y + 200,
      // First the branch and its leaves, and then the texts, one after another
      animations: [...prepareAll(limbs[i]!), ...[...jobs[i]!.children].map((text, k) => prepare(text, RISE, 550, 1500 + k * 190))],
    })))
    const afterIntro = introEnds()
    for (const title of projects.querySelectorAll('h2, :scope > p')) parts.push({ y: afterIntro, time: -1, animations: [prepare(title, RISE, 550, 0)] })
    parts.push({ y: Math.max(afterIntro, trunkTop + 100), time: -1, animations: [prepare(tree.querySelector('h2')!, RISE, 550, 0)] })
    const crown = { y: trunkTop - 130, distance: step, time: -1, drawing: find<SVGElement>('#crown'), end: trunkTop + 200, animations: prepareAll(find('#crown')) }
    parts.push(crown)
    const stem = wood.querySelector('#stem')
    const twigs = [...wood.querySelectorAll<SVGElement>('.shoot')]
    if (!phone && trunkTop - projects.offsetTop < innerHeight * 0.85) {
      // The list and the top of the tree are on the screen together: the top opens, the stem goes up from it, and each
      // twig opens when the stem gets there. All of it before the list leaves the screen and before the first branch.
      const end = Math.min(projects.offsetTop - 40 + innerHeight * 0.92, parts[0]!.y, trunkTop + 310)
      crown.y = Math.min(crown.y, end - step)
      const all = end - crown.y
      crown.distance = all * 0.6
      const rises = 900 // milliseconds for the stem
      if (stem)
        parts.push({
          y: crown.y + all * 0.2,
          distance: (all * 0.8 * LONGEST) / (rises + 1700),
          time: -1,
          animations: [
            prepare(stem, [{ clipPath: 'inset(100% -9px 0 -9px)' }, { clipPath: 'inset(0 -9px 0 -9px)' }], rises, 0, 'linear'),
            ...twigs.flatMap((twig, i) => {
              const later = Number(twig.dataset.at) * rises - 250
              return [...prepareAll(twig, later), prepare(shoots[i]!, RISE, 550, later + 600)]
            }),
          ],
        })
    } else {
      // A long list, or a phone: the tree is far below. The stem is there when the first screen has gone,
      // each twig opens when it is seen, and the top of the tree is open before it comes up.
      crown.y = Math.max(intro.offsetHeight, crown.y - step)
      const stemStarts = afterIntro + innerHeight * 0.06
      if (stem) parts.push({ y: stemStarts, time: -1, animations: [prepare(stem, FADE, 400, 0)] })
      shoots.forEach((project, i) => {
        const y = projects.offsetTop + project.offsetTop + (phone ? 0 : 100)
        // Never before the stem that holds it
        parts.push({ y: Math.max(stemStarts + step * 0.06, y), time: -1, animations: [...prepareAll(twigs[i]!), prepare(project, RISE, 550, 300)] })
      })
    }
    parts.push({
      y: ground - 120, // near where the first root leaves the trunk
      time: -1,
      animations: [
        // They spread from the trunk
        prepare(find('#root-wood'), [{ clipPath: 'circle(0% at 50% 10%)' }, { clipPath: 'circle(125% at 50% 10%)' }], 1500, 0),
        ...[...roots.querySelectorAll('li')].map((text, k) => prepare(text, RISE, 550, 1100 + k * 300)),
      ],
    })
    parts.push({ y: contact.offsetTop - 130, time: -1, animations: prepareAll(find('#deepest')) })
    place()
  }

  /** The height on the page where things can begin to grow: before it, the first screen hides them. */
  const introEnds = () => intro.offsetHeight + innerHeight * 0.25

  /** The constellations. They come a little later than the rest, when we know where the visitor is. */
  function drawStars() {
    if (!sky) return
    const width = page.clientWidth
    const { svg, parts: figures } = sky.draw(sky.figures, stars.dataset.title!, sky.place.city, sky.place.latitude < 0, {
      width,
      top: projects.offsetTop + 30,
      bottom: roots.offsetTop - mountains(width) - 10,
      phone: width < 700,
      busy,
    })
    stars.innerHTML = svg
    figureBoxes = figures
    if (calm) return
    stars.querySelectorAll('.figure').forEach((figure, i) => {
      parts.push({
        y: Math.max(introEnds(), figures[i]!.top + 60),
        time: -1,
        // First its stars, and then the lines that join them
        animations: [
          ...[...figure.querySelectorAll('.dots')].map((dots) => prepare(dots, FADE, 1200, 0, 'ease-in-out')),
          ...[...figure.querySelectorAll('.line')].map((line) => prepare(line, [{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1 }], 1700, 500, 'ease-in-out')),
          ...[...figure.querySelectorAll('.sign text')].map((text) => prepare(text, [{ opacity: 0 }, {}], 500, 1100)),
        ],
      })
    })
  }

  /** Shows the name of the constellation under the mouse, or the finger. The texts of the page are over the drawing, so it never feels the mouse by itself. */
  function nameStars(event: PointerEvent) {
    const edge = page.getBoundingClientRect()
    const [x, y] = [event.clientX - edge.left, event.clientY - edge.top]
    stars.querySelectorAll('.figure').forEach((figure, i) => {
      const box = figureBoxes[i]!
      const dots = figure.querySelector('.dots')
      const over = x > box.left && x < box.right && y > box.top && y < box.bottom
      figure.classList.toggle('named', over && dots !== null && getComputedStyle(dots).opacity === '1')
    })
  }

  /** Without an answer the sky stays as it was, with no constellations. */
  async function findSky() {
    const [answer, { figuresOver, nextNight }, { drawSky }] = await Promise.all([fetch('/api/place'), import('../sky/sky.ts'), import('../sky/draw.ts')])
    if (!answer.ok || stopped) return
    const where: Place = await answer.json()
    sky = { place: where, draw: drawSky, figures: figuresOver(where, nextNight(where, new Date())) }
    if (!busy.length || stopped) return // the first drawing will include it
    drawStars()
    if (!calm) place()
  }

  /** Moves every part to the moment that matches the scroll. */
  function place() {
    const line = current - innerHeight * 0.08
    for (const part of parts) {
      const time = limit(((line - part.y) / (part.distance ?? step)) * LONGEST, 0, LONGEST * 2)
      // Leaves are many: the ones that are not on the screen are taken out of the drawing, to scroll smoothly on slow phones
      if (part.drawing) part.drawing.style.display = time === 0 || part.end! < current - innerHeight * 1.2 ? 'none' : ''
      if (time === part.time) continue
      part.time = time
      for (const animation of part.animations) animation.currentTime = time
    }
    // The squirrel stays a little under the middle of the screen. At the end of the page it has to be at the lantern.
    squirrel?.goTo(current - Math.min(innerHeight * 0.42, page.clientHeight - lantern - 12))
    // The first screen: its texts go first and then its background, so they never mix with the texts of the tree
    const hidden = Math.max(0, intro.offsetHeight - innerHeight) // what does not fit on a low screen can be read first
    const screens = (current - innerHeight - hidden) / innerHeight // how many screens of scroll
    intro.style.setProperty('--stick', `${-hidden}px`)
    intro.style.setProperty('--shown', `${1 - limit((screens - 0.05) / 0.27, 0, 1)}`)
    intro.style.setProperty('--veil', `${1 - limit((screens - 0.15) / 0.28, 0, 1)}`)
    intro.style.pointerEvents = screens > 0.25 ? 'none' : ''
  }

  function follow(now: number) {
    const target = scrollY + innerHeight
    const left = target - current
    // Like something on a spring: with each step of the wheel, the tree begins and ends its movement slowly.
    // In small parts of the time, to be the same on every screen.
    const seconds = Math.min(0.05, Math.max(0, now - before) / 1000)
    before = now
    for (let i = 0; i < 4; i++) {
      pace += ((target - current) * 196 - pace * 28) * (seconds / 4)
      current += pace * (seconds / 4)
    }
    if (Math.abs(left) < 0.3 && Math.abs(pace) < 5) [current, pace] = [target, 0]
    place()
    frame = current === target ? 0 : requestAnimationFrame(follow)
  }
  const wake = () => {
    // Nothing can move before the first drawing, which calls this again
    if (calm || frame || !parts.length) return
    before = performance.now()
    frame = requestAnimationFrame(follow)
  }

  // With the Tab key somebody can come back to the links of the first screen: then it has to be seen
  const showIntro = () => scrollTo({ top: 0 })
  if (!calm) {
    page.classList.add('grows')
    intro.addEventListener('focusin', showIntro)
  }

  // Also runs once at the beginning
  const resize = new ResizeObserver(() => {
    draw()
    wake()
  })
  resize.observe(page)
  findSky().catch(() => {}) // without internet, for example
  addEventListener('scroll', wake, { passive: true })
  addEventListener('resize', wake)
  page.addEventListener('pointermove', nameStars)
  page.addEventListener('pointerdown', nameStars)

  return () => {
    stopped = true
    squirrel?.stop()
    resize.disconnect()
    removeEventListener('scroll', wake)
    removeEventListener('resize', wake)
    page.removeEventListener('pointermove', nameStars)
    page.removeEventListener('pointerdown', nameStars)
    page.classList.remove('grows')
    intro.removeEventListener('focusin', showIntro)
    intro.removeAttribute('style')
    cancelAnimationFrame(frame)
    for (const animation of parts.flatMap((part) => part.animations)) animation.cancel()
  }
}
