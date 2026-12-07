import { createHmac, timingSafeEqual } from 'node:crypto'
import { config } from '../config.js'

const base64url = (value) => Buffer.from(value).toString('base64url')

function signature(data) {
  return createHmac('sha256', config.jwtSecret).update(data).digest('base64url')
}

/** 签发 HS256 JWT（不引入第三方依赖，用 crypto 直接实现） */
export function signToken(payload, ttlSeconds = config.tokenTtlSeconds) {
  const now = Math.floor(Date.now() / 1000)
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = base64url(JSON.stringify({ ...payload, iat: now, exp: now + ttlSeconds }))
  const data = `${header}.${body}`
  return `${data}.${signature(data)}`
}

/** 校验签名与有效期，失败返回 null */
export function verifyToken(token) {
  const parts = String(token || '').split('.')
  if (parts.length !== 3) return null
  const [header, body, mac] = parts
  const expected = Buffer.from(signature(`${header}.${body}`))
  const actual = Buffer.from(mac)
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null
  let payload
  try {
    payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
  } catch {
    return null
  }
  if (!payload || typeof payload.exp !== 'number') return null
  if (payload.exp * 1000 < Date.now()) return null
  return payload
}
