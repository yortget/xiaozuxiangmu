import { useCallback, useMemo, useRef, useState } from 'react'
import { retrieveRelevantDocs } from '../services/rag.js'
import { buildSystemPrompt, hasApiKey, streamChat } from '../services/deepseek.js'

/**
 * useChat —— useChat.js（Vue 组合式函数）的 React Hook 版本。
 *
 * 内部用 ref 保存消息列表作为唯一数据源，再通过 setState 触发渲染，
 * 这样流式 token 回调里可以同步读到最新消息，不会出现闭包过期问题。
 */
export function useChat() {
  const messagesRef = useRef([])
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [lastError, setLastError] = useState(null)
  const [apiKeyConfigured, setApiKeyConfigured] = useState(() => hasApiKey())
  const nextIdRef = useRef(1)
  const loadingRef = useRef(false)

  const applyMessages = useCallback((next) => {
    messagesRef.current = next
    setMessages(next)
  }, [])

  const addMessage = useCallback(
    (role, extra = {}) => {
      const message = {
        id: nextIdRef.current++,
        role,
        content: '',
        timestamp: Date.now(),
        sources: [],
        isStreaming: false,
        error: null,
        ...extra,
      }
      applyMessages([...messagesRef.current, message])
      return message
    },
    [applyMessages],
  )

  const updateLastMessage = useCallback(
    (updates) => {
      const current = messagesRef.current
      if (current.length === 0) return
      const next = [...current]
      next[next.length - 1] = { ...next[next.length - 1], ...updates }
      applyMessages(next)
    },
    [applyMessages],
  )

  const sendMessage = useCallback(
    async (userContent) => {
      const text = String(userContent || '').trim()
      if (!text || loadingRef.current) return

      setLastError(null)
      addMessage('user', { content: text })
      loadingRef.current = true
      setIsLoading(true)

      try {
        // RAG 检索
        const retrieved = retrieveRelevantDocs(text, { maxResults: 5 })

        // 构建发送给 API 的消息列表
        const systemMessage = { role: 'system', content: buildSystemPrompt(retrieved) }
        const recentMessages = messagesRef.current
          .filter((message) => message.role !== 'system')
          .slice(-10)
          .map((message) => ({ role: message.role, content: message.content }))
        const apiMessages = [systemMessage, ...recentMessages]

        // 添加空白 AI 消息
        addMessage('assistant', { isStreaming: true, sources: retrieved })

        const controller = new AbortController()

        await streamChat(
          apiMessages,
          (_delta, accumulated) => updateLastMessage({ content: accumulated }),
          (finalContent) => {
            updateLastMessage({ content: finalContent, isStreaming: false })
            loadingRef.current = false
            setIsLoading(false)
          },
          (error) => {
            const current = messagesRef.current[messagesRef.current.length - 1]
            updateLastMessage({
              content: current?.content || '',
              isStreaming: false,
              error: error.message,
            })
            setLastError(error.message)
            loadingRef.current = false
            setIsLoading(false)
          },
          controller.signal,
        )
      } catch (error) {
        setLastError(error.message || '发生未知错误')
        updateLastMessage({
          isStreaming: false,
          error: error.message || '发生未知错误',
        })
        loadingRef.current = false
        setIsLoading(false)
      }
    },
    [addMessage, updateLastMessage],
  )

  const clearChat = useCallback(() => {
    applyMessages([])
    loadingRef.current = false
    setIsLoading(false)
    setLastError(null)
  }, [applyMessages])

  const retryLast = useCallback(() => {
    const current = messagesRef.current
    if (current.length < 2) return
    const last = current[current.length - 1]
    if (last.role !== 'assistant' || !last.error) return

    // 移除失败的 AI 消息
    let withoutFailed = current.slice(0, -1)
    // 连同最后一条用户消息一起回退，重发时不会再生成重复气泡
    const lastUserIndex = withoutFailed.map((m) => m.role).lastIndexOf('user')
    if (lastUserIndex === -1) return
    const lastUser = withoutFailed[lastUserIndex]
    withoutFailed = withoutFailed.slice(0, lastUserIndex)
    applyMessages(withoutFailed)

    sendMessage(lastUser.content)
  }, [applyMessages, sendMessage])

  const refreshApiKey = useCallback(() => {
    setApiKeyConfigured(hasApiKey())
  }, [])

  return useMemo(
    () => ({
      messages,
      isLoading,
      lastError,
      apiKeyConfigured,
      sendMessage,
      clearChat,
      retryLast,
      refreshApiKey,
    }),
    [
      messages,
      isLoading,
      lastError,
      apiKeyConfigured,
      sendMessage,
      clearChat,
      retryLast,
      refreshApiKey,
    ],
  )
}
