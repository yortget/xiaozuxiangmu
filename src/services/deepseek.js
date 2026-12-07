/**
 * AI 问答的前端出口。
 * 检索（RAG）与模型调用都在后端 /api/ai/chat 完成，浏览器只负责展示流式片段。
 * 用户自己填写的 DeepSeek Key 仍保存在本地浏览器，由后端代为转发，不会写进数据库。
 */
import { API_BASE, getToken } from '../lib/api.js'

const CLIENT_KEY_STORAGE = 'deepseek_api_key'
const MODEL_STORAGE = 'deepseek_model'
const TIMEOUT_MS = 90_000

export function getClientApiKey() {
  try {
    return (localStorage.getItem(CLIENT_KEY_STORAGE) || '').trim()
  } catch {
    return ''
  }
}

export function hasClientApiKey() {
  return getClientApiKey().length > 0
}

/** 旧的对外语义：本地是否配置过 Key（服务端是否配好由 /ai/status 决定） */
export function hasApiKey() {
  return hasClientApiKey()
}

export function getPreferredModel() {
  try {
    const stored = localStorage.getItem(MODEL_STORAGE)
    return stored === 'deepseek-reasoner' ? 'deepseek-reasoner' : 'deepseek-chat'
  } catch {
    return 'deepseek-chat'
  }
}

function parseEnvelope(text) {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/**
 * 建立 SSE 连接并向调用方回放事件。
 * @param {object} options
 * @param {string} options.message 本轮提问
 * @param {{role: string, content: string}[]} options.history 之前的对话（不含本轮提问）
 * @param {(sources: object[]) => void} [options.onSources] 后端检索到的引用
 * @param {(delta: string, accumulated: string) => void} [options.onDelta]
 * @param {(content: string) => void} [options.onComplete]
 * @param {(error: Error) => void} [options.onError]
 * @param {AbortSignal} [options.signal]
 */
export async function streamChat({
  message,
  history = [],
  sessionId = null,
  onSources,
  onDelta,
  onComplete,
  onError,
  signal,
}) {
  const controller = new AbortController()
  const relay = () => controller.abort()
  signal?.addEventListener('abort', relay, { once: true })
  let timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  const resetDeadline = () => {
    clearTimeout(timer)
    timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  }

  const headers = { 'Content-Type': 'application/json', Accept: 'text/event-stream' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const apiKey = getClientApiKey()
  let accumulated = ''
  let streamError = null
  let completed = false
  let reader

  try {
    const response = await fetch(API_BASE + '/ai/chat', {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        message,
        history,
        sessionId,
        model: getPreferredModel(),
        ...(apiKey ? { apiKey } : {}),
      }),
    })

    if (!response.ok) {
      const envelope = parseEnvelope(await response.text())
      throw new Error(envelope?.message || `问答请求失败（${response.status}）`)
    }
    if (!response.body) throw new Error('问答服务没有返回内容')

    reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    const handleBlock = (block) => {
      const line = block
        .split('\n')
        .map((item) => item.trim())
        .find((item) => item.startsWith('data:'))
      if (!line) return false
      const payload = line.slice(5).trim()
      if (!payload) return false
      if (payload === '[DONE]') return true
      const event = parseEnvelope(payload)
      if (!event) return false
      if (event.type === 'sources') onSources?.(Array.isArray(event.sources) ? event.sources : [])
      else if (event.type === 'delta' && event.content) {
        accumulated += event.content
        onDelta?.(event.content, accumulated)
      } else if (event.type === 'done') {
        completed = true
        if (typeof event.content === 'string' && event.content) accumulated = event.content
      } else if (event.type === 'error') {
        streamError = new Error(event.message || '问答服务暂时不可用')
      }
      return false
    }

    let done = false
    while (!done) {
      const chunk = await reader.read()
      if (chunk.done) {
        buffer += decoder.decode()
        if (buffer.trim()) handleBlock(buffer.trim())
        break
      }
      resetDeadline()
      buffer += decoder.decode(chunk.value, { stream: true })
      let index = buffer.indexOf('\n\n')
      while (index !== -1) {
        const block = buffer.slice(0, index)
        buffer = buffer.slice(index + 2)
        if (handleBlock(block)) {
          done = true
          break
        }
        index = buffer.indexOf('\n\n')
      }
    }

    if (signal?.aborted) return
    if (streamError) {
      onError?.(streamError)
      return
    }
    if (!accumulated) {
      onError?.(new Error('AI 未返回有效回答，请尝试换个问法'))
      return
    }
    if (!completed && !accumulated) return
    onComplete?.(accumulated)
  } catch (error) {
    if (signal?.aborted) return
    const isTimeout = error?.name === 'AbortError'
    onError?.(
      new Error(
        isTimeout
          ? '问答等待超时，请稍后重试'
          : error?.message || '无法连接问答接口，请检查后端服务',
      ),
    )
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener?.('abort', relay)
    if (reader) {
      try {
        reader.releaseLock()
      } catch {
        /* 已释放 */
      }
    }
  }
}
