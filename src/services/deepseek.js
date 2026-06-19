const API_BASE = 'https://api.deepseek.com/chat/completions'
const DEFAULT_MODEL = 'deepseek-chat'
const TIMEOUT_MS = 60000

function getApiKey() {
  return (typeof localStorage !== 'undefined' && localStorage.getItem('deepseek_api_key')) || ''
}

function getModel() {
  return (typeof localStorage !== 'undefined' && localStorage.getItem('deepseek_model')) || DEFAULT_MODEL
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

/**
 * 流式调用 DeepSeek API
 * @param {Array} messages - [{ role, content }]
 * @param {Function} onToken - (deltaContent, fullContent)
 * @param {Function} onComplete - (fullContent)
 * @param {Function} onError - (Error)
 * @param {AbortSignal} [signal]
 */
export async function streamChat(messages, onToken, onComplete, onError, signal) {
  const apiKey = getApiKey()
  if (!apiKey) {
    onError(new Error('API Key 未配置，请点击右上角设置按钮配置'))
    return
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS)

  if (signal) {
    signal.addEventListener('abort', () => controller.abort())
  }

  try {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: getModel(),
        messages,
        stream: true,
        temperature: 0.7,
        max_tokens: 2048,
      }),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      if (response.status === 401) throw new Error('API Key 无效，请在设置中重新配置')
      if (response.status === 429) throw new Error('请求过于频繁，请稍后重试')
      if (response.status >= 500) throw new Error('AI 服务暂时不可用，请稍后重试')
      throw new Error(`请求失败 (${response.status})`)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let fullContent = ''
    let hasContent = false

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split('\n').filter((l) => l.startsWith('data: '))

      for (const line of lines) {
        const data = line.slice(6).trim()
        if (data === '[DONE]') continue
        try {
          const parsed = JSON.parse(data)
          const delta = parsed.choices?.[0]?.delta?.content
          if (delta) {
            hasContent = true
            fullContent += delta
            onToken(delta, fullContent)
          }
        } catch {
          // 跳过解析失败的行
        }
      }
    }

    if (!hasContent) {
      throw new Error('AI 未返回有效回答，请尝试换个问法')
    }

    onComplete(fullContent)
  } catch (error) {
    clearTimeout(timeoutId)
    if (error.name === 'AbortError') return
    onError(error)
  }
}
