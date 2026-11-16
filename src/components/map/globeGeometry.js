const rad = Math.PI / 180
const ringTolerance = [0.48, 0.78]
const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

export const defaultCenter = spherePoint(21, 23)

export function spherePoint(lon, lat, radius = 1) {
  const angle = lon * rad
  const polar = lat * rad
  const flat = Math.cos(polar) * radius
  return [Math.sin(angle) * flat, Math.sin(polar) * radius, Math.cos(angle) * flat]
}

export function lonLat([x, y, z]) {
  return [Math.atan2(x, z) / rad, Math.asin(clamp(y, -1, 1)) / rad]
}

export function interpolateCenter(from, to, t) {
  const dot = clamp(from[0] * to[0] + from[1] * to[1] + from[2] * to[2], -1, 1)
  const angle = Math.acos(dot)
  if (angle < 0.0001 || t >= 1) return to
  const sine = Math.sin(angle)
  if (Math.abs(sine) < 0.0001) {
    const [lon, lat] = lonLat(from)
    const [nextLon, nextLat] = lonLat(to)
    return spherePoint(lon + ((((nextLon - lon) % 360) + 540) % 360 - 180) * t, lat + (nextLat - lat) * t)
  }
  const left = Math.sin((1 - t) * angle) / sine
  const right = Math.sin(t * angle) / sine
  return from.map((value, index) => value * left + to[index] * right)
}

// Column-major rotation with geographic north at the top of the view.
export function cameraMatrix([x, y, z]) {
  const horizontal = Math.hypot(x, z) || 1
  const rx = z / horizontal
  const rz = -x / horizontal
  return new Float32Array([rx, y * rz, x, 0, z * rx - x * rz, y, rz, -y * rx, z])
}

function segment(points, from, to, radius) {
  points.push(...spherePoint(from[0], from[1], radius), ...spherePoint(to[0], to[1], radius))
}

function coastlines(data, tolerance) {
  const positions = []
  function collect(ring) {
    if (ring.length < 3) return
    const start = positions.length
    let previous = ring[0]
    for (let index = 1; index < ring.length; index++) {
      const next = ring[index]
      const dLon = (((next[0] - previous[0]) % 360) + 540) % 360 - 180
      const dLat = next[1] - previous[1]
      const length = Math.hypot(dLon * Math.cos(previous[1] * rad), dLat)
      if (length < tolerance && index < ring.length - 1) continue
      // Short spherical chords stay over the surface, including across the date line.
      if (length < 0.001) continue
      const parts = Math.max(1, Math.ceil(length / 5))
      for (let i = 0; i < parts; i++) {
        segment(positions, [previous[0] + dLon * i / parts, previous[1] + dLat * i / parts],
          [previous[0] + dLon * (i + 1) / parts, previous[1] + dLat * (i + 1) / parts], 1.006)
      }
      previous = next
    }
    if (positions.length === start) segment(positions, ring[0], ring[1], 1.006)
  }

  for (const feature of data.features) {
    const shape = feature.geometry
    if (shape?.type === 'Polygon') shape.coordinates.forEach(collect)
    if (shape?.type === 'MultiPolygon') shape.coordinates.forEach(polygon => polygon.forEach(collect))
  }
  return new Float32Array(positions)
}

function graticule() {
  const positions = []
  for (let lat = -75; lat <= 75; lat += 15) {
    for (let lon = -180; lon < 180; lon += 5) segment(positions, [lon, lat], [lon + 5, lat], 1.003)
  }
  for (let lon = -180; lon < 180; lon += 15) {
    for (let lat = -90; lat < 90; lat += 5) segment(positions, [lon, lat], [lon, lat + 5], 1.003)
  }
  return new Float32Array(positions)
}

function ocean() {
  const points = []
  const indices = []
  const columns = 64
  const rows = 36
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) points.push(...spherePoint(column * 360 / columns, row * 180 / rows - 90))
  }
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const a = row * (columns + 1) + column
      const b = a + columns + 1
      indices.push(a, a + 1, b, a + 1, b + 1, b)
    }
  }
  return { points: new Float32Array(points), indices: new Uint16Array(indices) }
}

const countryCache = new WeakMap()

export function globeGeometry(data, locations) {
  let borders = countryCache.get(data)
  if (!borders) {
    borders = ringTolerance.map(tolerance => coastlines(data, tolerance))
    countryCache.set(data, borders)
  }
  const surface = ocean()
  const grid = graticule()
  const markers = new Float32Array(locations.flatMap(location => spherePoint(...location.coordinates, 1.019)))
  return { surface, grid, borders, markers }
}
