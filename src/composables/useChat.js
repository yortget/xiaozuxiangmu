import { ref, computed, shallowRef } from 'vue'
import { retrieveRelevantDocs } from '../services/rag.js'
import { streamChat, buildSystemPrompt, hasApiKey } from '../services/deepseek.js'

let nextId = 1

export function useChat() {
  const messages = shallowRef([])
  const isLoading = ref(false)
  const lastError = ref(null)

  const apiKeyConfigured = computed(() => hasApiKey())

  function addMessage(role, extra = {}) {
    const msg = {
      id: nextId++,
      role,
      content: '',
      timestamp: Date.now(),
      sources: [],
      isStreaming: false,
      error: null,
      ...extra,
    }
    messages.value = [...messages.value, msg]
    return msg
  }

  function updateLastMessage(updates) {
    const msgs = [...messages.value]
    if (msgs.length === 0) return
    msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], ...updates }
    messages.value = msgs
  }

  async function sendMessage(userContent) {
    const text = userContent.trim()
    if (!text || isLoading.value) return

    lastError.value = null

    // 添加用户消息
    addMessage('user', { content: text })

    isLoading.value = true

    try {
      // RAG 检索
      const retrieved = retrieveRelevantDocs(text, { maxResults: 5 })

      // 构建发送给 API 的消息列表
      const systemMsg = {
        role: 'system',
        content: buildSystemPrompt(retrieved),
      }

      const recentMessages = messages.value
        .filter((m) => m.role !== 'system')
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }))

      const apiMessages = [systemMsg, ...recentMessages]

      // 添加空白 AI 消息
      addMessage('assistant', { isStreaming: true, sources: retrieved })

      const ac = new AbortController()

      await streamChat(
        apiMessages,
        // onToken
        (_delta, accumulated) => {
          updateLastMessage({ content: accumulated })
        },
        // onComplete
        (finalContent) => {
          updateLastMessage({ content: finalContent, isStreaming: false })
          isLoading.value = false
        },
        // onError
        (error) => {
          const current = messages.value[messages.value.length - 1]
          updateLastMessage({
            content: current.content || '',
            isStreaming: false,
            error: error.message,
          })
          lastError.value = error.message
          isLoading.value = false
        },
        ac.signal,
      )
    } catch (error) {
      lastError.value = error.message || '发生未知错误'
      updateLastMessage({
        isStreaming: false,
        error: error.message || '发生未知错误',
      })
      isLoading.value = false
    }
  }

  function clearChat() {
    messages.value = []
    isLoading.value = false
    lastError.value = null
  }

  function retryLast() {
    const msgs = messages.value
    if (msgs.length < 2) return
    const last = msgs[msgs.length - 1]
    if (last.role !== 'assistant' || !last.error) return
    // 移除失败的 AI 消息
    messages.value = msgs.slice(0, -1)
    // 找最后一条用户消息并重发
    const lastUser = [...messages.value].reverse().find((m) => m.role === 'user')
    if (lastUser) sendMessage(lastUser.content)
  }

  return {
    messages,
    isLoading,
    lastError,
    apiKeyConfigured,
    sendMessage,
    clearChat,
    retryLast,
  }
}
