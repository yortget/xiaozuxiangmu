import { createApp } from './app.js'
import { config } from './config.js'
import { closeDb, openDb, row, tableCounts } from './db/index.js'
import { migrate } from './db/index.js'

function banner() {
  const counts = tableCounts()
  console.log('──────────────────────────────────────────────')
  console.log(' 三亚紫金矿业 · 跨境合规文本平台 后端接口')
  console.log(` 版本      : ${config.version} (${config.env})`)
  console.log(` 监听      : http://${config.host}:${config.port}${config.apiPrefix}`)
  console.log(` 数据库    : ${config.dbPath}`)
  console.log(
    ` 数据表    : ${Object.keys(counts).length} 个 → ${Object.entries(counts)
      .map(([name, total]) => `${name}(${total})`)
      .join(' ')}`,
  )
  console.log('──────────────────────────────────────────────')
}

openDb()
migrate()

const app = createApp()
const server = app.listen(config.port, config.host, () => {
  banner()
  const documents = row('SELECT COUNT(*) AS total FROM documents').total
  if (!documents) {
    console.warn('[启动提示] 数据库里还没有文献，请先执行：npm run db:seed')
  }
})

function shutdown(signal) {
  console.log(`\n[api] 收到 ${signal}，正在关闭服务…`)
  server.close(() => {
    closeDb()
    process.exit(0)
  })
  setTimeout(() => process.exit(1), 5000).unref()
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
