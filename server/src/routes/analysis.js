import { Router } from 'express'
import { asyncRoute, ok } from '../lib/http.js'
import { analysisOverview, documentStats, regionData } from '../services/documents.js'

const router = Router()

// 分析页四张图表：GET /api/analysis/overview
router.get(
  '/analysis/overview',
  asyncRoute((_req, res) => ok(res, analysisOverview())),
)

// 合规地图：GET /api/map/regions
router.get(
  '/map/regions',
  asyncRoute((_req, res) => {
    const regions = regionData()
    return ok(res, regions, {
      meta: { total: regions.reduce((sum, item) => sum + item.count, 0), regions: regions.length },
    })
  }),
)

// 平台整体概览：GET /api/overview
router.get(
  '/overview',
  asyncRoute((_req, res) =>
    ok(res, {
      stats: documentStats(),
      regions: regionData().length,
    }),
  ),
)

export default router
