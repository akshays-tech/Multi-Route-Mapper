import React, { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { fetchRoutes } from './api'

const COLORS = ['#2b7bba', '#f39c12', '#27ae60', '#8e44ad', '#c0392b', '#16a085', '#d35400', '#34495e']

function FitBounds({ bounds }) {
  const map = useMap()
  useEffect(() => {
    if (bounds) map.fitBounds(bounds, { padding: [50, 50] })
  }, [map, bounds])
  return null
}

export default function MapView({ origin, destination }) {
  const [routes, setRoutes] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const boundsRef = useRef(null)

  useEffect(() => {
    async function doFetch() {
      if (!origin || !destination) return
      setLoading(true)
      setRoutes([])
      setSelectedId(null)
      setStats(null)
      try {
        const rs = await fetchRoutes(origin, destination)
        if (!rs || rs.length === 0) throw new Error('No routes returned')
        const mapped = rs.map(r => ({
          ...r,
          km: +(r.distance / 1000).toFixed(3),
          min: +(r.duration / 60).toFixed(2),
          delayFactor: r.duration / Math.max(1, r.distance)
        }))
        const fastest = mapped.reduce((a, b) => (b.duration < a.duration ? b : a))
        const shortest = mapped.reduce((a, b) => (b.distance < a.distance ? b : a))
        const longest = mapped.reduce((a, b) => (b.distance > a.distance ? b : a))
        const leastTraffic = mapped.reduce((a, b) => (b.delayFactor < a.delayFactor ? b : a))

        setStats({ count: mapped.length, fastest: fastest.id, shortest: shortest.id, longest: longest.id, leastTraffic: leastTraffic.id })
        setRoutes(mapped)
        setSelectedId(fastest.id)

        const allCoords = mapped.flatMap(r => r.geometry.coordinates.map(c => [c[1], c[0]]))
        boundsRef.current = L.latLngBounds(allCoords)
      } catch (err) {
        console.error(err)
        alert(err.message)
      } finally {
        setLoading(false)
      }
    }
    doFetch()
  }, [origin, destination])

  const selected = useMemo(() => routes.find(r => r.id === selectedId), [routes, selectedId])

  return (
    <div className="mapWrap">
      <div className="leftPanel">
        <h2>Routes</h2>
        {loading && <div>Loading routes...</div>}
        {!loading && routes.length === 0 && <div>Enter origin and destination to find routes.</div>}
        {routes.map((r, idx) => (
          <div key={r.id} className={`routeItem ${r.id === selectedId ? 'selected' : ''}`} onClick={() => setSelectedId(r.id)}>
            <div><strong>Route #{r.id + 1}</strong></div>
            <div>Distance: {r.km} km</div>
            <div>Duration: {r.min} min</div>
            <div>Summary: {r.summary || '—'}</div>
            <div className="badges">
              {stats && stats.fastest === r.id && <span className="badge">Fastest</span>}
              {stats && stats.shortest === r.id && <span className="badge">Shortest</span>}
              {stats && stats.longest === r.id && <span className="badge">Longest</span>}
              {stats && stats.leastTraffic === r.id && <span className="badge">Least-traffic-approx</span>}
            </div>
          </div>
        ))}
        {stats && <div className="summary">Total routes: {stats.count}</div>}
      </div>

      <div className="mapPanel">
        <MapContainer center={[origin?.lat || 20, origin?.lon || 78]} zoom={6} style={{ height: '100%', width: '100%' }}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {origin && <Marker position={[origin.lat, origin.lon]}>
            <Popup>Origin: {origin.display_name}</Popup>
          </Marker>}
          {destination && <Marker position={[destination.lat, destination.lon]}>
            <Popup>Destination: {destination.display_name}</Popup>
          </Marker>}

          {routes.map((r, idx) => (
            <Polyline key={r.id} positions={r.geometry.coordinates.map(c => [c[1], c[0]])} pathOptions={{ color: COLORS[r.id % COLORS.length], weight: r.id === selectedId ? 6 : 3, opacity: r.id === selectedId ? 0.95 : 0.6 }} />
          ))}

          {boundsRef.current && <FitBounds bounds={boundsRef.current} />}
        </MapContainer>
      </div>
    </div>
  )
}
