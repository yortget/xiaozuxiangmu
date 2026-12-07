// 前端问答客户端（src/services/deepseek.js）针对后端 SSE 的单元测试
// 运行：npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hasApiKey, streamChat } from '../src/services/deepseek.js'

function withBrowser(t, { key = 'test-only-key', model = 'deepseek-chat', token = '' } = {}) {
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const originalFetch = globalThis.fetch
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (name) => {
        if (name === 'deepseek_api_key') return key
        if (name === 'deepseek_model') return model
        if (name === 'zjky_token') return token
        return null
      },
      setItem: () => {},
      removeItem: () => {},
    },
  })
  t.after(() => {
    if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage)
    else delete globalThis.localStorage
    globalThis.fetch = originalFetch
  })
}

function sseResponse(chunks) {
  const encoder = new TextEncoder()
  return new Response(
    new ReadableStream({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(encoder.encode(chunk))
        controller.close()
      },
    }),
    { headers: { 'Content-Type': 'text/event-stream' } },
  )
}

test('拼装跨分片的 SSE 帧，并把检索来源与增量内容交给回调', async (t) => {
  withBrowser(t, { model: 'deepseek-reasoner' })
  const body = [
    'data: {"type":"sources","sources":[{"id":1,"title":"海南自贸港政策"}],"sessionId":7}\n\n',
    'data: {"type":"delta","content":"根据"}\n\ndata: {"type":"delta","content":"文献"}\n\n',
    'data: {"type":"done","content":"根据文献","sessionId":7}\n\ndata: [DONE]\n\n',
  ]
  const posted = []
  globalThis.fetch = async (url, options) => {
    posted.push({ url, body: JSON.parse(options.body) })
    // 每 7 个字符切一刀，模拟网络分片
    const whole = body.join('')
    const chunks = []
    for (let i = 0; i < whole.length; i += 7) chunks.push(whole.slice(i, i + 7))
    return sseResponse(chunks)
  }

  const sources = []
  const tokens = []
  const completions = []
  const errors = []
  await streamChat({
    message: '海南自贸港有哪些税收优惠？',
    history: [{ role: 'user', content: '之前的问题' }],
    onSources: (list) => sources.push(list),
    onDelta: (delta, all) => tokens.push([delta, all]),
    onComplete: (value) => completions.push(value),
    onError: (error) => errors.push(error.message),
  })

  assert.equal(errors.length, 0)
  assert.equal(posted.length, 1)
  assert.match(posted[0].url, /\/api\/ai\/chat$/)
  assert.equal(posted[0].body.message, '海南自贸港有哪些税收优惠？')
  assert.equal(posted[0].body.model, 'deepseek-reasoner')
  assert.equal(posted[0].body.apiKey, 'test-only-key')
  assert.deepEqual(posted[0].body.history, [{ role: 'user', content: '之前的问题' }])

  assert.equal(sources.length, 1)
  assert.equal(sources[0][0].title, '海南自贸港政策')
  assert.deepEqual(tokens, [
    ['根据', '根据'],
    ['文献', '根据文献'],
  ])
  assert.deepEqual(completions, ['根据文献'])
})

test('后端返回 error 事件时把中文提示交给 onError', async (t) => {
  withBrowser(t)
  globalThis.fetch = async () =>
    sseResponse([
      'data: {"type":"sources","sources":[],"sessionId":null}\n\n',
      'data: {"type":"error","message":"未配置 DeepSeek API Key","code":40002}\n\n',
      'data: [DONE]\n\n',
    ])
  const errors = []
  const completions = []
  await streamChat({
    message: '测试',
    onError: (error) => errors.push(error.message),
    onComplete: (value) => completions.push(value),
  })
  assert.deepEqual(completions, [])
  assert.equal(errors.length, 1)
  assert.match(errors[0], /API Key/)
})

test('HTTP 错误按响应信封里的 message 报告', async (t) => {
  withBrowser(t)
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ code: 42901, message: '请求过于频繁，请稍后再试', data: null }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    })
  const errors = []
  await streamChat({ message: '测试', onError: (error) => errors.push(error.message) })
  assert.equal(errors.length, 1)
  assert.match(errors[0], /过于频繁/)
})

test('主动取消时不触发完成或错误回调', async (t) => {
  withBrowser(t)
  const client = new AbortController()
  globalThis.fetch = async (_url, { signal }) =>
    new Response(
      new ReadableStream({
        start(controller) {
          signal.addEventListener('abort', () => controller.error(new DOMException('aborted', 'AbortError')), { once: true })
          controller.enqueue(new TextEncoder().encode('data: {"type":"delta","content":"先到"}\n\n'))
        },
      }),
      { headers: { 'Content-Type': 'text/event-stream' } },
    )
  const tokens = []
  await streamChat({
    message: '测试',
    signal: client.signal,
    onDelta: (delta) => {
      tokens.push(delta)
      client.abort()
    },
    onComplete: () => assert.fail('不应完成'),
    onError: () => assert.fail('不应报错'),
  })
  assert.deepEqual(tokens, ['先到'])
})

test('hasApiKey 反映本地是否填过 Key', (t) => {
  withBrowser(t, { key: 'sk-something' })
  assert.equal(hasApiKey(), true)
  withBrowser(t, { key: '' })
  assert.equal(hasApiKey(), false)
})
