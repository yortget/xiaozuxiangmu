// 把前端使用的语料快照同步给后端（npm run corpus:sync）
// 数据源的唯一维护点是 src/data/complianceDocs.json，后端 seed 读取 server/data/knowledge 下的副本。
import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'

const source = join(process.cwd(), 'src', 'data', 'complianceDocs.json')
const target = join(process.cwd(), 'server', 'data', 'knowledge', 'complianceDocs.json')

mkdirSync(dirname(target), { recursive: true })
copyFileSync(source, target)

const docs = JSON.parse(readFileSync(target, 'utf8'))
const keywords = new Set()
docs.forEach((doc) => (doc.keywords || []).forEach((item) => keywords.add(item)))

console.log('[corpus:sync] 已同步 →', target)
console.log(`[corpus:sync] 文献 ${docs.length} 篇，关键词 ${keywords.size} 个，大小 ${(statSync(target).size / 1024).toFixed(1)} KB`)
console.log('[corpus:sync] 如需重建数据库，请执行 npm run db:reset && npm run db:seed')
