// Says where a visitor is, more or less, to draw the sky of that place. Vercel finds it from the internet address of the
// visitor and sends it in these headers. It is never saved.
import type { Place } from '../sky/sky.ts'

/** For when Vercel does not know it, and on your own computer. */
const HOME: Place = { city: 'Barcelona', latitude: 41.4, longitude: 2.2 }

export function readPlace(headers: Headers): Place {
  // Without the header, Number('') would be 0, a real place
  const [latitude, longitude] = ['latitude', 'longitude'].map((name) => Number(headers.get(`x-vercel-ip-${name}`) || Number.NaN))
  try {
    const city = decodeURIComponent(headers.get('x-vercel-ip-city') ?? '')
    if (city && Number.isFinite(latitude) && Number.isFinite(longitude)) return { city, latitude: latitude!, longitude: longitude! }
  } catch {} // a city that is not well written
  return HOME
}
