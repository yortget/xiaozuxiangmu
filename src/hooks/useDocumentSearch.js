import { useCallback, useEffect, useRef, useState } from 'react'
import { enrichDocument, filterDocumentsLocally } from '../lib/corpus.js'
import { documentsApi } from '../lib/api.js'

const DEBOUNCE_MS = 220

/**
 * 文本库检索：优先走后端 /api/documents（搜索、分类、风险、排序、分页都在数据库完成），
 * 接口异常时自动降级为本地筛选，交互不中断。
 */
export function useDocumentSearch({
  corpus,
  search,
  category,
  risk,
  sort,
  page,
  pageSize = 3,
}) {
  const [state, setState] = useState(() => ({
    items: [],
    total: 0,
    totalAll: corpus.totalDocs,
    totalPages: 1,
    page: 1,
    fromApi: true,
    loading: true,
    error: null,
    searchedAt: null,
  }))
  const requestRef = useRef(0)

  const fallback = useCallback(
    () => filterDocumentsLocally(corpus, { search, category, risk, sort, page, pageSize }),
    [corpus, search, category, risk, sort, page, pageSize],
  )

  useEffect(() => {
    const requestId = requestRef.current + 1
    requestRef.current = requestId
    const controller = new AbortController()
    setState((current) => ({ ...current, loading: true }))

    const timer = setTimeout(() => {
      documentsApi
        .list({ search, category, risk, sort, page, pageSize }, controller.signal)
        .then((payload) => {
          if (requestRef.current !== requestId) return
          const meta = payload?.meta || {}
          const items = (Array.isArray(payload?.data) ? payload.data : []).map(enrichDocument)
          setState({
            items,
            total: Number(meta.total ?? 0),
            totalAll: Number(meta.totalAll ?? corpus.totalDocs),
            totalPages: Number(meta.totalPages ?? 1),
            page: Number(meta.page ?? 1),
            fromApi: true,
            loading: false,
            error: null,
            searchedAt: new Date(),
          })
        })
        .catch((cause) => {
          if (requestRef.current !== requestId || cause?.name === 'AbortError') return
          const local = fallback()
          setState({
            ...local,
            fromApi: false,
            loading: false,
            error: cause?.message || '后端检索不可用，已切换到本地筛选',
            searchedAt: new Date(),
          })
        })
    }, DEBOUNCE_MS)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [search, category, risk, sort, page, pageSize, corpus.totalDocs, fallback])

  return state
}
