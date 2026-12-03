/**
 * Index of historical boundary overlays (empires, cities, kingdoms, etc.).
 * Each entry points at a GeoJSON geometry file in public/data/ plus the
 * metadata needed to render and attribute it — name, approximate year,
 * per-entity colors, and source/license.
 *
 * Adding a new historical entity to the map means: add its GeoJSON file to
 * public/data/, add one entry here, done. MapView.jsx (via
 * historicalOverlayStyle.js) generates the matching style source, the
 * fill/line/label layers, and the "Historical Empires" dropdown menu item
 * for every entry automatically — no other file needs to change.
 */
export const HISTORICAL_ENTITIES = [
  {
    id: 'achaemenid',
    name: 'Achaemenid Empire',
    year: -500,
    yearLabel: 'c. 500 BCE',
    file: '/data/achaemenid-empire-bc500.geojson',
    // Shown by default when the app loads.
    initiallyVisible: true,
    // Matches this feature's BORDERPRECISION: 1 ("approximate") in the
    // source dataset; rendered as a dashed line rather than solid.
    borderPrecision: 'approximate',
    style: {
      fillColor: '#8a5a17',
      fillOpacity: 0.5,
      lineColor: '#5c3a0f',
      lineWidth: 2.2,
      lineDasharray: [2, 1.5],
      textColor: '#4a2e0c',
    },
    source: {
      name: 'historical-basemaps',
      url: 'https://github.com/aourednik/historical-basemaps',
      license: 'GPLv3',
    },
  },
]
