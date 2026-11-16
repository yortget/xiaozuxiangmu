import { readdirSync, readFileSync } from 'node:fs'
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
const firstViewport = staticJavaScript([index])
const counter = 'src/components/home/CorpusCount.jsx'
const globe = 'src/components/map/Globe3D.jsx'
const map2d = 'src/pages/Map.jsx'
const home = sum(staticJavaScript([index, counter]))
const deferred = /(?:Globe3D|Topography|Stack|CorpusCount)/
if (firstViewport.some(file => deferred.test(file))) throw new Error('A deferred scene is in the home entry graph')
if (!manifest[globe]?.isDynamicEntry || staticJavaScript([index, map2d]).includes(manifest[globe].file)) {
  throw new Error('3D must be a separate entry loaded by the map mode switch')
}
const routeNames = ['Library', 'Keywords', 'Analysis', 'Map', 'Ask', 'About']
const routes = routeNames.map(name => ({
  route: '/' + name.toLowerCase(),
  entryAndRouteGzip: sum(staticJavaScript([index, 'src/pages/' + name + '.jsx'])),
}))

const biggest = [...sizes].sort((left, right) => right[1] - left[1])
const world = readdirSync(assets).find(name => /^world-.+\.json$/.test(name))
console.log('Home static entry:', sum(firstViewport), 'bytes gzip')
console.log('Home with the viewport counter:', home, 'bytes gzip')
console.log('On-demand 3D module:', gzipBytes(manifest[globe].file), 'bytes gzip')
console.log('Largest chunk:', biggest[0][0], biggest[0][1], 'bytes gzip')
console.table(routes)
console.log('World GeoJSON:', gzipBytes('assets/' + world), 'bytes gzip')
if (home > budget.home || biggest.some(([, size]) => size > budget.chunk)) {
  throw new Error('JavaScript gzip budget exceeded')
}
