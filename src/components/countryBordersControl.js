/**
 * MapLibre `IControl` that toggles the visibility of a set of style layers
 * and renders as a single button, styled to match the built-in
 * NavigationControl/ScaleControl so it stacks correctly when added via
 * `map.addControl(control, 'top-right')`.
 *
 * Used to show/hide the modern-day country borders & name labels overlay
 * independently of the base map, so other overlays (e.g. historical
 * boundaries) aren't obscured by current-day context.
 */
export class CountryBordersControl {
  constructor(layerIds, { initiallyVisible = true } = {}) {
    this._layerIds = layerIds
    this._visible = initiallyVisible
    this._onClick = this._onClick.bind(this)
  }

  onAdd(map) {
    this._map = map

    this._container = document.createElement('div')
    this._container.className = 'maplibregl-ctrl maplibregl-ctrl-group country-borders-ctrl-group'

    this._button = document.createElement('button')
    this._button.type = 'button'
    this._button.className = 'maplibregl-ctrl-icon country-borders-ctrl'
    // Rendered as an inline SVG (colored via `currentColor`/the `color`
    // property) rather than a CSS mask painted through `background-color`,
    // since MapLibre's own `.maplibregl-ctrl button:hover` rule sets
    // `background-color` with higher specificity and would otherwise wash
    // out the icon's color while hovered.
    this._button.innerHTML =
      '<svg viewBox="0 0 20 20" width="16" height="16" focusable="false" aria-hidden="true">' +
      '<rect x="3" y="3" width="14" height="14" rx="1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2" />' +
      '</svg>'
    this._button.addEventListener('click', this._onClick)
    this._updateButton()
    this._container.appendChild(this._button)

    this._label = document.createElement('span')
    this._label.className = 'country-borders-ctrl-label'
    this._label.textContent = 'Toggle Modern Borders'
    this._container.appendChild(this._label)

    if (map.isStyleLoaded()) {
      this._applyVisibility()
    } else {
      map.once('load', () => this._applyVisibility())
    }

    return this._container
  }

  onRemove() {
    this._button.removeEventListener('click', this._onClick)
    this._container.remove()
    this._map = undefined
  }

  _onClick() {
    this._visible = !this._visible
    this._updateButton()
    this._applyVisibility()
  }

  _applyVisibility() {
    const visibility = this._visible ? 'visible' : 'none'
    for (const id of this._layerIds) {
      if (this._map.getLayer(id)) {
        this._map.setLayoutProperty(id, 'visibility', visibility)
      }
    }
  }

  _updateButton() {
    // No `title` attribute: the always-present "Toggle Modern Borders" label
    // already functions as the hover tooltip, and stacking a native title
    // tooltip on top of it would be redundant.
    const label = this._visible
      ? 'Hide modern country borders & names'
      : 'Show modern country borders & names'
    this._button.setAttribute('aria-label', label)
    this._button.setAttribute('aria-pressed', String(this._visible))
  }
}
