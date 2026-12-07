import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

const KEY_LENGTH = 64
const SCHEME = 'scrypt'

/**
 * 用 Node 内置 crypto 的 scrypt 派生口令散列。
 * 存储格式：scrypt$<salt-hex>$<hash-hex>，不落库明文密码。
 */
export function hashPassword(plain) {
  const salt = randomBytes(16)
  const derived = scryptSync(String(plain), salt, KEY_LENGTH)
  return `${SCHEME}$${salt.toString('hex')}$${derived.toString('hex')}`
}

export function verifyPassword(plain, stored) {
  const parts = String(stored || '').split('$')
  if (parts.length !== 3 || parts[0] !== SCHEME) return false
  const salt = Buffer.from(parts[1], 'hex')
  const expected = Buffer.from(parts[2], 'hex')
  if (!salt.length || !expected.length) return false
  const derived = scryptSync(String(plain), salt, KEY_LENGTH)
  if (derived.length !== expected.length) return false
  return timingSafeEqual(derived, expected)
}
