import express from 'express'
import { config } from './config.js'
import { attachUser, clientIp } from './middleware/auth.js'
import { fail } from './lib/http.js'
import authRoutes from './routes/auth.js'
import documentRoutes from './routes/documents.js'
import keywordRoutes from './routes/keywords.js'
import analysisRoutes from './routes/analysis.js'
import favoriteRoutes from './routes/favorites.js'
import collectionRoutes from './routes/collection.js'
import aiRoutes from './routes/ai.js'
import metaRoutes from './routes/meta.js'

/** 每个请求一条访问日志，便于在 journalctl 里排查 */
function accessLog(req, res, next) {
  const startedAt = process.hrtime.bigint()
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - startedAt) / 1e6
    // 健康检查不需要刷屏
    if (req.path.endsWith('/health')) return
    console.log(
      `[api] ${req.method} ${req.originalUrl} -> ${res.statusCode} ${ms.toFixed(1)}ms ${clientIp(req)}`,
    )
  })
  next()
}

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', true)
  app.use(express.json({ limit: '1mb' }))
  app.use(express.urlencoded({ extended: false }))
  app.use(accessLog)

  // 跨域：本地前端 5173 调试时用；线上同源部署由 nginx 反代，不需要
  if (config.corsOrigin) {
    app.use((req, res, next) => {
      res.setHeader('Access-Control-Allow-Origin', config.corsOrigin)
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
      res.setHeader('Access-Control-Max-Age', '86400')
      if (req.method === 'OPTIONS') return res.status(204).end()
      next()
    })
  }

  const api = express.Router()
  api.use(attachUser)
  // 直接打开接口基址时给出可读说明，方便验收
  api.get('/', (_req, res) =>
    res.json({
      code: 0,
      message: '三亚紫金矿业跨境合规文本平台 · 后端接口基址',
      data: {
        name: 'zijinkuangye-api',
        version: config.version,
        health: `${config.apiPrefix}/health`,
        meta: `${config.apiPrefix}/meta`,
        auth: [`${config.apiPrefix}/auth/register`, `${config.apiPrefix}/auth/login`],
        docs: `${config.apiPrefix}/meta`,
      },
    }),
  )
  api.use(metaRoutes)
  api.use('/auth', authRoutes)
  api.use('/documents', documentRoutes)
  api.use('/keywords', keywordRoutes)
  api.use(analysisRoutes)
  api.use('/favorites', favoriteRoutes)
  api.use('/collection', collectionRoutes)
  api.use('/ai', aiRoutes)
  api.use((_req, res) => fail(res, 404, '接口不存在', 40400))

  app.use(config.apiPrefix, api)

  // 统一错误处理
  // eslint-disable-next-line no-unused-vars
  app.use((error, _req, res, _next) => {
    if (error?.type === 'entity.parse.failed') {
      return fail(res, 400, '请求体不是合法的 JSON', 40000)
    }
    const status = Number(error?.status) || 500
    if (status >= 500) console.error('[api] 未处理异常：', error)
    return fail(res, status, error?.message || '服务器内部错误', error?.code || status)
  })

  return app
}
