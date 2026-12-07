import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'
import { API_BASE, favoritesApi, metaApi } from '../lib/api.js'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import IconGlyph from '../components/library/IconGlyph.jsx'
import '../styles/account.css'

const DEMO_ACCOUNTS = [
  { account: 'admin', password: 'Zijin@2026', role: '管理员' },
  { account: 'yanjiu', password: 'Yanjiu@2026', role: '研究员' },
  { account: 'visitor', password: 'Visitor@2026', role: '访客' },
]

const ROLE_LABELS = { admin: '管理员', researcher: '合规研究员', viewer: '普通用户' }

function LoginForm({ onDone }) {
  const { login } = useAuth()
  const [form, setForm] = useState({ account: '', password: '' })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await login({ account: form.account.trim(), password: form.password })
      onDone?.()
    } catch (cause) {
      setError(cause?.message || '登录失败，请稍后重试')
    } finally {
      setBusy(false)
    }
  }

  function fill(item) {
    setForm({ account: item.account, password: item.password })
    setError(null)
  }

  return (
    <form className="account-form" onSubmit={submit} noValidate>
      <label>
        <span>用户名或邮箱</span>
        <input className="control-input" name="account" autoComplete="username" value={form.account}
          onChange={event => setForm({ ...form, account: event.target.value })} placeholder="例如 admin" required />
      </label>
      <label>
        <span>密码</span>
        <input className="control-input" name="password" type="password" autoComplete="current-password" value={form.password}
          onChange={event => setForm({ ...form, password: event.target.value })} placeholder="至少 6 位" required />
      </label>
      {error && <p className="account-error" role="alert">{error}</p>}
      <button className="button button-primary account-submit" type="submit" disabled={busy}>
        {busy ? '正在登录…' : '登录'}
      </button>
      <div className="account-demo">
        <p>演示账号（点击自动填入）</p>
        <ul>
          {DEMO_ACCOUNTS.map(item => (
            <li key={item.account}>
              <button type="button" className="button" onClick={() => fill(item)}>
                {item.account}<small>{item.role}</small>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </form>
  )
}

function RegisterForm({ onDone }) {
  const { register } = useAuth()
  const [form, setForm] = useState({ username: '', email: '', password: '', displayName: '' })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        displayName: form.displayName.trim() || form.username.trim(),
      })
      onDone?.()
    } catch (cause) {
      setError(cause?.message || '注册失败，请稍后重试')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="account-form" onSubmit={submit} noValidate>
      <label>
        <span>用户名</span>
        <input className="control-input" name="username" autoComplete="username" value={form.username}
          onChange={event => setForm({ ...form, username: event.target.value })} placeholder="3-24 位中英文或数字" required />
      </label>
      <label>
        <span>邮箱</span>
        <input className="control-input" name="email" type="email" autoComplete="email" value={form.email}
          onChange={event => setForm({ ...form, email: event.target.value })} placeholder="name@example.com" required />
      </label>
      <label>
        <span>显示名称（可选）</span>
        <input className="control-input" name="displayName" value={form.displayName}
          onChange={event => setForm({ ...form, displayName: event.target.value })} placeholder="展示在账户页顶部的名称" />
      </label>
      <label>
        <span>密码</span>
        <input className="control-input" name="password" type="password" autoComplete="new-password" value={form.password}
          onChange={event => setForm({ ...form, password: event.target.value })} placeholder="至少 6 位" required />
      </label>
      {error && <p className="account-error" role="alert">{error}</p>}
      <button className="button button-primary account-submit" type="submit" disabled={busy}>
        {busy ? '正在注册…' : '注册并登录'}
      </button>
      <p className="account-hint">密码使用 scrypt 加盐散列后存入 SQLite，不保存明文。</p>
    </form>
  )
}

