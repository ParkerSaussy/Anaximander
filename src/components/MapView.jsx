import { useEffect, useRef, useState } from 'react'
import {
  Map as MapLibreMap,
  NavigationControl,
  ScaleControl,
  AttributionControl,
  setWorkerUrl,
} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { LayerToggleControl } from './layerToggleControl'
import { EmpireOverlayMenuControl } from './empireOverlayMenuControl'
import './MapView.css'

// MapLibre loads its own worker script at runtime by constructing a URL
// relative to its own module location. That resolves fine in dev (where
// the module graph is left un-bundled), but production builds bundle
// everything into a single file, so there's no `maplibre-gl-worker.mjs`
// sitting next to it to resolve against — the worker silently 404s and
// the map never renders. Importing the worker with Vite's `?url` suffix
// makes Vite copy it into the build output with a resolvable hashed path,
// and `setWorkerUrl` points MapLibre at that exact path instead of
// guessing.
setWorkerUrl(maplibreWorkerUrl)

// Style layer ids for the modern-day country borders & name labels overlay,
// toggled on/off via its LayerToggleControl in the top-right corner.
const COUNTRY_BORDER_LAYER_IDS = ['country-boundaries', 'country-labels']

// Style layer ids for the Achaemenid Empire (c. 500 BCE) historical
// boundary overlay — one checkable item in the "Historical Empires"
// dropdown menu (see EmpireOverlayMenuControl) below.
const HISTORICAL_ACHAEMENID_LAYER_IDS = [
  'historical-achaemenid-fill',
  'historical-achaemenid-line',
  'historical-achaemenid-label',
]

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
    // borders & labels overlay (see the first LayerToggleControl below).
    'country-borders': {
      type: 'vector',
      url: 'https://demotiles.maplibre.org/tiles/tiles.json',
    },
    // Achaemenid Empire boundary, c. 500 BCE, from the community-maintained
    // "historical-basemaps" project (GPLv3; see public/data/ATTRIBUTION.md).
    'historical-achaemenid': {
      type: 'geojson',
      data: '/data/achaemenid-empire-bc500.geojson',
      attribution:
        'Historical boundaries (c. 500 BCE) &copy; <a href="https://github.com/aourednik/historical-basemaps">historical-basemaps</a> contributors (GPLv3)',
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
      id: 'historical-achaemenid-fill',
      type: 'fill',
      source: 'historical-achaemenid',
      paint: {
        // Darker/more saturated bronze + higher opacity than the initial
        // pass, which was hard to make out against the terrain basemap.
        'fill-color': '#8a5a17',
        'fill-opacity': 0.5,
      },
    },
    {
      id: 'historical-achaemenid-line',
      type: 'line',
      source: 'historical-achaemenid',
      paint: {
        'line-color': '#5c3a0f',
        'line-width': 2.2,
        // Dashed to signal an approximate historical boundary, matching
        // this feature's BORDERPRECISION: 1 ("approximate") in the source
        // dataset, as opposed to the solid modern-border lines above.
        'line-dasharray': [2, 1.5],
      },
    },
    {
      id: 'historical-achaemenid-label',
      type: 'symbol',
      source: 'historical-achaemenid',
      layout: {
        // MapLibre places one label per (multi)polygon feature at its
        // visual center by default, so this renders inside the shape.
        'text-field': ['get', 'NAME'],
        'text-font': ['Open Sans Semibold'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 2, 12, 5, 16, 8, 20],
        'text-max-width': 8,
      },
      paint: {
        'text-color': '#4a2e0c',
        'text-halo-color': 'rgba(255, 255, 255, 0.85)',
        'text-halo-width': 1.4,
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
        // Off by default; toggled on via the modern-borders control below.
        visibility: 'none',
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
        // Off by default; toggled on via the modern-borders control below.
        visibility: 'none',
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
      // Managed manually below: MapLibre's default auto-added attribution
      // control starts expanded even with `compact: true` set (that option
      // only controls its *styling*, not its initial open/closed state).
      attributionControl: false,
    })

    instance.addControl(new NavigationControl(), 'top-right')
    instance.addControl(
      new LayerToggleControl(COUNTRY_BORDER_LAYER_IDS, {
        initiallyVisible: false,
        label: 'Toggle Modern Borders',
        iconClassName: 'country-borders-ctrl',
        onAriaLabel: 'Hide modern country borders & names',
        offAriaLabel: 'Show modern country borders & names',
        iconSvg:
          '<svg viewBox="0 0 20 20" width="16" height="16" focusable="false" aria-hidden="true">' +
          '<rect x="3" y="3" width="14" height="14" rx="1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2" />' +
          '</svg>',
      }),
      'top-right',
    )
    instance.addControl(
      new EmpireOverlayMenuControl([
        {
          id: 'achaemenid',
          label: 'Achaemenid Empire (c. 500 BCE)',
          layerIds: HISTORICAL_ACHAEMENID_LAYER_IDS,
        },
      ]),
      'top-right',
    )
    instance.addControl(new ScaleControl(), 'bottom-left')
    instance.addControl(new AttributionControl({ compact: true }))

    instance.on('load', () => {
      // Collapse the attribution control to its small icon on load; by
      // default it opens expanded even with `compact: true` (that option
      // only forces the compact *pill* styling, not a closed initial
      // state — this mirrors a user manually clicking it closed once).
      const attribContainer = instance.getContainer().querySelector('.maplibregl-ctrl-attrib')
      if (attribContainer?.classList.contains('maplibregl-compact-show')) {
        attribContainer.querySelector('.maplibregl-ctrl-attrib-button')?.click()
      }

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
