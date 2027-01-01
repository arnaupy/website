// Goes down the page by itself, slowly enough to read, until the end or until the visitor takes control.

const TO_START = 400 // pixels a second, at most, until the place where the tour begins: about three seconds
const READING = 105 // and from there

/** `from` is the height on the page where there is something to read. */
export function startTour(from: number) {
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
    const wanted = Math.min(position < from ? Math.max(READING, Math.min(TO_START, (from - position) * 1.4)) : READING, left + 12)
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
