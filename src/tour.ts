// Goes down the page by itself, slowly enough to read, until the end or until the visitor takes control.

// Pixels a second
const QUICK = 400 // at most, where there is nothing to read
const PASSING = 240 // the landscape and the roots
const READING = 115

/** The heights on the page where the speed changes: it is quick until `projects`, and goes quicker again from `landscape` and from `lastRoot`. */
export function startTour({ projects, landscape, lastRoot }: { projects: number; landscape: number; lastRoot: number }) {
  let position = scrollY
  let push = 0 // follows the speed we want, and the speed follows it: so no change is sudden
  let speed = 0
  let before = performance.now()
  let usual = 1 / 60 // seconds between two drawings of this screen
  let frame = requestAnimationFrame(move)

  function move(now: number) {
    // Something else moved the page, like the scroll bar
    if (Math.abs(scrollY - position) > 3) return stop()
    const seconds = Math.min(0.05, Math.max(0, now - before) / 1000) // after a pause, in another tab for example, it does not jump
    before = now
    usual += (seconds - usual) * 0.05
    const left = document.documentElement.scrollHeight - innerHeight - position
    if (left <= 0) return stop()

    // The same whole number of pixels every time. With 1, 2, 2, 1, 2... the page would seem to shake.
    const pixel = 1 / devicePixelRatio
    const step = Math.max(1, Math.round((READING * usual) / pixel)) * pixel
    const reading = step / usual
    const wanted = position < projects ? Math.max(reading, Math.min(QUICK, (projects - position) * 1.4)) : position > lastRoot ? QUICK : position > landscape ? PASSING : reading
    const change = Math.min(1, seconds * 4)
    push += (Math.min(wanted, left * 1.6 + 12) - push) * change
    speed += (push - speed) * change
    const steady = wanted === reading && Math.abs(speed - reading) < 4
    position = steady ? Math.round(position / pixel) * pixel + step : position + speed * seconds
    position = Math.min(position, document.documentElement.scrollHeight - innerHeight)
    scrollTo({ top: position, behavior: 'instant' })
    frame = requestAnimationFrame(move)
  }

  // Moving the mouse does not stop it: it can show the names of the constellations on the way.
  // focusin: somebody goes to a link with a screen reader
  const controls = ['wheel', 'pointerdown', 'keydown', 'focusin'] as const
  function stop() {
    cancelAnimationFrame(frame)
    for (const control of controls) removeEventListener(control, stop)
  }
  for (const control of controls) addEventListener(control, stop, { passive: true })
}
