/** 统一响应格式：{ code, message, data }，code=0 表示成功 */
export function ok(res, data = null, extra = {}) {
  return res.json({ code: 0, message: 'ok', data, ...extra })
}

export function created(res, data = null, message = 'created') {
  return res.status(201).json({ code: 0, message, data })
}

export function fail(res, status, message, code) {
  return res.status(status).json({ code: code ?? status, message, data: null })
}

/** 包装 async 路由，异常交给统一错误中间件 */
export const asyncRoute = (handler) => (req, res, next) => {
  try {
    const result = handler(req, res, next)
    if (result && typeof result.catch === 'function') result.catch(next)
  } catch (error) {
    next(error)
  }
}

/** 业务异常：抛出后由错误中间件转成标准响应 */
export class HttpError extends Error {
  constructor(status, message, code) {
    super(message)
    this.status = status
    this.code = code ?? status
  }
}

export function toInt(value, fallback, { min = -Infinity, max = Infinity } = {}) {
  const parsed = Number.parseInt(value, 10)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(Math.max(parsed, min), max)
}

export function requireString(value, field, { min = 1, max = 200 } = {}) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (text.length < min) throw new HttpError(400, `${field}不能为空`)
  if (text.length > max) throw new HttpError(400, `${field}长度不能超过 ${max} 个字符`)
  return text
}
