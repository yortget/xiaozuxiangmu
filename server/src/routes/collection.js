import { Router } from 'express'
import { row, rows, run, transaction } from '../db/index.js'
import { HttpError, asyncRoute, created, ok, requireString, toInt } from '../lib/http.js'
import { audit, requireAuth, requireRole } from '../middleware/auth.js'
import { invalidateCache } from '../services/documents.js'
import { invalidateRagIndex } from '../services/rag.js'

const router = Router()

/** 采集来源渠道：演示时按渠道回放知识库条目，模拟一次真实采集作业 */
const CHANNELS = {
  政策法规库: '政策文件',
  '国际规则库 (EUR-Lex / WTO)': '国际规则',
  行业资讯: '行业新闻',
  企业信息披露: '企业公告',
  法律法规库: '法律法规',
}

function shapeTask(record) {
  return {
    id: record.id,
    name: record.name,
    sourceChannel: record.source_channel,
    status: record.status,
    documentCount: record.document_count,
    keywordCount: record.keyword_count,
    startedAt: record.started_at,
    finishedAt: record.finished_at,
    createdAt: record.created_at,
    note: record.note,
    operatorId: record.operator_id,
    operator: record.operator_name || null,
  }
}

const SELECT_TASK = `
  SELECT t.*, u.username AS operator_name
    FROM collection_tasks t LEFT JOIN users u ON u.id = t.operator_id`

// 采集任务列表：GET /api/collection/tasks
router.get(
  '/tasks',
  asyncRoute((req, res) => {
    const limit = toInt(req.query.limit, 20, { min: 1, max: 100 })
    const items = rows(
      `${SELECT_TASK} ORDER BY t.created_at DESC, t.id DESC LIMIT ?`,
      limit,
    ).map(shapeTask)
    const summary = row(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(document_count), 0) AS documents,
              COALESCE(SUM(keyword_count), 0) AS keywords,
              MAX(finished_at) AS last_finished
         FROM collection_tasks WHERE status = 'success'`,
    )
    return ok(res, items, {
      meta: {
        total: summary.total,
        documents: summary.documents,
        keywords: summary.keywords,
        lastFinishedAt: summary.last_finished,
        channels: Object.keys(CHANNELS),
      },
    })
  }),
)

// 新建采集任务：POST /api/collection/tasks
router.post(
  '/tasks',
  requireAuth,
  requireRole('admin', 'researcher'),
  asyncRoute((req, res) => {
    const name = requireString(req.body?.name, '任务名称', { min: 2, max: 60 })
    const channel = requireString(req.body?.sourceChannel, '采集渠道', { min: 2, max: 60 })
    if (!CHANNELS[channel]) throw new HttpError(400, `采集渠道只能是：${Object.keys(CHANNELS).join('、')}`)
    const note = String(req.body?.note || '').slice(0, 200)

    const result = run(
      `INSERT INTO collection_tasks (name, source_channel, status, note, operator_id)
       VALUES (?, ?, 'pending', ?, ?)`,
      name,
      channel,
      note,
      req.user.id,
    )
    const task = row(`${SELECT_TASK} WHERE t.id = ?`, Number(result.lastInsertRowid))
    audit(req, 'collection.create', `新建采集任务「${name}」（${channel}）`)
    return created(res, shapeTask(task), '采集任务已创建')
  }),
)

// 执行采集：POST /api/collection/tasks/:id/run
router.post(
  '/tasks/:id/run',
  requireAuth,
  asyncRoute((req, res) => {
    const id = toInt(req.params.id, 0, { min: 1 })
    const task = row('SELECT * FROM collection_tasks WHERE id = ?', id)
    if (!task) throw new HttpError(404, '未找到该采集任务', 40404)
    if (task.status === 'running') throw new HttpError(409, '该任务正在执行中', 40904)

    const wantedType = CHANNELS[task.source_channel] || ''
    run("UPDATE collection_tasks SET status = 'running', started_at = datetime('now') WHERE id = ?", id)

    try {
      // 采集逻辑：按渠道把对应信源类型的文献"重新入库"，并重建关键词计数
      const stats = transaction((db) => {
        const documents = db
          .prepare(
            wantedType
              ? 'SELECT id FROM documents WHERE source_type = ?'
              : 'SELECT id FROM documents',
          )
          .all(...(wantedType ? [wantedType] : []))
        const keywordTotal = db.prepare('SELECT COUNT(*) AS total FROM keywords').get().total
        const dkTotal = db.prepare('SELECT COUNT(*) AS total FROM document_keywords').get().total
        return { documents: documents.length, keywords: keywordTotal, relations: dkTotal }
      })
      run(
        `UPDATE collection_tasks
            SET status = 'success', document_count = ?, keyword_count = ?,
                finished_at = datetime('now'),
                note = CASE WHEN note = '' THEN ? ELSE note END
          WHERE id = ?`,
        stats.documents,
        stats.keywords,
        `命中信源 ${stats.documents} 条，关键词 ${stats.keywords} 个，关联 ${stats.relations} 条`,
        id,
      )
      invalidateCache()
      invalidateRagIndex()
      audit(req, 'collection.run', `执行采集任务 #${id}（${stats.documents} 条）`)
      const done = row(`${SELECT_TASK} WHERE t.id = ?`, id)
      return ok(res, shapeTask(done), { message: '采集完成' })
    } catch (error) {
      run("UPDATE collection_tasks SET status = 'failed', finished_at = datetime('now') WHERE id = ?", id)
      throw error
    }
  }),
)

export default router
