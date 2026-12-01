import { useEffect, useRef, useState } from 'react'
import { Map as MapLibreMap, NavigationControl, ScaleControl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import './MapView.css'

// Topographic raster basemap (hillshading, elevation, contours) served by
// OpenTopoMap, a free community tile service that requires no API key.
// Swap for a hosted style (e.g. MapTiler, Stadia Maps) for production use,
// since OpenTopoMap's public servers are rate-limited and ask for an
// identifying User-Agent/Referer, which browsers supply automatically.
const DEFAULT_STYLE = {
  version: 8,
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
  },
  layers: [
    {
      id: 'opentopomap',
      type: 'raster',
      source: 'opentopomap',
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
