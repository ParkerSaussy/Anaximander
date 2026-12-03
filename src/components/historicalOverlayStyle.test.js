import { test } from 'node:test'
import assert from 'node:assert/strict'
import { enableHistoricalHover } from './historicalOverlayStyle.js'

test('highlights only the topmost hovered entity and restores it on exit or while drawing', () => {
  const handlers = {}
  const canvasHandlers = {}
  const changes = []
  let features = []
  const canvas = {
    addEventListener: (event, handler) => { canvasHandlers[event] = handler },
    removeEventListener: (event) => { delete canvasHandlers[event] },
  }
  const map = {
    on: (event, handler) => { handlers[event] = handler },
    off: (event) => { delete handlers[event] },
    getCanvas: () => canvas,
    getLayer: () => true,
    queryRenderedFeatures: () => features,
    setPaintProperty: (...args) => { changes.push(args) },
  }
  const entity = (id) => ({ id, style: { fillOpacity: 0.5, lineWidth: 2 } })
  const hover = enableHistoricalHover(map, [entity('one'), entity('two')])

  features = [{ layer: { id: 'historical-two-fill' } }, { layer: { id: 'historical-one-fill' } }]
  handlers.mousemove({ point: [0, 0] })
  assert.deepEqual(changes, [
    ['historical-two-fill', 'fill-opacity', 0.62],
    ['historical-two-line', 'line-width', 2.6],
  ])
  handlers.mousemove({ point: [0, 0] })
  assert.equal(changes.length, 2)

  features = [{ layer: { id: 'historical-one-fill' } }]
  handlers.mousemove({ point: [0, 0] })
  assert.deepEqual(changes.slice(2), [
    ['historical-two-fill', 'fill-opacity', 0.5],
    ['historical-two-line', 'line-width', 2],
    ['historical-one-fill', 'fill-opacity', 0.62],
    ['historical-one-line', 'line-width', 2.6],
  ])
  hover.setEnabled(false)
  assert.deepEqual(changes.slice(-2), [
    ['historical-one-fill', 'fill-opacity', 0.5],
    ['historical-one-line', 'line-width', 2],
  ])
  handlers.mousemove({ point: [0, 0] })
  assert.equal(changes.length, 8)
  hover.setEnabled(true)
  handlers.mousemove({ point: [0, 0] })
  canvasHandlers.mouseleave()
  assert.deepEqual(changes.slice(-2), [
    ['historical-one-fill', 'fill-opacity', 0.5],
    ['historical-one-line', 'line-width', 2],
  ])
  hover.remove()
  assert.deepEqual(handlers, {})
  assert.deepEqual(canvasHandlers, {})
})
