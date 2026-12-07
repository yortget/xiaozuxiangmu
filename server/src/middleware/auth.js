import { row, run } from '../db/index.js'
import { verifyToken } from '../lib/token.js'
import { fail } from '../lib/http.js'

export function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded) return forwarded.split(',')[0].trim()
  return req.socket?.remoteAddress || ''
}

function readToken(req) {
  const header = req.headers.authorization || ''
  if (header.startsWith('Bearer ')) return header.slice(7).trim()
  const query = req.query?.token
  return typeof query === 'string' ? query : ''
}

/** 解析令牌并挂载 req.user（不存在也不报错） */
export function attachUser(req, _res, next) {
  req.user = null
  req.token = readToken(req)
  if (req.token) {
    const payload = verifyToken(req.token)
    if (payload?.uid) {
      const user = row(
        'SELECT id, username, email, display_name, role, created_at, last_login_at FROM users WHERE id = ?',
        payload.uid,
      )
      if (user) req.user = user
    }
  }
  next()
}

export function requireAuth(req, res, next) {
  if (!req.user) return fail(res, 401, '请先登录后再访问该接口', 40101)
  next()
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return fail(res, 401, '请先登录后再访问该接口', 40101)
    if (!roles.includes(req.user.role)) return fail(res, 403, '当前账号权限不足', 40301)
    next()
  }
}

/** 写审计日志（失败不影响主流程） */
export function audit(req, action, detail = '') {
  try {
    run(
      'INSERT INTO audit_logs (user_id, action, detail, ip) VALUES (?, ?, ?, ?)',
      req.user?.id ?? null,
      action,
      String(detail).slice(0, 500),
      clientIp(req),
    )
  } catch (error) {
    console.warn('[audit] 写入失败：', error.message)
  }
}

/** 极简内存限流：按 IP + 分组计数，每分钟清零 */
const buckets = new Map()

export function rateLimit(group, limitPerMinute) {
  return (req, res, next) => {
    const key = `${group}:${clientIp(req)}`
    const now = Date.now()
    const current = buckets.get(key)
    if (!current || now - current.start > 60_000) {
      buckets.set(key, { start: now, count: 1 })
      return next()
    }
    current.count += 1
    if (current.count > limitPerMinute) {
      return fail(res, 429, '请求过于频繁，请稍后再试', 42901)
    }
    return next()
  }
}

export function resetRateLimits() {
  buckets.clear()
}
