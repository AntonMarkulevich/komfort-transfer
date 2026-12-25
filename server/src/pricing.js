import { places } from './places.js'

export function placeById(id) {
  const known = places.find((p) => p.id === id)
  if (known) return known
  const match = /^geo:(-?\d+(?:\.\d+)?):(-?\d+(?:\.\d+)?)$/.exec(String(id || ''))
  if (!match) return undefined
  const lat = Number(match[1])
  const lon = Number(match[2])
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return undefined
  if (lat < 51.1 || lat > 56.3 || lon < 23 || lon > 32.9) return undefined
  return { id, name: id, lat, lon }
}

// Расстояние по прямой с поправкой на дороги (+25%), как на сайте.
export function distanceKm(fromId, toId) {
  const a = placeById(fromId)
  const b = placeById(toId)
  if (!a || !b || a === b) return 0
  const rad = (d) => (d * Math.PI) / 180
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * 1.25)
}

const airportToMinsk = (from, to) =>
  (from === 'msq' && to === 'minsk') || (from === 'minsk' && to === 'msq')

export function calcPrice(tariff, from, to) {
  if (airportToMinsk(from, to) && Number.isFinite(tariff.airportPrice)) return Math.round(tariff.airportPrice)
  return Math.round(distanceKm(from, to) * tariff.perKm)
}
