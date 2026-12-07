import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { documentsApi } from '../lib/api.js'
import { deriveCorpus, fallbackCorpus } from '../lib/corpus.js'

const CorpusContext = createContext(null)

/**
 * 语料数据源：启动时从后端 /api/documents 拉取全部文献，
 * 接口不可用时降级为内置 JSON，保证页面不会白屏。
 */
export function CorpusProvider({ children }) {
  const [rawDocs, setRawDocs] = useState(null)
  const [status, setStatus] = useState('loading') // loading | api | local
  const [error, setError] = useState(null)
  const [loadedAt, setLoadedAt] = useState(null)
  const [token, setToken] = useState(0)

  const reload = useCallback(() => setToken((value) => value + 1), [])

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    setStatus((current) => (current === 'api' ? 'api' : 'loading'))

    documentsApi
      .list({ pageSize: 200, page: 1 }, controller.signal)
      .then((payload) => {
        if (!active) return
        const items = Array.isArray(payload?.data) ? payload.data : []
        if (!items.length) throw new Error('接口返回的文献为空')
        setRawDocs(items)
        setStatus('api')
        setError(null)
        setLoadedAt(new Date())
      })
      .catch((cause) => {
        if (!active || cause?.name === 'AbortError') return
        setStatus('local')
        setError(cause?.message || '后端接口不可用')
        setRawDocs(null)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [token])

  const corpus = useMemo(() => (rawDocs ? deriveCorpus(rawDocs) : fallbackCorpus), [rawDocs])

  const value = useMemo(
    () => ({
      ...corpus,
      status,
      error,
      loadedAt,
      reload,
      /** 数据是否来自后端接口（false 表示降级到内置快照） */
      fromApi: status === 'api',
      isLocal: status === 'local',
    }),
    [corpus, status, error, loadedAt, reload],
  )

  return <CorpusContext.Provider value={value}>{children}</CorpusContext.Provider>
}

export function useCorpus() {
  const context = useContext(CorpusContext)
  if (!context) throw new Error('useCorpus 必须在 CorpusProvider 内使用')
  return context
}
