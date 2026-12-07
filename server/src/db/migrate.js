import { config } from '../config.js'
import { closeDb, migrate, openDb, tableCounts } from './index.js'

openDb()
const tables = migrate()
const counts = tableCounts()
console.log('[migrate] 数据库 :', config.dbPath)
console.log('[migrate] 表/视图:', tables.join(', '))
console.log(
  '[migrate] 行数   :',
  Object.entries(counts)
    .map(([name, total]) => `${name}=${total}`)
    .join(' '),
)
closeDb()
