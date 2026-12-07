import { Router } from 'express'
import { row, run } from '../db/index.js'
import { hashPassword, verifyPassword } from '../lib/password.js'
import { signToken } from '../lib/token.js'
import { HttpError, asyncRoute, created, ok, requireString } from '../lib/http.js'
import { audit, requireAuth } from '../middleware/auth.js'
import { config } from '../config.js'

const router = Router()

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_PATTERN = /^[\w\u4e00-\u9fff.-]{3,24}$/

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    displayName: user.display_name || user.username,
    role: user.role,
    createdAt: user.created_at,
    lastLoginAt: user.last_login_at,
  }
}

function issue(user) {
  const token = signToken({ uid: user.id, role: user.role, username: user.username })
  return { token, tokenType: 'Bearer', expiresIn: config.tokenTtlSeconds, user: publicUser(user) }
}

// 注册：POST /api/auth/register
router.post(
  '/register',
  asyncRoute((req, res) => {
    const username = requireString(req.body?.username, '用户名', { min: 3, max: 24 })
    const email = requireString(req.body?.email, '邮箱', { min: 5, max: 80 })
    const password = requireString(req.body?.password, '密码', { min: 6, max: 64 })
    const displayName = (req.body?.displayName || username).toString().trim().slice(0, 40)

    if (!USERNAME_PATTERN.test(username)) {
      throw new HttpError(400, '用户名只能包含中英文、数字、下划线、点和短横线，长度 3-24')
    }
    if (!EMAIL_PATTERN.test(email)) throw new HttpError(400, '邮箱格式不正确')

    if (row('SELECT id FROM users WHERE username = ?', username)) {
      throw new HttpError(409, '该用户名已被注册', 40901)
    }
    if (row('SELECT id FROM users WHERE email = ?', email)) {
      throw new HttpError(409, '该邮箱已被注册', 40902)
    }

    const result = run(
      'INSERT INTO users (username, email, display_name, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      username,
      email,
      displayName,
      hashPassword(password),
      'viewer',
    )
    const user = row('SELECT * FROM users WHERE id = ?', Number(result.lastInsertRowid))
    audit(req, 'auth.register', `注册账号 ${username}`)
    return created(res, issue(user), '注册成功')
  }),
)

// 登录：POST /api/auth/login
router.post(
  '/login',
  asyncRoute((req, res) => {
    const account = requireString(req.body?.account ?? req.body?.username ?? req.body?.email, '账号', {
      min: 1,
      max: 80,
    })
    const password = requireString(req.body?.password, '密码', { min: 1, max: 64 })

    const user = row('SELECT * FROM users WHERE username = ? OR email = ?', account, account)
    if (!user || !verifyPassword(password, user.password_hash)) {
      throw new HttpError(401, '账号或密码错误', 40103)
    }
    run("UPDATE users SET last_login_at = datetime('now') WHERE id = ?", user.id)
    req.user = user
    audit(req, 'auth.login', `登录成功 ${user.username}`)
    const fresh = row('SELECT * FROM users WHERE id = ?', user.id)
    return ok(res, issue(fresh), { message: '登录成功' })
  }),
)

// 当前登录用户：GET /api/auth/me
router.get(
  '/me',
  requireAuth,
  asyncRoute((req, res) => {
    const favorites = row('SELECT COUNT(*) AS total FROM favorites WHERE user_id = ?', req.user.id).total
    return ok(res, { ...publicUser(req.user), favorites })
  }),
)

// 退出登录：POST /api/auth/logout
router.post(
  '/logout',
  asyncRoute((req, res) => {
    audit(req, 'auth.logout', req.user ? `退出登录 ${req.user.username}` : '匿名退出')
    return ok(res, { loggedOut: true }, { message: '已退出登录' })
  }),
)

export default router
