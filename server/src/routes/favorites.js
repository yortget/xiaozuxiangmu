import { Router } from 'express'
import { rows, run } from '../db/index.js'
import { HttpError, asyncRoute, ok, toInt } from '../lib/http.js'
import { audit, requireAuth } from '../middleware/auth.js'
import { findDocument } from '../services/documents.js'

const router = Router()

router.use(requireAuth)

// 我的收藏：GET /api/favorites
router.get(
  '/',
  asyncRoute((req, res) => {
    const items = rows(
      `SELECT f.id, f.document_id, f.created_at, d.title, d.region, d.risk_level, d.source_type, d.publish_date
         FROM favorites f JOIN documents d ON d.id = f.document_id
        WHERE f.user_id = ?
        ORDER BY f.created_at DESC`,
      req.user.id,
    ).map((item) => ({
      id: item.id,
      documentId: item.document_id,
      title: item.title,
      region: item.region,
      riskLevel: item.risk_level,
      sourceType: item.source_type,
      publishDate: item.publish_date,
      createdAt: item.created_at,
    }))
    return ok(res, items)
  }),
)

// 收藏/取消收藏（同一接口幂等切换）：POST /api/favorites/:documentId/toggle
router.post(
  '/:documentId/toggle',
  asyncRoute((req, res) => {
    const documentId = toInt(req.params.documentId, 0, { min: 1 })
    if (!findDocument(documentId)) throw new HttpError(404, '未找到该文献', 40401)

    const existing = rows(
      'SELECT id FROM favorites WHERE user_id = ? AND document_id = ?',
      req.user.id,
      documentId,
    )[0]
    if (existing) {
      run('DELETE FROM favorites WHERE id = ?', existing.id)
      audit(req, 'favorite.remove', `取消收藏文献 #${documentId}`)
      return ok(res, { documentId, favorited: false }, { message: '已取消收藏' })
    }
    run('INSERT INTO favorites (user_id, document_id) VALUES (?, ?)', req.user.id, documentId)
    audit(req, 'favorite.add', `收藏文献 #${documentId}`)
    return ok(res, { documentId, favorited: true }, { message: '已加入收藏' })
  }),
)

// 删除收藏：DELETE /api/favorites/:documentId
router.delete(
  '/:documentId',
  asyncRoute((req, res) => {
    const documentId = toInt(req.params.documentId, 0, { min: 1 })
    run('DELETE FROM favorites WHERE user_id = ? AND document_id = ?', req.user.id, documentId)
    return ok(res, { documentId, favorited: false })
  }),
)

// 我收藏的文献 id 集合，用于列表页的一次性标记
router.get(
  '/ids',
  asyncRoute((req, res) =>
    ok(
      res,
      rows('SELECT document_id FROM favorites WHERE user_id = ?', req.user.id).map(
        (item) => item.document_id,
      ),
    ),
  ),
)

export default router
