import { config } from '../config.js'

/**
 * 调用 DeepSeek 的 SSE 接口，把增量内容通过回调交给上层。
 * 后端持有 Key 时不向浏览器暴露密钥；浏览器自带 Key 时后端只做代理。
 */
export async function streamCompletion(
  { messages, model, apiKey, thinking = false },
  { onDelta, signal } = {},
) {
  const key = apiKey || config.deepseek.apiKey
  if (!key) {
    const error = new Error('未配置 DeepSeek API Key')
    error.status = 400
    error.code = 40002
    throw error
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), config.deepseek.timeoutMs)
  const relay = () => controller.abort()
  signal?.addEventListener('abort', relay, { once: true })

  let full = ''
  try {
    const response = await fetch(config.deepseek.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: model || config.deepseek.defaultModel,
        messages,
        stream: true,
        temperature: 0.7,
        max_tokens: 2048,
        ...(thinking ? { thinking: { type: 'enabled' } } : {}),
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      const status = response.status
      const error = new Error(
        status === 401
          ? 'DeepSeek API Key 无效'
          : status === 429
            ? '请求过于频繁，请稍后再试'
            : status >= 500
              ? 'AI 服务暂时不可用，请稍后再试'
              : `问答请求失败（${status}）`,
      )
      error.status = status === 401 ? 401 : 502
      error.code = status === 401 ? 40102 : 50202
      if (typeof response.body?.cancel === 'function') await response.body.cancel().catch(() => {})
      throw error
    }

    if (!response.body) {
      const error = new Error('AI 未返回有效内容')
      error.status = 502
      throw error
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let finished = false

    const handleLine = (line) => {
      if (finished || !line.startsWith('data:')) return
      const payload = line.slice(5).trim()
      if (!payload) return
      if (payload === '[DONE]') {
        finished = true
        return
      }
      try {
        const event = JSON.parse(payload)
        if (event?.error) throw new Error('问答服务返回错误，请重试')
        const delta = event?.choices?.[0]?.delta?.content
        if (typeof delta === 'string' && delta) {
          full += delta
          onDelta?.(delta, full)
        }
      } catch (error) {
        if (error.message?.includes('问答服务返回错误')) throw error
        // 单条事件解析失败不影响整体流式回答
      }
    }

    while (!finished) {
      const { value, done } = await reader.read()
      if (done) {
        buffer += decoder.decode()
        if (buffer) handleLine(buffer.replace(/\r$/, ''))
        break
      }
      buffer += decoder.decode(value, { stream: true })
      let newlineIndex = buffer.indexOf('\n')
      while (newlineIndex !== -1) {
        handleLine(buffer.slice(0, newlineIndex).replace(/\r$/, ''))
        buffer = buffer.slice(newlineIndex + 1)
        newlineIndex = buffer.indexOf('\n')
      }
    }
    return full
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener?.('abort', relay)
  }
}
