/**
 * Generates MapLibre style sources/layers from HISTORICAL_ENTITIES
 * (src/data/historicalEntities.js), so MapView.jsx's style definition
 * doesn't need a hand-written source + fill/line/label block per entity —
 * adding a new historical overlay only means adding an entry to that
 * index (plus a geometry file), not editing this generation logic.
 */

/** The fill/line/label layer ids generated for a given entity id. */
export function historicalLayerIds(entityId) {
  return [`historical-${entityId}-fill`, `historical-${entityId}-line`, `historical-${entityId}-label`]
}

/**
 * Builds the `sources` and `layers` MapLibre style fragments covering every
 * entity in `entities`. The caller is responsible for merging these into
 * the rest of the style (sources as an object spread, layers inserted at
 * the right position for draw order).
 */
export function buildHistoricalSourcesAndLayers(entities) {
  const sources = {}
  const layers = []

  for (const entity of entities) {
    const sourceId = `historical-${entity.id}`
    const [fillId, lineId, labelId] = historicalLayerIds(entity.id)
    // Layers for entities that start hidden get `visibility: 'none'` baked
    // into the style itself (not just set at runtime by the menu
    // control), so there's no flash of visible content before the
    // control's initial-state logic runs on load.
    const visibility = entity.initiallyVisible === false ? 'none' : 'visible'

    sources[sourceId] = {
      type: 'geojson',
      data: entity.file,
      attribution:
        `Historical boundaries (${entity.yearLabel}) &copy; ` +
        `<a href="${entity.source.url}">${entity.source.name}</a> contributors (${entity.source.license})`,
    }

    layers.push(
      {
        id: fillId,
        type: 'fill',
        source: sourceId,
        layout: { visibility },
        paint: {
          'fill-color': entity.style.fillColor,
          'fill-opacity': entity.style.fillOpacity,
        },
      },
      {
        id: lineId,
        type: 'line',
        source: sourceId,
        layout: { visibility },
        paint: {
          'line-color': entity.style.lineColor,
          'line-width': entity.style.lineWidth,
          ...(entity.style.lineDasharray ? { 'line-dasharray': entity.style.lineDasharray } : {}),
        },
      },
      {
        id: labelId,
        type: 'symbol',
        source: sourceId,
        layout: {
          visibility,
          // MapLibre places one label per (multi)polygon feature at its
          // visual center by default, so this renders inside the shape.
          'text-field': ['get', 'NAME'],
          'text-font': ['Open Sans Semibold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 2, 12, 5, 16, 8, 20],
          'text-max-width': 8,
        },
        paint: {
          'text-color': entity.style.textColor,
          'text-halo-color': 'rgba(255, 255, 255, 0.85)',
          'text-halo-width': 1.4,
        },
      },
    )
  }

  return { sources, layers }
}
