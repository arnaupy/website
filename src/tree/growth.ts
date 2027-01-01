// Draws the landscape and the tree behind the texts, and makes the tree grow and shrink with the scroll.
// Without JavaScript the texts are still on the page: this file only adds to it.
import { drawLand } from './land.ts'
import { drawWood } from './wood.ts'

const LONGEST = 2450 // milliseconds that one part needs to grow whole. The scroll moves along them.

const RISE: Keyframe[] = [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }]
const FADE: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }]

// How each kind of part grows: what changes, how long it takes, and when it starts.
// With no start here, every piece says its own in data-at.
const KINDS: { select: string; frames: Keyframe[]; lasts: number; start?: number }[] = [
  { select: '.limb', frames: [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], lasts: 700, start: 300 },
  { select: '.puff', frames: [{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: 0.7 }, { transform: 'scale(1)' }], lasts: 600 },
  { select: '.leaf', frames: [{ transform: 'scale(0) rotate(-50deg)' }, { transform: 'scale(1) rotate(0deg)' }], lasts: 500 },
  { select: '.lamp', frames: FADE, lasts: 400, start: 900 },
  { select: '.glow', frames: FADE, lasts: 500, start: 1300 },
  // One leaf falls after the branch is whole
  {
    select: '.fall',
    frames: [
      { opacity: 0, transform: 'none' },
      { opacity: 1, transform: 'translate(4px,14px) rotate(30deg)', offset: 0.1 },
      { transform: 'translate(16px,48px) rotate(90deg)', offset: 0.35 },
      { transform: 'translate(-12px,100px) rotate(190deg)', offset: 0.65 },
      { opacity: 1, transform: 'translate(6px,145px) rotate(270deg)', offset: 0.9 },
      { opacity: 0, transform: 'translate(14px,165px) rotate(300deg)' },
    ],
    lasts: 2400,
    start: LONGEST,
  },
]

/** An animation that waits: we move its time by hand. */
function prepare(element: Element, frames: Keyframe[], duration: number, delay: number) {
  const animation = element.animate(frames, { duration, delay, fill: 'both', easing: 'ease-out' })
  animation.pause()
  return animation
}

const prepareAll = (group: Element) =>
  KINDS.flatMap(({ select, frames, lasts, start }) =>
    [...group.querySelectorAll<SVGElement>(select)].map((piece) => prepare(piece, frames, lasts, start ?? Number(piece.dataset.at) * 1000)),
  )

const limit = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

/** Starts everything inside `page` (the element of the home page) and returns a function that stops it. */
export function growTree(page: HTMLElement) {
  const find = <T extends Element = HTMLElement>(selector: string) => page.querySelector<T>(selector)!
  const [land, wood, projects, tree, roots] = [find('#land'), find('#wood'), find('#projects'), find('#experience'), find('#roots')]
  const jobs = [...tree.querySelectorAll<HTMLElement>('li')]
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  let parts: { y: number; time: number; animations: Animation[] }[] = []
  let crown: Animation[] = []
  let crownOpened = false
  let trunkTop = 0
  let current = scrollY + innerHeight // the bottom of the screen, which follows the scroll with a little delay
  let frame = 0

  function draw() {
    for (const animation of [...parts.flatMap((part) => part.animations), ...crown]) animation.cancel()
    const width = page.clientWidth
    const phone = width < 700
    const ground = roots.offsetTop
    const column = getComputedStyle(tree)
    trunkTop = projects.offsetTop + 20
    // styles.css decides where the texts go, and each branch is drawn just above its text
    const branches = jobs.map((job) => tree.offsetTop + job.offsetTop - (phone ? 66 : 70))
    const edge = page.getBoundingClientRect().top
    const texts = [...page.querySelectorAll('.top a, .hero > *, #projects h2, #projects li, #experience h2, #experience li')].map((text) => {
      const { left, right, top, bottom } = text.getBoundingClientRect()
      return { left, right, top: top - edge, bottom: bottom - edge }
    })
    land.innerHTML = drawLand(width, page.clientHeight, ground, phone, texts)
    wood.innerHTML = drawWood({
      width,
      // 72 more than the texts: the branches reach a little further
      content: Math.min(width, width - Number.parseFloat(column.paddingLeft) * 2 + 72),
      top: trunkTop,
      ground,
      branches,
      studies: [...roots.querySelectorAll('li')].map((study) => {
        const y = ground + study.offsetTop
        return phone ? [study.offsetLeft + study.clientLeft - 8, y + 12] : [study.offsetLeft + study.offsetWidth / 2, y - 12]
      }),
      phone,
    })
    if (calm) return // the whole tree, without movement

    const limbs = wood.querySelectorAll('.branch')
    parts = branches.map((y, i) => ({
      y: y + 30,
      time: -1,
      // First the branch and its leaves, and then the texts, one after another
      animations: [...prepareAll(limbs[i]!), ...[...jobs[i]!.children].map((text, k) => prepare(text, RISE, 550, 1500 + k * 190))],
    }))
    parts.push({ y: trunkTop + 60, time: -1, animations: [...projects.querySelectorAll('h2, li')].map((text, k) => prepare(text, RISE, 550, k * 350)) })
    parts.push({
      y: ground + 20,
      time: -1,
      animations: [
        prepare(find('#root-wood'), [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], 1500, 0),
        ...[...roots.querySelectorAll('li')].map((text, k) => prepare(text, RISE, 550, 1100 + k * 300)),
      ],
    })
    crown = prepareAll(find('#crown'))
    if (crownOpened) for (const animation of crown) animation.finish()
    place()
  }

  /** Moves every part to the moment that matches the scroll. */
  function place() {
    const line = current - innerHeight * 0.08
    const distance = limit(innerHeight * 0.42, 240, 520) // pixels of scroll for one part
    for (const part of parts) {
      const time = limit(((line - part.y) / distance) * LONGEST, 0, LONGEST * 2)
      if (time === part.time) continue
      part.time = time
      for (const animation of part.animations) animation.currentTime = time
    }
    const sap = find<SVGPathElement>('#sap')
    const length = sap.getTotalLength()
    sap.style.strokeDasharray = `${length}`
    sap.style.strokeDashoffset = `${length * (1 - limit((line - trunkTop) / (roots.offsetTop + 14 - trunkTop), 0, 1))}`
  }

  function follow() {
    const target = scrollY + innerHeight
    const left = target - current
    current = Math.abs(left) < 0.6 ? target : current + left * 0.16
    place()
    frame = current === target ? 0 : requestAnimationFrame(follow)
  }
  const wake = () => {
    if (!calm && !frame) frame = requestAnimationFrame(follow)
  }

  // Also runs once at the beginning
  const resize = new ResizeObserver(() => {
    draw()
    wake()
  })
  resize.observe(page)
  addEventListener('scroll', wake, { passive: true })
  addEventListener('resize', wake)
  const opening = setTimeout(() => {
    for (const animation of crown) animation.play()
    crownOpened = true
  }, 900) // after the photo and the name (styles.css)

  return () => {
    resize.disconnect()
    removeEventListener('scroll', wake)
    removeEventListener('resize', wake)
    clearTimeout(opening)
    cancelAnimationFrame(frame)
    for (const animation of [...parts.flatMap((part) => part.animations), ...crown]) animation.cancel()
  }
}
