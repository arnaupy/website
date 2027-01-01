// Which constellations can be seen tonight from a place on Earth, and how each one is turned there.
// All the angles are in degrees.
import catalogue from './stars.json' with { type: 'json' }

export type Place = { city: string; latitude: number; longitude: number }

/** A constellation as it is seen from the ground. */
export type Figure = {
  name: string
  height: number // of its middle: 0 is the horizon and 90 is over your head
  direction: number // where to look: 0 north, 90 east, 180 south, 270 west
  stars: [x: number, y: number, magnitude: number][] // from its middle, to the right and down
  lines: number[][]
}

/** Stars lower than this are hidden by houses and mountains. */
const LOWEST = 8

const sin = (angle: number) => Math.sin((angle * Math.PI) / 180)
const cos = (angle: number) => Math.cos((angle * Math.PI) / 180)
const angle = (y: number, x: number) => (Math.atan2(y, x) * 180) / Math.PI
const daysSince2000 = (when: Date) => (when.getTime() - Date.UTC(2000, 0, 1, 12)) / 86_400_000

/** Where a point of the sky is for somebody at this place and moment. */
function look(ra: number, dec: number, { latitude, longitude }: Place, when: Date) {
  // How far the Earth has turned since the point was exactly in the south (or in the north, from the other half of the Earth)
  const turned = 280.46062 + 360.98564737 * daysSince2000(when) + longitude - ra
  const up = sin(latitude) * sin(dec) + cos(latitude) * cos(dec) * cos(turned)
  const north = cos(latitude) * sin(dec) - sin(latitude) * cos(dec) * cos(turned)
  const east = -cos(dec) * sin(turned)
  return { up, north, east, height: angle(up, Math.hypot(north, east)), direction: (angle(east, north) + 360) % 360 }
}

/** How high the sun is. Less than 0 is under the horizon. */
export function sunHeight(place: Place, when: Date) {
  const days = daysSince2000(when)
  const along = 357.529 + 0.98560028 * days
  const path = 280.459 + 0.98564736 * days + 1.915 * sin(along) + 0.02 * sin(2 * along)
  const tilt = 23.439
  return look(angle(cos(tilt) * sin(path), cos(path)), Math.asin(sin(tilt) * sin(path)) * (180 / Math.PI), place, when).height
}

/** Now, if it is dark there. If not, the next evening, three hours after it gets dark: when people look at the stars. */
export function nextNight(place: Place, now: Date) {
  const after = (from: Date, minutes: number) => new Date(from.getTime() + minutes * 60_000)
  const isDark = (when: Date) => sunHeight(place, when) < -12
  if (isDark(now)) return now
  const day = Array.from({ length: 144 }, (_, i) => after(now, i * 10))
  const dusk = day.find(isDark)
  // Near the poles it can be light all summer: then, the darkest moment
  if (!dusk) return day.reduce((darkest, when) => (sunHeight(place, when) < sunHeight(place, darkest) ? when : darkest))
  return isDark(after(dusk, 180)) ? after(dusk, 180) : dusk
}

/** The constellations that are whole over the horizon, the best known first. */
export function figuresOver(place: Place, when: Date): Figure[] {
  return catalogue.flatMap(({ name, stars, lines }) => {
    const seen = stars.map(([ra, dec]) => look(ra!, dec!, place, when))
    if (seen.some((star) => star.height < LOWEST)) return []
    const sum = (axis: 'up' | 'north' | 'east') => seen.reduce((total, star) => total + star[axis], 0)
    const height = angle(sum('up'), Math.hypot(sum('north'), sum('east')))
    const direction = (angle(sum('east'), sum('north')) + 360) % 360
    return {
      name,
      height,
      direction,
      lines,
      // Flattens this piece of the sky as a camera that points to its middle
      stars: seen.map((star, i) => {
        const [side, ahead] = [cos(star.height) * sin(star.direction - direction), cos(star.height) * cos(star.direction - direction)]
        const size = (2 / (1 + sin(height) * star.up + cos(height) * ahead)) * (180 / Math.PI)
        return [size * side, -size * (cos(height) * star.up - sin(height) * ahead), stars[i]![2]!]
      }),
    }
  })
}
