
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'

const dist = 'dist'
const assets = join(dist, 'assets')
const manifest = JSON.parse(readFileSync(join(dist, '.vite', 'manifest.json'), 'utf8'))
const gzipBytes = name => gzipSync(readFileSync(join(dist, name)), { level: 9 }).length
const budget = { home: 250_000, chunk: 150_000 }

function staticJavaScript(keys) {
  const visited = new Set()
  const files = new Set()
  function visit(key) {
    if (visited.has(key)) return
    const item = manifest[key]
    if (!item) throw new Error('Build manifest is missing ' + key)
    visited.add(key)
    if (item.file.endsWith('.js')) files.add(item.file)
    item.imports?.forEach(visit)
  }
  keys.forEach(visit)
  return [...files]
}

const sizes = new Map(readdirSync(assets).filter(name => name.endsWith('.js')).map(name => {
  const file = 'assets/' + name
  return [file, gzipBytes(file)]
}))
const sum = files => files.reduce((total, file) => total + sizes.get(file), 0)
const index = Object.keys(manifest).find(key => manifest[key].isEntry)
const terrain = Object.keys(manifest).find(key => key.endsWith('/Topography.jsx'))
const home = sum(staticJavaScript([index, terrain]))
const routeNames = ['Library', 'Keywords', 'Analysis', 'Map', 'Ask', 'About']
const routes = routeNames.map(name => ({
  route: '/' + name.toLowerCase(),
  entryAndRouteGzip: sum(staticJavaScript([index, 'src/pages/' + name + '.jsx'])),
}))

const biggest = [...sizes].sort((left, right) => right[1] - left[1])
const world = readdirSync(assets).find(name => /^world-.+\.json$/.test(name))
console.log('Home first viewport (including WebGL asset):', home, 'bytes gzip')
console.log('Largest chunk:', biggest[0][0], biggest[0][1], 'bytes gzip')
console.table(routes)
console.log('World GeoJSON:', gzipBytes('assets/' + world), 'bytes gzip')
console.log('Title font:', statSync(join(dist, 'fonts/noto-serif-sc.woff2')).size, 'bytes WOFF2')
if (home > budget.home || biggest.some(([, size]) => size > budget.chunk)) {
  throw new Error('JavaScript gzip budget exceeded')
}
