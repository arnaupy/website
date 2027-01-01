// Small helpers to write SVG drawings by hand. The colours are CSS variables (styles.css),
// so day and night use the same drawing.
export type Point = [x: number, y: number]
export type Random = () => number

/** Random numbers from 0 to 1 that are the same on every visit, like random.seed() in Python. */
export function randomFrom(seed: number): Random {
  let s = seed
  return () => {
    s = (Math.imul(s ^ (s >>> 15), s | 1) + 0x6d2b79f5) | 0
    return ((s ^ (s >>> 14)) >>> 0) / 4294967296
  }
}

/** A number with one decimal: enough for a drawing, and much shorter. */
export const n = (value: number) => value.toFixed(1)
