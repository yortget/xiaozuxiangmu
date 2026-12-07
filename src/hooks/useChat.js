import { useCallback, useEffect, useRef, useState } from 'react'
import { aiApi } from '../lib/api.js'
import { hasClientApiKey, streamChat } from '../services/deepseek.js'

/**
 * 问答会话状态。
 * 检索与模型调用在 Node.js 后端完成，这里只处理消息队列、流式回放与错误重试。
 */
export function useChat() {
  const messagesRef = useRef([])
  const requestRef = useRef(null)
  const sessionRef = useRef(null)
  const idRef = useRef(0)
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [lastError, setLastError] = useState(null)
  const [capabilities, setCapabilities] = useState({
    loading: true,
    serverKeyConfigured: false,
    keySource: 'client',
    retrieval: 'server',
  })
  const [apiKeyConfigured, setApiKeyConfigured] = useState(hasClientApiKey)

  useEffect(() => {
    let active = true
    aiApi
      .status()
      .then((payload) => {
        if (!active) return
        setCapabilities({ loading: false, ...(payload?.data || {}) })
        setApiKeyConfigured(Boolean(payload?.data?.serverKeyConfigured) || hasClientApiKey())
      })
      .catch(() => {
        if (!active) return
        setCapabilities({ loading: false, serverKeyConfigured: false, keySource: 'client', retrieval: 'client' })
        setApiKeyConfigured(hasClientApiKey())
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(
    () => () => {
      const request = requestRef.current
      requestRef.current = null
      request?.abort()
    },
    [],
  )

  const apply = useCallback((next) => {
    messagesRef.current = next
    setMessages(next)
  }, [])

  const sendMessage = useCallback(
    async (userContent) => {
      const text = String(userContent || '').trim()
      if (!text || requestRef.current) return

      const request = new AbortController()
      requestRef.current = request
      setIsLoading(true)
      setLastError(null)

      const previous = messagesRef.current
        .filter((message) => !message.error && message.content)
        .slice(-10)
        .map(({ role, content }) => ({ role, content }))

      const user = { id: ++idRef.current, role: 'user', content: text, timestamp: Date.now() }
      const assistant = {
        id: ++idRef.current,
        role: 'assistant',
        content: '',
        sources: [],
        isStreaming: true,
        timestamp: Date.now(),
      }
      apply([...messagesRef.current, user, assistant])

      const update = (reply) => {
        if (requestRef.current !== request) return
        apply(
          messagesRef.current.map((message) =>
            message.id === assistant.id ? { ...message, ...reply } : message,
          ),
        )
      }

      const fail = (error) => {
        if (requestRef.current !== request) return
        const message = error?.message || '问答服务暂时不可用'
        setLastError(message)
        update({ isStreaming: false, error: message })
      }

      await streamChat({
        message: text,
        history: previous,
        sessionId: sessionRef.current,
        signal: request.signal,
        onSources: (citations) => {
          update({ sources: citations.map((doc) => ({ doc, score: doc.score })) })
        },
        onDelta: (_delta, accumulated) => update({ content: accumulated }),
        onComplete: (final) => update({ content: final, isStreaming: false }),
        onError: fail,
      })

      if (requestRef.current === request) {
        requestRef.current = null
        setIsLoading(false)
      }
    },
    [apply],
  )

  const clearChat = useCallback(() => {
    const request = requestRef.current
    requestRef.current = null
    request?.abort()
    sessionRef.current = null
    apply([])
    setIsLoading(false)
    setLastError(null)
  }, [apply])

  const retryLast = useCallback(() => {
    const last = messagesRef.current.at(-1)
    const previous = messagesRef.current.at(-2)
    if (requestRef.current || last?.role !== 'assistant' || !last.error || previous?.role !== 'user')
      return
    apply(messagesRef.current.slice(0, -2))
    sendMessage(previous.content)
  }, [apply, sendMessage])

  const refreshApiKey = useCallback(() => {
    setApiKeyConfigured(Boolean(capabilities.serverKeyConfigured) || hasClientApiKey())
  }, [capabilities.serverKeyConfigured])

  return {
    messages,
    isLoading,
    lastError,
    apiKeyConfigured,
    capabilities,
    sendMessage,
    clearChat,
    retryLast,
    refreshApiKey,
  }
}