function Favorites() {
  const [items, setItems] = useState([])
  const [state, setState] = useState('loading')
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    favoritesApi
      .list()
      .then(payload => {
        if (!active) return
        setItems(Array.isArray(payload?.data) ? payload.data : [])
        setState('ready')
      })
      .catch(cause => {
        if (!active) return
        setError(cause?.message || '收藏列表加载失败')
        setState('error')
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <section className="account-favorites surface" aria-labelledby="favorites-title">
      <header>
        <h2 id="favorites-title">我的收藏</h2>
        <span>{items.length} 篇</span>
      </header>
      {state === 'loading' && <p className="account-muted">正在从 /api/favorites 读取…</p>}
      {state === 'error' && <p className="account-error">{error}</p>}
      {state === 'ready' && items.length === 0 && (
        <p className="account-muted">
          还没有收藏。去<Link to="/library">文本库</Link>点击卡片上的 ☆ 即可收藏。
        </p>
      )}
      {items.length > 0 && (
        <ul className="favorite-list">
          {items.map(item => (
            <li key={item.id}>
              <Link to={'/library?search=' + encodeURIComponent(item.title)}>
                <span className={`risk-pill risk-${item.riskLevel}`}>{item.riskLevel}风险</span>
                <strong>{item.title}</strong>
                <small>{item.sourceType} · {item.region} · {item.publishDate}</small>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Profile({ user, onLogout }) {
  return (
    <>
      <section className="account-profile surface" aria-labelledby="profile-title">
        <div className="profile-mark" aria-hidden="true">{(user.displayName || user.username).slice(0, 1)}</div>
        <div className="profile-copy">
          <h2 id="profile-title">{user.displayName || user.username}</h2>
          <dl>
            <div><dt>用户名</dt><dd>{user.username}</dd></div>
            <div><dt>邮箱</dt><dd>{user.email}</dd></div>
            <div><dt>角色</dt><dd>{ROLE_LABELS[user.role] || user.role}</dd></div>
            <div><dt>注册时间</dt><dd>{user.createdAt || '—'}</dd></div>
            <div><dt>上次登录</dt><dd>{user.lastLoginAt || '—'}</dd></div>
          </dl>
          <div className="profile-actions">
            <button className="button" type="button" onClick={onLogout}>退出登录</button>
            <Link className="button" to="/library">去收藏文献</Link>
          </div>
        </div>
      </section>
      <Favorites />
    </>
  )
}

function ApiBadge() {
  const [state, setState] = useState({ status: 'loading' })
  useEffect(() => {
    let active = true
    metaApi
      .health()
      .then(payload => {
        if (!active) return
        setState({ status: 'ok', data: payload?.data })
      })
      .catch(() => active && setState({ status: 'down' }))
    return () => {
      active = false
    }
  }, [])
  return (
    <div className="account-api surface">
      <div>
        <span className={`api-dot ${state.status}`} aria-hidden="true" />
        <strong>后端接口</strong>
      </div>
      <code>{API_BASE}</code>
      <small>
        {state.status === 'loading' && '正在检测…'}
        {state.status === 'ok' && `已连通 · Node ${state.data?.node} · SQLite ${state.data?.database?.documents} 篇文献`}
        {state.status === 'down' && '未连通，页面已降级为内置语料'}
      </small>
    </div>
  )
}

export default function Account() {
  const { user, logout, booting } = useAuth()
  const [tab, setTab] = useState('login')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const next = searchParams.get('next') || '/library'

  function done() {
    navigate(next.startsWith('/') ? next : '/library')
  }

  return (
    <>
      <div className="page-container page-flow defense-account">
        <header className="page-heading">
          <p className="page-overline" data-entrance="small">账户、收藏与接口</p>
          <h1 data-entrance="title">我的合规账户</h1>
          <p data-entrance="rise">
            账号由 Node.js 后端签发 JWT，收藏与问答会话写入 SQLite；未登录时仍可浏览全部公开文献。
          </p>
        </header>

        <ApiBadge />

        {booting && <p className="account-muted">正在恢复登录状态…</p>}

        {!booting && user && <Profile user={user} onLogout={async () => { await logout(); setTab('login') }} />}

        {!booting && !user && (
          <section className="account-auth surface" aria-labelledby="auth-title">
            <div className="account-tabs" role="tablist" aria-label="登录或注册">
              <button type="button" role="tab" aria-selected={tab === 'login'} className="button" onClick={() => setTab('login')}>登录</button>
              <button type="button" role="tab" aria-selected={tab === 'register'} className="button" onClick={() => setTab('register')}>注册</button>
            </div>
            <h2 id="auth-title" className="sr-only">{tab === 'login' ? '登录' : '注册'}</h2>
            {tab === 'login' ? <LoginForm onDone={done} /> : <RegisterForm onDone={done} />}
          </section>
        )}

        <section className="account-endpoints surface" aria-labelledby="endpoints-title">
          <h2 id="endpoints-title">账户相关接口</h2>
          <dl>
            <div><dt><code>POST</code> /api/auth/register</dt><dd>注册账号</dd></div>
            <div><dt><code>POST</code> /api/auth/login</dt><dd>登录并返回 JWT</dd></div>
            <div><dt><code>GET</code> /api/auth/me</dt><dd>读取当前用户</dd></div>
            <div><dt><code>GET</code> /api/favorites</dt><dd>我的收藏列表</dd></div>
            <div><dt><code>POST</code> /api/favorites/:id/toggle</dt><dd>收藏或取消收藏</dd></div>
          </dl>
          <p className="account-hint">
            <IconGlyph name="external" />
            完整的接口清单可在<Link to="/about">项目与数据</Link>页查看。
          </p>
        </section>
      </div>
      <LibraryFooter />
    </>
  )
}
