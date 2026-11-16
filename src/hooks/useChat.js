
import { useCallback, useEffect, useRef, useState } from 'react'
import { retrieveRelevantDocs } from '../services/rag.js'
import { buildSystemPrompt, hasApiKey, streamChat } from '../services/deepseek.js'

export function useChat() {
  const messagesRef = useRef([])
  const requestRef = useRef(null)
  const idRef = useRef(0)
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [lastError, setLastError] = useState(null)
  const [apiKeyConfigured, setApiKeyConfigured] = useState(hasApiKey)

  useEffect(() => () => {
    const request = requestRef.current
    requestRef.current = null
    request?.abort()
  }, [])

  const apply = useCallback((next) => {
    messagesRef.current = next
    setMessages(next)
  }, [])

  const sendMessage = useCallback(async (userContent) => {
    const text = String(userContent || '').trim()
    if (!text || requestRef.current) return

    const request = new AbortController()
    requestRef.current = request
    setIsLoading(true)
    setLastError(null)
    const user = { id: ++idRef.current, role: 'user', content: text, timestamp: Date.now() }
    const assistant = { id: ++idRef.current, role: 'assistant', content: '', sources: [], isStreaming: true, timestamp: Date.now() }
    const conversation = [...messagesRef.current, user]
    apply([...conversation, assistant])

    function update(reply) {
      if (requestRef.current !== request) return
      apply(messagesRef.current.map(message => message.id === assistant.id ? { ...message, ...reply } : message))
    }

    function fail(error) {
      if (requestRef.current !== request) return
      const message = error.message || '问答服务暂时不可用'
      setLastError(message)
      update({ isStreaming: false, error: message })
    }

    try {
      const sources = retrieveRelevantDocs(text, { maxResults: 5 })
      update({ sources })
      const history = conversation
        .filter(message => !message.error)
        .slice(-10)
        .map(({ role, content }) => ({ role, content }))
      const apiMessages = [{ role: 'system', content: buildSystemPrompt(sources) }, ...history]
      await streamChat(apiMessages,
        (_delta, accumulated) => update({ content: accumulated }),
        final => update({ content: final, isStreaming: false }),
        fail,
        request.signal,
      )
    } catch (error) {
      fail(error)
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null
        setIsLoading(false)
      }
    }
  }, [apply])

  const clearChat = useCallback(() => {
    const request = requestRef.current
    requestRef.current = null
    request?.abort()
    apply([])
    setIsLoading(false)
    setLastError(null)
  }, [apply])

  const retryLast = useCallback(() => {
    const last = messagesRef.current.at(-1)
    const previous = messagesRef.current.at(-2)
    if (requestRef.current || last?.role !== 'assistant' || !last.error || previous?.role !== 'user') return
    apply(messagesRef.current.slice(0, -2))
    sendMessage(previous.content)
  }, [apply, sendMessage])

  const refreshApiKey = useCallback(() => setApiKeyConfigured(hasApiKey()), [])
  return { messages, isLoading, lastError, apiKeyConfigured, sendMessage, clearChat, retryLast, refreshApiKey }
}
