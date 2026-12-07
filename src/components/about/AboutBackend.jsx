import { useEffect, useState } from 'react'
import { API_BASE, metaApi } from '../../lib/api.js'
import LoopStrip from '../LoopStrip.jsx'
import '../../styles/backend-panel.css'

const METHOD_CLASS = {
  GET: 'is-get',
  POST: 'is-post',
  DELETE: 'is-delete',
}

function formatUptime(seconds) {
  if (!Number.isFinite(seconds)) return '—'
  if (seconds < 60) return `${seconds} 秒`
  if (seconds < 3600) return `${Math.floor(seconds / 60)} 分钟`
  return `${Math.floor(seconds / 3600)} 小时`
}

/**
 * 「后端与数据库」面板：直接读取 GET /api/meta，
 * 把运行中的接口基址、技术栈、SQLite 表清单和行数展示出来。
 */
export default function AboutBackend() {
  const [state, setState] = useState({ status: 'loading' })

  useEffect(() => {
    let active = true
    metaApi
      .meta()
      .then(payload => {
        if (!active) return
        setState({ status: 'ready', data: payload?.data || {} })
      })
      .catch(error => active && setState({ status: 'error', message: error?.message }))
    return () => {
      active = false
    }
  }, [])

  const data = state.data || {}
  const tables = Object.entries(data.database?.tables || {})
  const endpoints = Array.isArray(data.endpoints) ? data.endpoints : []
  const backendStack = data.stack?.backend || []
  const frontendStack = data.stack?.frontend || []

  return (
    <section className="about-backend-section" aria-labelledby="about-backend-title">
      <header className="about-backend-header" data-entrance="title">
        <h2 id="about-backend-title">后端服务与数据库</h2>
        <p>页面数据全部来自 Node.js 接口与 SQLite 数据库，下面是线上实例的实时状态。</p>
      </header>

      <div className="backend-status surface" data-entrance="board">
        <div className="backend-status-main">
          <span className={`api-dot ${state.status === 'ready' ? 'ok' : state.status === 'error' ? 'down' : 'loading'}`} aria-hidden="true" />
          <div>
            <strong>
              {state.status === 'loading' && '正在连接后端接口…'}
              {state.status === 'ready' && '后端接口运行中'}
              {state.status === 'error' && '后端接口未连通'}
            </strong>
            <code className="backend-base">{API_BASE}</code>
          </div>
        </div>
        <dl className="backend-facts">
          <div><dt>服务版本</dt><dd>{data.platform?.version || '—'}</dd></div>
          <div><dt>运行环境</dt><dd>{data.platform?.environment || '—'}</dd></div>
          <div><dt>已运行</dt><dd>{formatUptime(data.uptimeSeconds)}</dd></div>
          <div><dt>数据库</dt><dd>{data.database?.file || 'zijinkuangye.sqlite'}</dd></div>
        </dl>
        {state.status === 'error' && (
          <p className="backend-error" role="alert">
            {state.message || '接口不可用'} —— 当前页面已降级为内置语料快照，功能仍可浏览。
          </p>
        )}
      </div>

      <div className="backend-grid">
        <article className="backend-card surface" data-entrance="unroll">
          <h3>技术栈</h3>
          <LoopStrip label="前端" items={frontendStack.length ? frontendStack : ['React 19']} />
          <LoopStrip label="后端" items={backendStack.length ? backendStack : ['Node.js', 'Express 5', 'SQLite']} />
          <p className="backend-note">
            后端使用 Node.js 内置的 <code>node:sqlite</code> 与 <code>node:crypto</code>，
            以 scrypt 加盐散列存储口令、自实现 HS256 JWT 鉴权，运行时不依赖外部数据库服务。
          </p>
        </article>

        <article className="backend-card surface" data-entrance="unroll">
          <h3>数据表与行数</h3>
          {tables.length === 0 && <p className="backend-note">正在读取…</p>}
          <table className="backend-tables">
            <caption className="sr-only">数据库表与行数</caption>
            <thead>
              <tr><th scope="col">表 / 视图</th><th scope="col">行数</th></tr>
            </thead>
            <tbody>
              {tables.map(([name, total]) => (
                <tr key={name}>
                  <th scope="row"><code>{name}</code></th>
                  <td>{total ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="backend-note">
            共 {data.database?.tableCount ?? tables.length} 个对象，可直接用 DB Browser for SQLite / Navicat 打开
            <code> {data.database?.file || 'zijinkuangye.sqlite'} </code>查看。
          </p>
        </article>
      </div>

      {endpoints.length > 0 && (
        <article className="backend-endpoints surface" data-entrance="unroll">
          <h3>接口清单（{endpoints.length} 个）</h3>
          <ul>
            {endpoints.map(endpoint => (
              <li key={endpoint.method + endpoint.path}>
                <span className={`api-method ${METHOD_CLASS[endpoint.method] || ''}`}>{endpoint.method}</span>
                <code>{endpoint.path}</code>
                <small>{endpoint.desc}</small>
              </li>
            ))}
          </ul>
        </article>
      )}
    </section>
  )
}
