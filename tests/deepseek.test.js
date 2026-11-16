
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hasApiKey, streamChat } from '../src/services/deepseek.js'

function setBrowserState(t, preference, key = 'test-only-key') {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: name => name === 'deepseek_api_key' ? key : preference },
  })
  const originalFetch = globalThis.fetch
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
    globalThis.fetch = originalFetch
  })
}

test('joins SSE frames across transport chunks and preserves the saved thinking mode', async t => {
  setBrowserState(t, 'deepseek-reasoner')
  const enc = new TextEncoder()
  const bytes = enc.encode(': keep-alive\r\n\r\ndata: {"choices":[{"delta":{"content":"矿业。"}}]}\r\n\r\ndata: {"choices":[{"delta":{"content":"合规。"}}]}\n\ndata: [DONE]\n\n')
  const tokens = []
  const completions = []
  const errors = []
  globalThis.fetch = async (_url, { body }) => {
    const posted = JSON.parse(body)
    assert.equal(posted.model, 'deepseek-flash')
    assert.deepEqual(posted.thinking, { type: 'enabled' })
    assert.equal(posted.stream, true)
    return new Response(new ReadableStream({
      start(controller) {
        for (let index = 0; index < bytes.length; index += 2) controller.enqueue(bytes.slice(index, index + 2))
        controller.close()
      },
    }))
  }
  await streamChat([], (token, all) => tokens.push([token, all]), value => completions.push(value), error => errors.push(error))
  assert.deepEqual(errors, [])
  assert.deepEqual(tokens, [['矿业。', '矿业。'], ['合规。', '矿业。合规。']])
  assert.deepEqual(completions, ['矿业。合规。'])
})

test('reports HTTP errors and uses general mode for existing chat settings', async t => {
  setBrowserState(t, 'deepseek-chat')
  globalThis.fetch = async (_url, { body }) => {
    assert.equal(JSON.parse(body).thinking.type, 'disabled')
    return new Response(null, { status: 429 })
  }
  const errors = []
  await streamChat([], () => assert.fail(), () => assert.fail(), error => errors.push(error.message))
  assert.equal(errors.length, 1)
  assert.match(errors[0], /过于频繁/)
  assert.equal(hasApiKey(), true)
})

test('abort ends streaming without calling completion or error', async t => {
  setBrowserState(t, 'deepseek-chat')
  const client = new AbortController()
  const sent = []
  globalThis.fetch = async (_url, { signal }) => new Response(new ReadableStream({
    start(controller) {
      signal.addEventListener('abort', () => controller.error(new DOMException('aborted', 'AbortError')), { once: true })
      controller.enqueue(new TextEncoder().encode('data: {"choices":[{"delta":{"content":"先到"}}]}\n\n'))
    },
  }))
  await streamChat([], token => { sent.push(token); client.abort() }, () => assert.fail(), () => assert.fail(), client.signal)
  assert.deepEqual(sent, ['先到'])
})
