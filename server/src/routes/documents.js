import { Router } from 'express'
import { row, rows, run } from '../db/index.js'
import { HttpError, asyncRoute, ok, toInt } from '../lib/http.js'
import { clientIp } from '../middleware/auth.js'
import {
  categoryCounts,
  documentStats,
  findDocument,
  searchDocuments,
} from '../services/documents.js'

const router = Router()

/** 相同来源在 15 秒内重复检索同一关键词只记一次，避免前端逐字输入刷屏 */
const recentSearches = new Map()

function logSearch(req, { search, category, risk, resultCount }) {
  const term = String(search || '').trim()
  if (!term) return
  const key = `${req.user?.id ?? clientIp(req)}:${term}`
  const now = Date.now()
  const last = recentSearches.get(key)
  if (last && now - last < 15_000) return
  recentSearches.set(key, now)
  if (recentSearches.size > 2000) recentSearches.clear()
  try {
    run(
      'INSERT INTO search_logs (user_id, query, category, risk_level, result_count) VALUES (?, ?, ?, ?, ?)',
      req.user?.id ?? null,
      term.slice(0, 120),
      String(category || 'all'),
      String(risk ?? ''),
      Number(resultCount) || 0,
    )
  } catch (error) {
    console.warn('[search_logs] 写入失败：', error.message)
  }
}

// 文本库检索：GET /api/documents?search=&category=&risk=&sort=&page=&pageSize=
router.get(
  '/',
  asyncRoute((req, res) => {
    const result = searchDocuments({
      search: req.query.search,
      category: req.query.category,
      risk: toInt(req.query.risk, 0, { min: 0, max: 2 }),
      sort: req.query.sort === 'asc' ? 'asc' : 'desc',
      page: toInt(req.query.page, 1, { min: 1 }),
      pageSize: toInt(req.query.pageSize, 3, { min: 1, max: 100 }),
    })
    logSearch(req, {
      search: req.query.search,
      category: req.query.category,
      risk: req.query.risk,
      resultCount: result.total,
    })
    return ok(res, result.items, {
      meta: {
        total: result.total,
        totalAll: result.totalAll,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: result.totalPages,
        category: req.query.category || 'all',
        risk: toInt(req.query.risk, 0, { min: 0, max: 2 }),
        sort: req.query.sort === 'asc' ? 'asc' : 'desc',
        search: String(req.query.search || ''),
      },
    })
  }),
)

// 概览指标：GET /api/documents/stats
router.get(
  '/stats',
  asyncRoute((_req, res) => ok(res, documentStats())),
)

// 分类及计数：GET /api/documents/categories
router.get(
  '/categories',
  asyncRoute((_req, res) => ok(res, categoryCounts())),
)

// 检索热词：GET /api/documents/hot-searches
router.get(
  '/hot-searches',
  asyncRoute((_req, res) =>
    ok(
      res,
      rows(
        `SELECT query AS name, COUNT(*) AS count FROM search_logs
          WHERE query <> '' GROUP BY query ORDER BY count DESC, query ASC LIMIT 12`,
      ),
    ),
  ),
)

// 详情：GET /api/documents/:id
router.get(
  '/:id',
  asyncRoute((req, res) => {
    const id = toInt(req.params.id, 0, { min: 0 })
    const document = findDocument(id)
    if (!document) throw new HttpError(404, '未找到该文献', 40401)
    const favorites = row(
      'SELECT COUNT(*) AS total FROM favorites WHERE document_id = ?',
      id,
    ).total
    return ok(res, { ...document, favoriteCount: favorites })
  }),
)

export default router
