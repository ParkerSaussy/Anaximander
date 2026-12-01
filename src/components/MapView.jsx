import { useEffect, useRef, useState } from 'react'
import { Map as MapLibreMap, NavigationControl, ScaleControl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { CountryBordersControl } from './countryBordersControl'
import './MapView.css'

// Style layer ids for the modern-day country borders & name labels overlay,
// toggled on/off via the CountryBordersControl in the top-right corner.
const COUNTRY_BORDER_LAYER_IDS = ['country-boundaries', 'country-labels']

// Topographic raster basemap (hillshading, elevation, contours) served by
// OpenTopoMap, a free community tile service that requires no API key.
// Swap for a hosted style (e.g. MapTiler, Stadia Maps) for production use,
// since OpenTopoMap's public servers are rate-limited and ask for an
// identifying User-Agent/Referer, which browsers supply automatically.
const DEFAULT_STYLE = {
  version: 8,
  // Glyphs are required to render the country-labels symbol layer below.
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
  sources: {
    'opentopomap': {
      type: 'raster',
      tiles: [
        'https://a.tile.opentopomap.org/{z}/{x}/{y}.png',
        'https://b.tile.opentopomap.org/{z}/{x}/{y}.png',
        'https://c.tile.opentopomap.org/{z}/{x}/{y}.png',
      ],
      tileSize: 256,
      maxzoom: 17,
      attribution:
        'Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | Map style &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)',
    },
    // Modern-day country boundaries/centroids, used for the toggleable
    // borders & labels overlay (see CountryBordersControl).
    'country-borders': {
      type: 'vector',
      url: 'https://demotiles.maplibre.org/tiles/tiles.json',
    },
  },
  layers: [
    {
      id: 'opentopomap',
      type: 'raster',
      source: 'opentopomap',
    },
    {
      id: 'country-boundaries',
      type: 'line',
      source: 'country-borders',
      'source-layer': 'countries',
      paint: {
        'line-color': '#4a4a4a',
        'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.6, 6, 1.5, 14, 3],
        'line-opacity': 0.8,
      },
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
    },
    {
      id: 'country-labels',
      type: 'symbol',
      source: 'country-borders',
      'source-layer': 'centroids',
      minzoom: 1,
      layout: {
        'text-field': ['step', ['zoom'], ['get', 'ABBREV'], 4, ['get', 'NAME']],
        'text-font': ['Open Sans Semibold'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 2, 10, 4, 12, 6, 16],
        'text-max-width': 10,
      },
      paint: {
        'text-color': '#1a1a1a',
        'text-halo-color': 'rgba(255, 255, 255, 0.9)',
        'text-halo-width': 1.4,
      },
    },
  ],
}
const DEFAULT_CENTER = [-98.5795, 39.8283] // geographic center of the contiguous US
const DEFAULT_ZOOM = 3

/**
 * Base MapLibre GL JS map.
 *
 * Renders the map canvas and an absolutely-positioned overlay layer on top
 * of it, so arbitrary React content (panels, markers, legends, etc.) can be
 * composed as `children` without interfering with map interactions. If
 * `children` is a function, it is called with the live `maplibregl.Map`
 * instance (or `null` before the map has loaded) so overlays can read map
 * state or register their own layers/markers.
 */
function MapView({
  style = DEFAULT_STYLE,
  center = DEFAULT_CENTER,
  zoom = DEFAULT_ZOOM,
  onLoad,
  children,
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const [map, setMap] = useState(null)

  useEffect(() => {
    const instance = new MapLibreMap({
      container: containerRef.current,
      style,
      center,
      zoom,
    })

    instance.addControl(new NavigationControl(), 'top-right')
    instance.addControl(new CountryBordersControl(COUNTRY_BORDER_LAYER_IDS), 'top-right')
    instance.addControl(new ScaleControl(), 'bottom-left')

    instance.on('load', () => {
      setMap(instance)
      onLoad?.(instance)
    })

    mapRef.current = instance

    return () => {
      instance.remove()
      mapRef.current = null
      setMap(null)
    }
    // Map is created once on mount; style/center/zoom changes are intentionally
    // not re-initializing the map here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="map-view">
      <div ref={containerRef} className="map-view__canvas" />
      <div className="map-view__overlay">
        {typeof children === 'function' ? children(map) : children}
      </div>
    </div>
  )
}

export default MapView
