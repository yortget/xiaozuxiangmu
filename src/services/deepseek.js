const API_BASE = 'https://api.deepseek.com/chat/completions'
const DEFAULT_MODEL = 'deepseek-flash'
const TIMEOUT_MS = 60000

function getApiKey() {
  return (typeof localStorage !== 'undefined' && localStorage.getItem('deepseek_api_key')) || ''
}

function getThinkingMode() {
  const preference = typeof localStorage !== 'undefined' && localStorage.getItem('deepseek_model')
  return preference === 'deepseek-reasoner' ? 'enabled' : 'disabled'
}

export function hasApiKey() {
  return getApiKey().trim().length > 0
}

/**
 * 构造系统提示词，嵌入检索到的文献
 */
export function buildSystemPrompt(retrievedDocs) {
  if (!retrievedDocs || retrievedDocs.length === 0) {
    return `你是紫金矿业跨境合规文本平台的AI助手。当前用户的问题没有匹配到平台内的相关文献，请如实告知用户，并建议用户换个问法或查阅文本库。请使用中文回答，保持专业、简洁。`
  }

  const sections = retrievedDocs.map(({ doc }, i) => {
    const suggestion = doc.analysisResult?.suggestion || ''
    return `【文献${i + 1}】${doc.title}
类型：${doc.sourceType} | 区域：${doc.region} | 风险：${doc.riskLevel}
摘要：${doc.summary}
分析：${doc.analysis}${suggestion ? '\n建议：' + suggestion : ''}
来源：${doc.sourceName}`
  })

  return `你是紫金矿业跨境合规文本平台的AI助手。你的职责是基于平台内的合规文献，回答用户关于跨境矿业合规、海南自贸港政策、国际规则、ESG 等问题。

## 规则
1. 优先基于以下文献内容回答，引用时用【文献标题】标注
2. 文献不足以完整回答时，请如实说明并给出建议方向
3. 保持专业、准确、简洁的矿业合规叙事风格
4. 可在回答末尾提出 1-2 个延伸问题引导用户
5. 使用中文，正式但友好的语气

## 检索到的文献

${sections.join('\n\n')}

请基于以上文献回答用户问题。`
}

function eventLines(buffer, onLine) {
  let from = 0
  let end = buffer.indexOf('\n')
  while (end !== -1) {
    onLine(buffer.slice(from, end).replace(/\r$/, ''))
    from = end + 1
    end = buffer.indexOf('\n', from)
  }
  return buffer.slice(from)
}

export async function streamChat(messages, onToken, onComplete, onError, signal) {
  if (signal?.aborted) return
  const apiKey = getApiKey()
  if (!apiKey) {
    onError(new Error('API Key 未配置，请在设置中配置'))
    return
  }

  const controller = new AbortController()
  let timer
  let reader
  let timedOut = false
  const relayAbort = () => controller.abort()
  signal?.addEventListener('abort', relayAbort, { once: true })

  function resetDeadline() {
    clearTimeout(timer)
    timer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, TIMEOUT_MS)
  }

  let buffer = ''
  let dataLines = []
  let fullContent = ''
  let finished = false
  const decoder = new TextDecoder()

  function acceptLine(line) {
    if (finished) return
    if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).replace(/^ /, ''))
    } else if (line === '' && dataLines.length) {
      const payload = dataLines.join('\n')
      dataLines = []
      if (payload.trim() === '[DONE]') {
        finished = true
        return
      }
      let event
      try {
        event = JSON.parse(payload)
      } catch {
        // Ignore a malformed event and retain the rest of the stream.
        return
      }
      if (event?.error) throw new Error('问答服务返回错误，请重试')
      const delta = event?.choices?.[0]?.delta?.content
      if (typeof delta === 'string' && delta && !controller.signal.aborted) {
        fullContent += delta
        onToken(delta, fullContent)
      }
    }
  }

  try {
    resetDeadline()
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        thinking: { type: getThinkingMode() },
        messages,
        stream: true,
        temperature: 0.7,
        max_tokens: 2048,
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      if (response.status === 401) throw new Error('API Key 无效，请在设置中重新配置')
      if (response.status === 429) throw new Error('请求过于频繁，请稍后重试')
      if (response.status >= 500) throw new Error('AI 服务暂时不可用，请稍后重试')
      throw new Error('请求失败 (' + response.status + ')')
    }
    if (!response.body) throw new Error('AI 未返回有效回答，请重试')
    reader = response.body.getReader()
    resetDeadline()

    while (!finished && !controller.signal.aborted) {
      const { value, done } = await reader.read()
      if (controller.signal.aborted) break
      if (done) {
        buffer = eventLines(buffer + decoder.decode(), acceptLine)
        if (buffer) acceptLine(buffer.replace(/\r$/, ''))
        acceptLine('')
        break
      }
      resetDeadline()
      buffer = eventLines(buffer + decoder.decode(value, { stream: true }), acceptLine)
    }

    if (timedOut) throw new Error('问答等待超时，请重试')
    if (signal?.aborted) return
    if (!fullContent) throw new Error('AI 未返回有效回答，请尝试换个问法')
    onComplete(fullContent)
  } catch (error) {
    if (!signal?.aborted) onError(timedOut ? new Error('问答等待超时，请重试') : error)
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', relayAbort)
    if (reader) {
      if (finished || controller.signal.aborted) void reader.cancel().catch(() => {})
      reader.releaseLock()
    }
  }
}
