import { existsSync, rmSync } from 'node:fs'
import { config } from '../config.js'

/**
 * 清空数据库文件（含 WAL/SHM），用于演示环境重新初始化。
 * 执行后请再运行 npm run db:seed。
 */
const files = [config.dbPath, `${config.dbPath}-wal`, `${config.dbPath}-shm`]
let removed = 0
for (const file of files) {
  if (!existsSync(file)) continue
  rmSync(file, { force: true })
  console.log('[reset] 已删除 :', file)
  removed += 1
}
console.log(removed ? `[reset] 共删除 ${removed} 个文件，请执行 npm run db:seed` : '[reset] 没有可删除的数据库文件')
