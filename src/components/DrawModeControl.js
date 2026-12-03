/**
 * MapLibre `IControl` that toggles "draw mode" on/off. Unlike
 * `LayerToggleControl`, this doesn't control layer visibility directly —
 * it just notifies the app (via `onToggle`) so a React panel (DrawPanel)
 * can mount/unmount the actual Terra Draw instance and its UI. Reuses the
 * same `.layer-toggle-ctrl` hover/glow styling as the other controls for
 * visual consistency.
 */
export class DrawModeControl {
  constructor({ onToggle } = {}) {
    this._active = false
    this._onToggle = onToggle
    this._onClick = this._onClick.bind(this)
  }

  onAdd(map) {
    this._map = map

    this._container = document.createElement('div')
    this._container.className = 'maplibregl-ctrl maplibregl-ctrl-group layer-toggle-ctrl-group draw-mode-ctrl-group'

    this._button = document.createElement('button')
    this._button.type = 'button'
    this._button.className = 'maplibregl-ctrl-icon layer-toggle-ctrl draw-mode-ctrl'
    this._button.innerHTML =
      '<svg viewBox="0 0 20 20" width="16" height="16" focusable="false" aria-hidden="true">' +
      '<path d="M14.3 3.3a1.5 1.5 0 0 1 2.1 2.1L6 16 2.5 17 3.5 13.5z" fill="none" ' +
      'stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" />' +
      '<path d="M12 5.5 14.5 8" stroke="currentColor" stroke-width="1.4" />' +
      '</svg>'
    this._button.addEventListener('click', this._onClick)
    this._updateButton()
    this._container.appendChild(this._button)

    this._label = document.createElement('span')
    this._label.className = 'layer-toggle-ctrl-label'
    this._label.textContent = 'Draw a New Map'
    this._container.appendChild(this._label)

    return this._container
  }

  onRemove() {
    this._button.removeEventListener('click', this._onClick)
    this._container.remove()
    this._map = undefined
  }

  /** Sets active state from outside (e.g. a "close" button in the panel). */
  setActive(active) {
    if (active === this._active) return
    this._active = active
    this._updateButton()
    this._onToggle?.(this._active)
  }

  _onClick() {
    this.setActive(!this._active)
  }

  _updateButton() {
    const label = this._active ? 'Exit draw mode' : 'Draw a new map'
    this._button.setAttribute('aria-label', label)
    this._button.setAttribute('aria-pressed', String(this._active))
  }
}
