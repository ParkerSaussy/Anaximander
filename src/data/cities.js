/**
 * @typedef {object} City
 * @property {string} name
 * @property {string} description Brief historical summary.
 * @property {number} lat Latitude in degrees.
 * @property {number} long Longitude in degrees.
 * @property {1 | 2 | 3 | 4 | 5} size Marker size.
 */

/**
 * Convert city records to a GeoJSON source, rejecting invalid records.
 * @param {City[]} cities
 */
export function citiesToGeoJSON(cities) {
  return {
    type: 'FeatureCollection',
    features: cities.map((city, index) => {
      const { name, lat, long, size } = city
      if (
        typeof name !== 'string' || !name.trim() ||
        !Number.isFinite(lat) || Math.abs(lat) > 90 ||
        !Number.isFinite(long) || Math.abs(long) > 180 ||
        !Number.isInteger(size) || size < 1 || size > 5
      ) {
        throw new Error(`Invalid city at index ${index}: expected a name, lat, long, and size 1-5`)
      }

      return {
        type: 'Feature',
        properties: { name, size },
        geometry: { type: 'Point', coordinates: [long, lat] },
      }
    }),
  }
}
