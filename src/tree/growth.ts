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
  { select: '.stem', frames: [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], lasts: 1200, start: 0 },
  { select: '.rise', frames: [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0% 0)' }], lasts: 900, start: 0 },
  { select: '.puff', frames: [{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: 0.7 }, { transform: 'scale(1)' }], lasts: 600 },
  { select: '.leaf', frames: [{ transform: 'scale(0) rotate(-50deg)' }, { transform: 'scale(1) rotate(0deg)' }], lasts: 500 },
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
  const intro = find('.intro')
  const [land, wood, projects, tree, roots] = [find('#land'), find('#wood'), find('#projects'), find('#experience'), find('#roots')]
  const [contact, contactTitle] = [find('#contact'), find('#contact h2')]
  const jobs = [...tree.querySelectorAll<HTMLElement>('li')]
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  // `drawing` is what the part draws, and `end` the height on the page where nothing of it is left
  let parts: { y: number; time: number; animations: Animation[]; drawing?: SVGElement; end?: number }[] = []
  let trunkTop = 0
  let current = scrollY + innerHeight // the bottom of the screen, which follows the scroll with a little delay
  let frame = 0

  function draw() {
    for (const animation of parts.flatMap((part) => part.animations)) animation.cancel()
    const width = page.clientWidth
    const phone = width < 700
    const shoots = [...projects.querySelectorAll('li')]
    const ground = roots.offsetTop
    const column = getComputedStyle(tree)
    trunkTop = tree.offsetTop + (phone ? -44 : 20)
    // styles.css decides where the texts go, and each branch is drawn just above its text
    const branches = jobs.map((job) => tree.offsetTop + job.offsetTop - (phone ? 66 : 70))
    const edge = page.getBoundingClientRect().top
    const texts = [...page.querySelectorAll('#projects h2, #projects li, #experience h2, #experience li')].map((text) => {
      const { left, right, top, bottom } = text.getBoundingClientRect()
      return { left, right, top: top - edge, bottom: bottom - edge }
    })
    // A few projects fit on the screen with the top of the tree, and grow from it. A long list comes one by one.
    const upwards = !phone && trunkTop - projects.offsetTop < innerHeight * 0.75
    land.innerHTML = drawLand(width, page.clientHeight, ground, contact.offsetTop, phone, texts)
    wood.innerHTML = drawWood({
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
      upwards,
      studies: [...roots.querySelectorAll('li')].map((study) => {
        const y = ground + study.offsetTop
        return phone ? [study.offsetLeft + study.clientLeft - 8, y + 12] : [study.offsetLeft + study.offsetWidth / 2, y - 12]
      }),
      lamp: contact.offsetTop + contactTitle.offsetTop - (phone ? 16 : 4),
      phone,
    })
    if (calm) return // the whole tree, without movement

    const limbs = wood.querySelectorAll<SVGElement>('.branch')
    parts = branches.map((y, i) => ({
      y: y + 30,
      time: -1,
      drawing: limbs[i]!,
      end: y + 200,
      // First the branch and its leaves, and then the texts, one after another
      animations: [...prepareAll(limbs[i]!), ...[...jobs[i]!.children].map((text, k) => prepare(text, RISE, 550, 1500 + k * 190))],
    }))
    // The top of the tree opens while the first screen fades. Then its shoots grow, each with its project at the end.
    parts.push({ y: trunkTop - 130, time: -1, drawing: find<SVGElement>('#crown'), end: trunkTop + 200, animations: prepareAll(find('#crown')) })
    const afterIntro = intro.offsetHeight + innerHeight * 0.25
    for (const title of projects.querySelectorAll('h2, p')) parts.push({ y: afterIntro, time: -1, animations: [prepare(title, RISE, 550, 0)] })
    parts.push({ y: Math.max(afterIntro, trunkTop + 100), time: -1, animations: [prepare(tree.querySelector('h2')!, RISE, 550, 0)] })
    const drawings = wood.querySelectorAll('.shoot')
    shoots.forEach((project, i) => {
      const y = projects.offsetTop + project.offsetTop
      const start = upwards ? trunkTop - 120 + (shoots.length - 1 - i) * 30 : y + (phone ? 0 : 100)
      parts.push({ y: Math.max(afterIntro, start), time: -1, animations: [...prepareAll(drawings[i]!), prepare(project, RISE, 550, phone ? 300 : 500)] })
    })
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

  /** Moves every part to the moment that matches the scroll. */
  function place() {
    const line = current - innerHeight * 0.08
    const distance = limit(innerHeight * 0.42, 240, 520) // pixels of scroll for one part
    for (const part of parts) {
      const time = limit(((line - part.y) / distance) * LONGEST, 0, LONGEST * 2)
      // Leaves are many: the ones that are not on the screen are taken out of the drawing, to scroll smoothly on slow phones
      if (part.drawing) part.drawing.style.display = time === 0 || part.end! < current - innerHeight * 1.2 ? 'none' : ''
      if (time === part.time) continue
      part.time = time
      for (const animation of part.animations) animation.currentTime = time
    }
    // The first screen: its texts go first and then its background, so they never mix with the texts of the tree
    const hidden = Math.max(0, intro.offsetHeight - innerHeight) // what does not fit on a low screen can be read first
    const screens = (current - innerHeight - hidden) / innerHeight // how many screens of scroll
    intro.style.setProperty('--stick', `${-hidden}px`)
    intro.style.setProperty('--shown', `${1 - limit((screens - 0.05) / 0.27, 0, 1)}`)
    intro.style.setProperty('--veil', `${1 - limit((screens - 0.15) / 0.28, 0, 1)}`)
    intro.style.pointerEvents = screens > 0.25 ? 'none' : ''

  }

  function follow() {
    const target = scrollY + innerHeight
    const left = target - current
    current = Math.abs(left) < 0.6 ? target : current + left * 0.16
    place()
    frame = current === target ? 0 : requestAnimationFrame(follow)
  }
  const wake = () => {
    // Nothing can move before the first drawing, which calls this again
    if (!calm && !frame && parts.length) frame = requestAnimationFrame(follow)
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
  addEventListener('scroll', wake, { passive: true })
  addEventListener('resize', wake)

  return () => {
    resize.disconnect()
    removeEventListener('scroll', wake)
    removeEventListener('resize', wake)
    page.classList.remove('grows')
    intro.removeEventListener('focusin', showIntro)
    intro.removeAttribute('style')
    cancelAnimationFrame(frame)
    for (const animation of parts.flatMap((part) => part.animations)) animation.cancel()
  }
}
