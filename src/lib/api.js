/**
 * 后端接口客户端
 * 生产环境由 nginx 把 /zijinkuangye/api/ 反代到 Node.js 服务，
 * 本地开发可用 VITE_API_BASE 指向 http://127.0.0.1:8090/api。
 */
const env = import.meta.env || {}
const BASE = env.BASE_URL || '/'
const DEFAULT_BASE = BASE.replace(/\/$/, '') + '/api'

export const API_BASE = (env.VITE_API_BASE || DEFAULT_BASE).replace(/\/$/, '')

const TOKEN_KEY = 'zjky_token'
const REQUEST_TIMEOUT = 20_000

export class ApiError extends Error {
  constructor(message, status = 0, code = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* 隐私模式下忽略 */
  }
}

export function clearToken() {
  setToken('')
}

function buildQuery(params) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params || {})) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}

/**
 * 统一请求：自动带 JWT、统一解析 { code, message, data } 信封、区分错误类型。
 */
export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    token = getToken(),
    signal,
    timeoutMs = REQUEST_TIMEOUT,
    keepalive = false,
  } = options

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const relay = () => controller.abort()
  signal?.addEventListener('abort', relay, { once: true })

  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  try {
    const response = await fetch(API_BASE + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
      keepalive,
    })
    const text = await response.text()
    let payload = null
    if (text) {
      try {
        payload = JSON.parse(text)
      } catch {
        throw new ApiError('接口返回了非 JSON 内容', response.status)
      }
    }
    if (!response.ok || (payload && payload.code !== 0)) {
      throw new ApiError(payload?.message || `请求失败（${response.status}）`, response.status, payload?.code)
    }
    return payload
  } catch (error) {
    if (error.name === 'AbortError') throw new ApiError('请求超时或被取消', 0, 0)
    if (error instanceof ApiError) throw error
    throw new ApiError(error.message || '无法连接后端接口', 0, 0)
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', relay)
  }
}

export const authApi = {
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload, token: null }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload, token: null }),
  me: (signal) => apiRequest('/auth/me', { signal }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
}

export const documentsApi = {
  list: (params, signal) => apiRequest('/documents' + buildQuery(params), { signal }),
  stats: () => apiRequest('/documents/stats'),
  categories: () => apiRequest('/documents/categories'),
  detail: (id) => apiRequest('/documents/' + id),
  hotSearches: () => apiRequest('/documents/hot-searches'),
}

export const keywordsApi = {
  list: (limit = 200) => apiRequest('/keywords' + buildQuery({ limit })),
  related: (name) => apiRequest('/keywords/' + encodeURIComponent(name) + '/related'),
}

export const analysisApi = {
  overview: () => apiRequest('/analysis/overview'),
  regions: () => apiRequest('/map/regions'),
}

export const favoritesApi = {
  list: () => apiRequest('/favorites'),
  ids: () => apiRequest('/favorites/ids'),
  toggle: (documentId) => apiRequest(`/favorites/${documentId}/toggle`, { method: 'POST' }),
}

export const collectionApi = {
  tasks: (limit = 20) => apiRequest('/collection/tasks' + buildQuery({ limit })),
  create: (payload) => apiRequest('/collection/tasks', { method: 'POST', body: payload }),
  run: (id) => apiRequest(`/collection/tasks/${id}/run`, { method: 'POST' }),
}

export const metaApi = {
  meta: (signal) => apiRequest('/meta', { signal }),
  health: () => apiRequest('/health'),
}

export const aiApi = {
  status: (signal) => apiRequest('/ai/status', { signal }),
  sessions: () => apiRequest('/ai/sessions'),
  session: (id) => apiRequest('/ai/sessions/' + id),
}

/** 把后端数据里可能缺失的字段补齐，保持与内置语料同构 */
export function normalizeDocument(raw) {
  return {
    ...raw,
    keywords: Array.isArray(raw?.keywords) ? raw.keywords : [],
    analysisResult: raw?.analysisResult || {},
    country: raw?.country || '',
    businessStage: raw?.businessStage || '',
    category: raw?.category || '',
    summary: raw?.summary || '',
    excerpt: raw?.excerpt || '',
    analysis: raw?.analysis || '',
    sourceName: raw?.sourceName || '',
    sourceUrl: raw?.sourceUrl || '',
    publishDate: raw?.publishDate || '',
    collectDate: raw?.collectDate || '',
  }
}
