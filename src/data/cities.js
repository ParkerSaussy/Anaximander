/**
 * @typedef {object} City
 * @property {string} name
 * @property {[number, number]} coordinates Longitude and latitude in degrees.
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
      const { name, coordinates, size } = city
      if (
        typeof name !== 'string' || !name.trim() ||
        !Array.isArray(coordinates) || coordinates.length !== 2 ||
        !Number.isFinite(coordinates[0]) || Math.abs(coordinates[0]) > 180 ||
        !Number.isFinite(coordinates[1]) || Math.abs(coordinates[1]) > 90 ||
        !Number.isInteger(size) || size < 1 || size > 5
      ) {
        throw new Error(`Invalid city at index ${index}: expected a name, [longitude, latitude], and size 1-5`)
      }

      return {
        type: 'Feature',
        properties: { name, size },
        geometry: { type: 'Point', coordinates },
      }
    }),
  }
}
