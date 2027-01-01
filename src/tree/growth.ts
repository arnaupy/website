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
  const jobs = [...tree.querySelectorAll<HTMLElement>('li')]
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  // `drawing` is what the part draws, and `end` the height on the page where nothing of it is left
  let parts: { y: number; time: number; animations: Animation[]; drawing?: SVGElement; end?: number }[] = []
  let trunkTop = 0
  let sap: SVGPathElement[] = []
  let sapLength = 0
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
    land.innerHTML = drawLand(width, page.clientHeight, ground, phone, texts)
    wood.innerHTML = drawWood({
      width,
      // 72 more than the texts: the branches reach a little further
      content: Math.min(width, width - Number.parseFloat(column.paddingLeft) * 2 + 72),
      top: trunkTop,
      ground,
      branches,
      // A shoot ends under the text of its project, or beside its name on a phone
      projects: shoots.map(({ offsetLeft, offsetTop, offsetWidth, offsetHeight }) => {
        const y = projects.offsetTop + offsetTop
        return phone ? [offsetLeft - 8, y + 21] : [offsetLeft + offsetWidth / 2, y + offsetHeight + 12]
      }),
      studies: [...roots.querySelectorAll('li')].map((study) => {
        const y = ground + study.offsetTop
        return phone ? [study.offsetLeft + study.clientLeft - 8, y + 12] : [study.offsetLeft + study.offsetWidth / 2, y - 12]
      }),
      phone,
    })
    sap = [...wood.querySelectorAll<SVGPathElement>('#sap path')]
    sapLength = sap[0]!.getTotalLength()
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
      // On a phone the tree is under the list, so every project waits only for itself
      const start = phone ? y : Math.min(trunkTop, y + project.offsetHeight + 160)
      parts.push({ y: Math.max(afterIntro, start), time: -1, animations: [...prepareAll(drawings[i]!), prepare(project, RISE, 550, phone ? 300 : 900)] })
    })
    parts.push({
      y: ground + 20,
      time: -1,
      animations: [
        prepare(find('#root-wood'), [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], 1500, 0),
        ...[...roots.querySelectorAll('li')].map((text, k) => prepare(text, RISE, 550, 1100 + k * 300)),
      ],
    })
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
    // The first screen: its texts go first and then the black, so they never mix with the texts of the tree
    const hidden = Math.max(0, intro.offsetHeight - innerHeight) // what does not fit on a low screen can be read first
    const screens = (current - innerHeight - hidden) / innerHeight // how many screens of scroll
    intro.style.setProperty('--stick', `${-hidden}px`)
    intro.style.setProperty('--shown', `${1 - limit((screens - 0.05) / 0.27, 0, 1)}`)
    intro.style.setProperty('--veil', `${1 - limit((screens - 0.15) / 0.4, 0, 1)}`)
    intro.style.pointerEvents = screens > 0.25 ? 'none' : ''

    // The sap comes down with the scroll, with a light at its tip
    const done = sapLength * limit((line - trunkTop) / (roots.offsetTop - trunkTop), 0, 1)
    for (const path of sap) {
      path.style.strokeDasharray = `${sapLength}`
      path.style.strokeDashoffset = `${sapLength - done}`
    }
    const tip = sap[0]!.getPointAtLength(done)
    const light = find<SVGElement>('#tip')
    light.style.transform = `translate(${tip.x}px,${tip.y}px)`
    light.style.opacity = done > 0 && done < sapLength ? '1' : '0'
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
