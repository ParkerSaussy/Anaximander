import { useEffect, useRef, useState } from 'react'
import { Map as MapLibreMap, NavigationControl, ScaleControl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { CountryBordersControl } from './countryBordersControl'
import './MapView.css'

// Style layer ids for the modern-day country borders & name labels overlay,
// toggled on/off via the CountryBordersControl in the top-right corner.
const COUNTRY_BORDER_LAYER_IDS = ['country-boundaries', 'country-labels']

// Topographic basemap rendered client-side from raw elevation data (the
// free, public-domain "Terrarium" DEM tiles), rather than from pre-rendered
// map images. Unlike a raster tile service (e.g. OpenTopoMap), nothing here
// is baked in as pixels: elevation tinting (`color-relief`) and relief
// shading (`hillshade`) are both computed by MapLibre from the DEM source,
// so the basemap carries no place names or borders of its own — all
// labeling comes exclusively from the toggleable country-borders overlay
// below, making it fully removable.
const DEFAULT_STYLE = {
  version: 8,
  // Glyphs are required to render the country-labels symbol layer below.
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
  sources: {
    'terrain-dem': {
      type: 'raster-dem',
      tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
      tileSize: 256,
      encoding: 'terrarium',
      maxzoom: 15,
      attribution:
        'Terrain data &copy; <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen, SRTM, and OpenStreetMap contributors</a>',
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
      id: 'background',
      type: 'background',
      paint: { 'background-color': '#b6d6e8' },
    },
    {
      id: 'terrain-color',
      type: 'color-relief',
      source: 'terrain-dem',
      paint: {
        'color-relief-color': [
          'interpolate',
          ['linear'],
          ['elevation'],
          -1000, '#0a3d6b',
          0, '#2a8fd1',
          1, '#2f6627',
          200, '#4f8c3b',
          500, '#8cb34f',
          1000, '#d9c66b',
          1500, '#c9a05a',
          2000, '#b97b4b',
          3000, '#9c5a3c',
          4000, '#7a4a3a',
          5000, '#8a7266',
          6000, '#b0a99f',
          8849, '#ffffff',
        ],
      },
    },
    {
      id: 'terrain-hillshade',
      type: 'hillshade',
      source: 'terrain-dem',
      paint: {
        'hillshade-exaggeration': 0.35,
        'hillshade-illumination-direction': 315,
        'hillshade-shadow-color': '#1a1a1a',
        'hillshade-highlight-color': '#ffffff',
      },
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
