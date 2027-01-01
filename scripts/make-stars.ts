// Writes src/sky/stars.json: the constellations of the night sky, from the open catalogue d3-celestial.
// The stars do not move enough to run it again. Only if the list below changes: node scripts/make-stars.ts
import { writeFileSync } from 'node:fs'

// The best known first: when there is no room for all, the first ones win. Very long ones, like Hydra, never fit.
const CHOSEN =
  'Ori UMa Cas Cru Sco Leo Cyg Tau Gem Lyr Peg CMa Sgr Cen And Per Aur Boo Aql UMi Vir CrB Del Ari Car Her CMi Dra Gru Cap Aqr Cnc Lib Psc Crv Lep Phe TrA PsA Cep Pav Oph'.split(' ')

const DATA = 'https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data'
type Point = [ra: number, dec: number]
type Feature<Shape> = { id: string; properties: { name: string; mag: number }; geometry: { coordinates: Shape } }
const read = async <Shape>(file: string): Promise<Feature<Shape>[]> => (await (await fetch(`${DATA}/${file}.json`)).json()).features

const [stars, lines, names] = await Promise.all([read<Point>('stars.6'), read<Point[][]>('constellations.lines'), read<Point>('constellations')])

const constellations = CHOSEN.map((id) => {
  const points: Point[] = []
  const paths = lines.find((line) => line.id === id)!.geometry.coordinates.map((path) =>
    path.map((point) => {
      const known = points.findIndex(([ra, dec]) => ra === point[0] && dec === point[1])
      return known < 0 ? points.push(point) - 1 : known
    }),
  )
  return {
    name: names.find((name) => name.id === id)!.properties.name,
    // Right ascension and declination in degrees (the longitude and latitude of the sky), and how bright: less is brighter
    stars: points.map(([ra, dec]) => {
      const away = (star: Feature<Point>) => Math.hypot((star.geometry.coordinates[0] - ra) * Math.cos((dec * Math.PI) / 180), star.geometry.coordinates[1] - dec)
      const near = stars.filter((star) => away(star) < 0.1).map((star) => star.properties.mag)
      return [Number(ra.toFixed(2)), Number(dec.toFixed(2)), near.length ? Math.min(...near) : 4.5]
    }),
    lines: paths,
  }
})
writeFileSync('src/sky/stars.json', `[\n${constellations.map((one) => JSON.stringify(one)).join(',\n')}\n]\n`)
