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
    this._container.className = 'maplibregl-ctrl maplibregl-ctrl-group'

    this._button = document.createElement('button')
    this._button.type = 'button'
    this._button.className = 'maplibregl-ctrl-icon country-borders-ctrl'
    this._button.addEventListener('click', this._onClick)
    this._updateButton()
    this._container.appendChild(this._button)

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
    const label = this._visible
      ? 'Hide modern country borders & names'
      : 'Show modern country borders & names'
    this._button.title = label
    this._button.setAttribute('aria-label', label)
    this._button.setAttribute('aria-pressed', String(this._visible))
  }
}
