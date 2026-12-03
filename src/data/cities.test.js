import { test } from 'node:test'
import assert from 'node:assert/strict'
import { citiesToGeoJSON } from './cities.js'

test('converts city records to GeoJSON points, preserving size and coordinate order', () => {
  assert.deepEqual(citiesToGeoJSON([{ name: 'Rome', coordinates: [12.4964, 41.9028], size: 5 }]), {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      properties: { name: 'Rome', size: 5 },
      geometry: { type: 'Point', coordinates: [12.4964, 41.9028] },
    }],
  })
})

test('rejects invalid names, coordinates and marker sizes', () => {
  const city = { name: 'Rome', coordinates: [12.4964, 41.9028], size: 1 }
  for (const invalid of [
    { ...city, name: ' ' },
    { ...city, coordinates: [181, 0] },
    { ...city, coordinates: [0, -91] },
    { ...city, coordinates: [0] },
    { ...city, size: 0 },
    { ...city, size: 6 },
    { ...city, size: 1.5 },
  ]) {
    assert.throws(() => citiesToGeoJSON([invalid]), /Invalid city at index 0/)
  }
})
