import { Router } from 'express'
import { row, tableCounts } from '../db/index.js'
import { config } from '../config.js'
import { asyncRoute, ok } from '../lib/http.js'

const router = Router()

// 健康检查：GET /api/health
router.get(
  '/health',
  asyncRoute((_req, res) => {
    const probe = row('SELECT COUNT(*) AS total FROM documents')
    return ok(res, {
      status: 'ok',
      service: 'zijinkuangye-api',
      version: config.version,
      env: config.env,
      uptimeSeconds: Math.round(process.uptime()),
      node: process.version,
      database: { driver: 'node:sqlite', documents: probe.total },
      serverTime: new Date().toISOString(),
    })
  }),
)

// 平台元信息（About 页的「后端与数据库」面板）：GET /api/meta
router.get(
  '/meta',
  asyncRoute((_req, res) => {
    const counts = tableCounts()
    return ok(res, {
      platform: {
        name: '三亚紫金矿业 · 跨境合规文本平台',
        shortName: 'zijinkuangye',
        version: config.version,
        apiBase: `${config.apiPrefix}`,
        environment: config.env,
      },
      stack: {
        frontend: ['React 19', 'React Router 7', 'Vite 7', 'ECharts 6', 'GSAP + Motion'],
        backend: ['Node.js 24', 'Express 5', 'node:sqlite', 'node:crypto (scrypt / HS256 JWT)'],
        database: { type: 'SQLite', file: 'zijinkuangye.sqlite', driver: 'node:sqlite (内置)' },
      },
      database: {
        file: config.dbPath.split(/[\\/]/).pop(),
        tables: counts,
        tableCount: Object.keys(counts).length,
      },
      endpoints: ENDPOINTS,
      serverTime: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
    })
  }),
)

const ENDPOINTS = [
  { method: 'GET', path: '/api/health', desc: '后端健康检查' },
  { method: 'GET', path: '/api/meta', desc: '平台元信息与数据库统计' },
  { method: 'POST', path: '/api/auth/register', desc: '注册账号' },
  { method: 'POST', path: '/api/auth/login', desc: '登录并签发 JWT' },
  { method: 'GET', path: '/api/auth/me', desc: '当前登录用户' },
  { method: 'POST', path: '/api/auth/logout', desc: '退出登录' },
  { method: 'GET', path: '/api/documents', desc: '文本库检索（搜索/分类/风险/排序/分页）' },
  { method: 'GET', path: '/api/documents/stats', desc: '语料概览指标' },
  { method: 'GET', path: '/api/documents/categories', desc: '来源分类及计数' },
  { method: 'GET', path: '/api/documents/:id', desc: '文献详情' },
  { method: 'GET', path: '/api/keywords', desc: '关键词聚合' },
  { method: 'GET', path: '/api/keywords/:name/related', desc: '关键词关联文献与分组' },
  { method: 'GET', path: '/api/analysis/overview', desc: '分析图表数据' },
  { method: 'GET', path: '/api/map/regions', desc: '合规地图地区分布' },
  { method: 'GET', path: '/api/favorites', desc: '我的收藏（需登录）' },
  { method: 'POST', path: '/api/favorites/:documentId/toggle', desc: '收藏/取消收藏（需登录）' },
  { method: 'GET', path: '/api/collection/tasks', desc: '采集任务列表' },
  { method: 'POST', path: '/api/collection/tasks', desc: '新建采集任务（需登录）' },
  { method: 'POST', path: '/api/collection/tasks/:id/run', desc: '执行采集任务（需登录）' },
  { method: 'GET', path: '/api/ai/status', desc: '问答可用性' },
  { method: 'POST', path: '/api/ai/chat', desc: '流式问答（服务端 RAG + 落库）' },
  { method: 'GET', path: '/api/ai/sessions', desc: '我的问答会话（需登录）' },
]

export default router
