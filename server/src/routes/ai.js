import { Router } from 'express'
import { row, rows, run } from '../db/index.js'
import { config } from '../config.js'
import { HttpError, asyncRoute, ok, requireString, toInt } from '../lib/http.js'
import { audit, rateLimit, requireAuth } from '../middleware/auth.js'
import { buildSystemPrompt, retrieveRelevantDocs, toCitationList } from '../services/rag.js'
import { streamCompletion } from '../services/deepseek.js'

const router = Router()

const MAX_HISTORY = 8

// AI 能力状态：GET /api/ai/status
router.get(
  '/status',
  asyncRoute((_req, res) =>
    ok(res, {
      serverKeyConfigured: Boolean(config.deepseek.apiKey),
      keySource: config.deepseek.apiKey ? 'server' : 'client',
      defaultModel: config.deepseek.defaultModel,
      models: [
        { value: 'deepseek-chat', label: '通用对话' },
        { value: 'deepseek-reasoner', label: '深度推理' },
      ],
      maxSources: config.rag.maxSources,
      retrieval: 'server',
    }),
  ),
)

function sseSend(res, payload) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`)
}

function ensureSession(req, requestedId, firstMessage) {
  if (!req.user) return null
  if (requestedId) {
    const existing = row(
      'SELECT id FROM chat_sessions WHERE id = ? AND user_id = ?',
      requestedId,
      req.user.id,
    )
    if (existing) return existing.id
  }
  const title = String(firstMessage || '新的合规问答').slice(0, 40)
  const result = run('INSERT INTO chat_sessions (user_id, title) VALUES (?, ?)', req.user.id, title)
  return Number(result.lastInsertRowid)
}

// 流式问答：POST /api/ai/chat  （SSE，服务端完成 RAG 检索 + 落库）
router.post(
  '/chat',
  rateLimit('chat', config.rateLimit.chat),
  asyncRoute(async (req, res) => {
    const message = requireString(req.body?.message, '问题', { min: 1, max: 2000 })
    const history = Array.isArray(req.body?.history) ? req.body.history : []
    const requestedModel = String(req.body?.model || config.deepseek.defaultModel)
    const model = ['deepseek-chat', 'deepseek-reasoner'].includes(requestedModel)
      ? requestedModel
      : config.deepseek.defaultModel
    const clientKey = String(req.body?.apiKey || '').trim()
    const apiKey = clientKey.length >= 16 ? clientKey : ''

    // ---- 1. 服务端检索：从 SQLite 里挑出最相关的文献 ----
    const sources = retrieveRelevantDocs(message, { maxResults: config.rag.maxSources })
    const citations = toCitationList(sources)

    const sessionId = ensureSession(req, toInt(req.body?.sessionId, 0, { min: 0 }), message)

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
    res.setHeader('Cache-Control', 'no-cache, no-transform')
    res.setHeader('Connection', 'keep-alive')
    res.setHeader('X-Accel-Buffering', 'no')
    if (typeof res.flushHeaders === 'function') res.flushHeaders()

    sseSend(res, { type: 'sources', sources: citations, sessionId })

    const controller = new AbortController()
    req.on('close', () => {
      if (!res.writableEnded) controller.abort()
    })

    const messages = [
      { role: 'system', content: buildSystemPrompt(sources) },
      ...history
        .filter((item) => item && ['user', 'assistant'].includes(item.role) && item.content)
        .slice(-MAX_HISTORY)
        .map((item) => ({ role: item.role, content: String(item.content).slice(0, 4000) })),
      { role: 'user', content: message },
    ]

    let full = ''
    let failed = null
    try {
      full = await streamCompletion(
        { messages, model, apiKey, thinking: req.body?.thinking === true },
        {
          signal: controller.signal,
          onDelta: (delta) => {
            sseSend(res, { type: 'delta', content: delta })
          },
        },
      )
    } catch (error) {
      failed = error
      const message2 =
        error.code === 40002
          ? '未配置 DeepSeek API Key：可在「问答设置」里填入自己的 Key'
          : error.message || '问答服务暂时不可用'
      sseSend(res, { type: 'error', message: message2, code: error.code || 50200 })
    }

    let assistantMessageId = null
    if (sessionId && full) {
      try {
        run(
          'INSERT INTO chat_messages (session_id, role, content, sources) VALUES (?, ?, ?, ?)',
          sessionId,
          'user',
          message,
          JSON.stringify(citations),
        )
        const inserted = run(
          'INSERT INTO chat_messages (session_id, role, content, sources) VALUES (?, ?, ?, ?)',
          sessionId,
          'assistant',
          full,
          JSON.stringify(citations),
        )
        assistantMessageId = Number(inserted.lastInsertRowid)
        run(
          `UPDATE chat_sessions SET message_count = message_count + 2, updated_at = datetime('now')
            WHERE id = ?`,
          sessionId,
        )
      } catch (error) {
        console.warn('[chat] 会话落库失败：', error.message)
      }
      audit(req, 'ai.chat', `提问：${message.slice(0, 60)}（引用 ${citations.length} 篇）`)
    }

    if (full && !failed) {
      sseSend(res, { type: 'done', content: full, sessionId, messageId: assistantMessageId })
    }
    res.write('data: [DONE]\n\n')
    res.end()
  }),
)

// 我的问答会话：GET /api/ai/sessions
router.get(
  '/sessions',
  requireAuth,
  asyncRoute((req, res) =>
    ok(
      res,
      rows(
        `SELECT id, title, message_count, created_at, updated_at
           FROM chat_sessions WHERE user_id = ? ORDER BY updated_at DESC LIMIT 30`,
        req.user.id,
      ),
    ),
  ),
)

// 会话消息：GET /api/ai/sessions/:id
router.get(
  '/sessions/:id',
  requireAuth,
  asyncRoute((req, res) => {
    const id = toInt(req.params.id, 0, { min: 1 })
    const session = row('SELECT * FROM chat_sessions WHERE id = ? AND user_id = ?', id, req.user.id)
    if (!session) throw new HttpError(404, '未找到该会话', 40405)
    const messages = rows(
      'SELECT id, role, content, sources, created_at FROM chat_messages WHERE session_id = ? ORDER BY id',
      id,
    ).map((item) => ({
      ...item,
      sources: item.sources ? safeParse(item.sources) : [],
    }))
    return ok(res, { session, messages })
  }),
)

function safeParse(text) {
  try {
    return JSON.parse(text)
  } catch {
    return []
  }
}

export default router
