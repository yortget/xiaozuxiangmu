import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { config } from '../config.js'

const here = dirname(fileURLToPath(import.meta.url))

/** @type {DatabaseSync | null} */
let handle = null

/** 打开（或复用）SQLite 连接。WAL 模式让读写互不阻塞。 */
export function openDb() {
  if (handle) return handle
  mkdirSync(dirname(config.dbPath), { recursive: true })
  handle = new DatabaseSync(config.dbPath)
  handle.exec('PRAGMA journal_mode = WAL')
  handle.exec('PRAGMA foreign_keys = ON')
  handle.exec('PRAGMA busy_timeout = 5000')
  return handle
}

export function getDb() {
  return handle || openDb()
}

export function closeDb() {
  if (!handle) return
  handle.close()
  handle = null
}

/** 建表（幂等），返回本次新建的表名列表 */
export function migrate() {
  const db = getDb()
  const sql = readFileSync(join(here, 'schema.sql'), 'utf8')
  db.exec(sql)
  return listTables()
}

export function listTables() {
  return rows(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
  ).map((row) => row.name)
}

export function listViews() {
  return rows("SELECT name FROM sqlite_master WHERE type = 'view' ORDER BY name").map((row) => row.name)
}

/** 查询多行 */
export function rows(sql, ...params) {
  return getDb().prepare(sql).all(...params)
}

/** 查询单行，没有则返回 undefined */
export function row(sql, ...params) {
  return getDb().prepare(sql).get(...params)
}

/** 执行写入，返回 { changes, lastInsertRowid } */
export function run(sql, ...params) {
  return getDb().prepare(sql).run(...params)
}

/** 在事务里执行一批写入；异常自动回滚 */
export function transaction(fn) {
  const db = getDb()
  db.exec('BEGIN')
  try {
    const result = fn(db)
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

/** 表 → 行数，用于 About 页与健康检查展示 */
export function tableCounts() {
  const names = [...listTables(), ...listViews()]
  const counts = {}
  for (const name of names) {
    try {
      counts[name] = row(`SELECT COUNT(*) AS total FROM "${name}"`).total
    } catch {
      counts[name] = null
    }
  }
  return counts
}
