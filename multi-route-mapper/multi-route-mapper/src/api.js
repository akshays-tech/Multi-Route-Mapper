const NominatimURL = import.meta.env.VITE_NOMINATIM_URL || 'https://nominatim.openstreetmap.org'
const OSRM_URL = import.meta.env.VITE_OSRM_URL || 'https://router.project-osrm.org'
const MAX_ALTS = parseInt(import.meta.env.VITE_MAX_ALTERNATIVES || '6', 10)

export async function geocode(q) {
  if (!q) return null
  const url = `${NominatimURL}/search?format=json&q=${encodeURIComponent(q)}&limit=1`
  const res = await fetch(url, { headers: { 'User-Agent': 'multi-route-mapper/1.0 (dev)' } })
  if (!res.ok) throw new Error('Geocoding failed')
  const data = await res.json()
  if (!data || data.length === 0) return null
  return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon), display_name: data[0].display_name }
}

export async function fetchRoutes(origin, destination, alternatives = MAX_ALTS) {
  const coords = `${origin.lon},${origin.lat};${destination.lon},${destination.lat}`
  const url = `${OSRM_URL}/route/v1/driving/${coords}?alternatives=${alternatives}&overview=full&geometries=geojson&steps=false&annotations=duration,distance`
  const res = await fetch(url)
  if (!res.ok) {
    const text = await res.text()
    throw new Error('Routing failed: ' + text)
  }
  const data = await res.json()
  if (!data || data.code !== 'Ok') throw new Error('No routes found')

  const routes = (data.routes || []).map((r, i) => ({
    id: i,
    geometry: r.geometry,
    distance: r.distance,
    duration: r.duration,
    weight: r.weight,
    summary: r.legs && r.legs[0] && r.legs[0].summary ? r.legs[0].summary : '',
  }))
  return routes
}
