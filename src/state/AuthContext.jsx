import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, clearToken, favoritesApi, getToken, setToken } from '../lib/api.js'

const AuthContext = createContext(null)

/**
 * 登录状态：JWT 存在 localStorage，刷新页面后用 /api/auth/me 恢复会话。
 * 收藏 id 集合一并托管，列表页可即时反映收藏状态。
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setTokenState] = useState(() => getToken())
  const [favoriteIds, setFavoriteIds] = useState([])
  const [booting, setBooting] = useState(() => Boolean(getToken()))

  const loadFavorites = useCallback(async () => {
    try {
      const payload = await favoritesApi.ids()
      setFavoriteIds(Array.isArray(payload?.data) ? payload.data : [])
    } catch {
      setFavoriteIds([])
    }
  }, [])

  useEffect(() => {
    if (!getToken()) {
      setBooting(false)
      return undefined
    }
    let active = true
    authApi
      .me()
      .then((payload) => {
        if (!active) return
        setUser(payload?.data || null)
        void loadFavorites()
      })
      .catch(() => {
        if (!active) return
        clearToken()
        setTokenState('')
        setUser(null)
      })
      .finally(() => {
        if (active) setBooting(false)
      })
    return () => {
      active = false
    }
  }, [loadFavorites])

  const applySession = useCallback(
    async (session) => {
      setToken(session.token)
      setTokenState(session.token)
      setUser(session.user)
      await loadFavorites()
      return session.user
    },
    [loadFavorites],
  )

  const login = useCallback(
    async ({ account, password }) => {
      const payload = await authApi.login({ account, password })
      return applySession(payload.data)
    },
    [applySession],
  )

  const register = useCallback(
    async ({ username, email, password, displayName }) => {
      const payload = await authApi.register({ username, email, password, displayName })
      return applySession(payload.data)
    },
    [applySession],
  )

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      /* 退出失败不影响本地清理 */
    }
    clearToken()
    setTokenState('')
    setUser(null)
    setFavoriteIds([])
  }, [])

  const toggleFavorite = useCallback(async (documentId) => {
    const payload = await favoritesApi.toggle(documentId)
    const favorited = Boolean(payload?.data?.favorited)
    setFavoriteIds((current) =>
      favorited
        ? [...new Set([...current, documentId])]
        : current.filter((id) => id !== documentId),
    )
    return favorited
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      booting,
      isAuthenticated: Boolean(user),
      favoriteIds,
      isFavorite: (documentId) => favoriteIds.includes(documentId),
      login,
      register,
      logout,
      toggleFavorite,
      reloadFavorites: loadFavorites,
    }),
    [user, token, booting, favoriteIds, login, register, logout, toggleFavorite, loadFavorites],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth 必须在 AuthProvider 内使用')
  return context
}
