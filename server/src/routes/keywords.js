import { Router } from 'express'
import { HttpError, asyncRoute, ok, toInt } from '../lib/http.js'
import { keywordDetail, keywordList } from '../services/documents.js'

const router = Router()

// 关键词聚合（词云）：GET /api/keywords?limit=200
router.get(
  '/',
  asyncRoute((req, res) =>
    ok(res, keywordList(toInt(req.query.limit, 200, { min: 1, max: 500 }))),
  ),
)

// 关键词档案：GET /api/keywords/:name/related
router.get(
  '/:name/related',
  asyncRoute((req, res) => {
    const detail = keywordDetail(String(req.params.name || '').trim())
    if (!detail) throw new HttpError(404, '未收录该关键词', 40402)
    return ok(res, detail)
  }),
)

export default router
