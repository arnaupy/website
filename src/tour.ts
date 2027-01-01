// Goes down the page by itself, slowly enough to read, until the end or until the visitor takes control.

const QUICK = 400 // pixels a second, at most, where there is nothing to read
const READING = 105

/** `from` and `to` are the heights on the page between which there is something to read. */
export function startTour(from: number, to: number) {
  let position = scrollY
  let speed = 0
  let before = performance.now()
  let frame = requestAnimationFrame(move)

  function move(now: number) {
    // Something else moved the page, like the scroll bar
    if (Math.abs(scrollY - position) > 3) return stop()
    const seconds = Math.min(0.05, (now - before) / 1000) // after a pause, in another tab for example, it does not jump
    before = now
    const left = document.documentElement.scrollHeight - innerHeight - position
    if (left < 1) return stop()
    // It changes its speed little by little, and slows down before the end
    const quick = position < from ? (from - position) * 1.4 : position > to ? QUICK : 0
    const wanted = Math.min(Math.max(READING, Math.min(QUICK, quick)), left * 1.6 + 12)
    speed += (wanted - speed) * Math.min(1, seconds * 2.5)
    position += Math.min(left, speed * seconds)
    scrollTo({ top: position, behavior: 'instant' })
    frame = requestAnimationFrame(move)
  }

  // Moving the mouse does not stop it: it can show the names of the constellations on the way
  // focusin: somebody goes to a link with a screen reader
  const controls = ['wheel', 'pointerdown', 'keydown', 'focusin'] as const
  function stop() {
    cancelAnimationFrame(frame)
    for (const control of controls) removeEventListener(control, stop)
  }
  for (const control of controls) addEventListener(control, stop, { passive: true })
}
