// Says where a visitor is, more or less, to draw the sky of that place. Vercel finds it from the internet address of the
// visitor and sends it in these headers. It is never saved.
import type { Place } from '../sky/sky.ts'

/** Barcelona, for when Vercel does not know it, and on your own computer. */
const HOME: Place = { latitude: 41, longitude: 2 }

export function readPlace(headers: Headers): Place {
  const [latitude, longitude] = ['latitude', 'longitude'].map((name) => {
    // Without the header, Number('') would be 0, a real place. A whole degree, about 100 km, is enough for the sky.
    return Math.round(Number(headers.get(`x-vercel-ip-${name}`) || Number.NaN))
  })
  const known = Number.isFinite(latitude) && Number.isFinite(longitude)
  return known ? { latitude: latitude!, longitude: longitude! } : HOME
}
