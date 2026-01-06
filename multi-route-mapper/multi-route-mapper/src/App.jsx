import React, { useState } from 'react'
import MapView from './MapView'
import { geocode } from './api'

export default function App() {
  const [originInput, setOriginInput] = useState('')
  const [destInput, setDestInput] = useState('')
  const [origin, setOrigin] = useState(null)
  const [destination, setDestination] = useState(null)
  const [error, setError] = useState('')

  async function handleSearch(e) {
    e.preventDefault()
    setError('')
    try {
      const o = await geocode(originInput)
      const d = await geocode(destInput)
      if (!o || !d) throw new Error('Could not geocode address')
      setOrigin(o)
      setDestination(d)
    } catch (err) {
      setError(err.message || 'Search failed')
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>Multi-Route Mapper</h1>
        <form onSubmit={handleSearch} className="searchForm">
          <input placeholder="Origin address" value={originInput} onChange={e => setOriginInput(e.target.value)} />
          <input placeholder="Destination address" value={destInput} onChange={e => setDestInput(e.target.value)} />
          <button type="submit">Search</button>
        </form>
        {error && <div className="error">{error}</div>}
      </header>

      <main>
        <MapView origin={origin} destination={destination} />
      </main>

      <footer className="footer">Built with OpenStreetMap, Nominatim, and OSRM. See README for details.</footer>
    </div>
  )
}
