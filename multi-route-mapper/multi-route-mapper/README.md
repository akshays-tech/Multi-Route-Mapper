# Multi-Route-Mapper

A React + Leaflet app that fetches multiple alternative routes between an origin and destination and visualizes them. It highlights the nearest (shortest), farthest (longest), fastest, and "least-traffic-approx" route, shows number of routes, and auto-selects the fastest route.

## Features
- Search origin and destination by address (Nominatim geocoding).
- Request multiple route alternatives from an OSRM-compatible routing server (`alternatives` parameter).
- Visualize all returned routes with different styles.
- Compute and show: shortest (distance), longest (distance), fastest (duration), least-traffic-approx (duration/distance), and number of routes.
- Auto-select the fastest route and center map on it.

## Tech
- React (Vite)
- Leaflet + react-leaflet
- Public OpenStreetMap tiles
- Nominatim (geocoding) - public demo
- OSRM (routing) - uses `router.project-osrm.org` by default

## Limitations & Notes
- Public services (Nominatim, router.project-osrm.org) are rate-limited and intended for development. For production, get your own hosting or API plan (run OSRM locally or use GraphHopper / OpenRouteService / Mapbox Directions).
- "Least traffic" is approximated by comparing route `duration / distance` (higher ratio -> more delay). For real-time traffic you must integrate a traffic-enabled API (Mapbox Traffic, TomTom Traffic, Google Traffic) which typically requires API keys and billing.

## Quick start

1. Install dependencies:

```bash
npm install
```

2. Start dev server:

```bash
npm run dev
```

3. Open `http://localhost:5173` (Vite default) and try searching.

### Environment variables

You can override routing and geocoding servers by setting environment variables in `.env`:

```
VITE_OSRM_URL=https://router.project-osrm.org
VITE_NOMINATIM_URL=https://nominatim.openstreetmap.org
VITE_MAX_ALTERNATIVES=6
```

## How it works (high level)
1. User enters origin & destination.
2. App geocodes both addresses via Nominatim.
3. App queries routing server with `alternatives=n` (configurable) and requests steps/annotations.
4. The server returns multiple routes. The app computes distance, duration, and `delayFactor = duration / distance` for each route.
5. It finds shortest, longest, fastest, and least-traffic-approx routes and highlights them.
6. The fastest route is automatically selected and the map is centered on it.

## License
MIT
