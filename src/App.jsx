import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import SidebarNav from './components/gonggongzujian/SidebarNav.jsx'
import RouteFallback from './components/RouteFallback.jsx'
import RouteEntrance from './components/RouteEntrance.jsx'
import { FxProvider, useFxSettings } from './components/Fx.jsx'
import { AuthProvider } from './state/AuthContext.jsx'
import { CorpusProvider } from './state/CorpusContext.jsx'
import Home from './pages/Home.jsx'
import './styles/platform.css'
import './styles/backend-ui.css'
import './styles/motion-v3.css'
import './styles/route-entrance.css'

const Library = lazy(() => import('./pages/Library.jsx'))
const Keywords = lazy(() => import('./pages/Keywords.jsx'))
const Analysis = lazy(() => import('./pages/Analysis.jsx'))
const MapPage = lazy(() => import('./pages/Map.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Ask = lazy(() => import('./pages/Ask.jsx'))
const Account = lazy(() => import('./pages/Account.jsx'))

const navigationPositions = new Map()
const introducedPaths = new Set()

function useScrollRestoration() {
  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => {
      window.history.scrollRestoration = previous
      navigationPositions.clear()
    }
  }, [])
}

function RouteView({ page: Page }) {
  const { key, pathname, hash } = useLocation()
  const navigationType = useNavigationType()
  const lastPath = useRef(null)

  useLayoutEffect(() => {
    const previousPosition = navigationPositions.get(key)
    let anchor
    if (hash) {
      try {
        anchor = document.getElementById(decodeURIComponent(hash.slice(1)))
      } catch {
        anchor = null
      }
    }
    if (navigationType === 'POP' && previousPosition !== undefined) {
      window.scrollTo(0, previousPosition)
    } else if (anchor) {
      anchor.scrollIntoView({ block: 'start' })
    } else {
      window.scrollTo(0, 0)
    }
    if (lastPath.current !== null && lastPath.current !== pathname) {
      const active = document.activeElement
      if (!active || active === document.body || active.closest('.site-nav')) {
        document.getElementById('main-content')?.focus({ preventScroll: true })
      }
    }
    lastPath.current = pathname
    const remember = () => navigationPositions.set(key, window.scrollY)
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [key, pathname, hash, navigationType])

  return <RouteScene key={pathname} pathname={pathname}><Page /></RouteScene>
}

function RouteScene({ pathname, children }) {
  const { mode } = useFxSettings()
  const [entryMode, setEntryMode] = useState(() => introducedPaths.has(pathname) ? null : mode)
  const playMode = entryMode === mode ? mode : null

  useLayoutEffect(() => { introducedPaths.add(pathname) }, [pathname])

  useEffect(() => {
    if (entryMode && entryMode !== mode) setEntryMode(null)
  }, [entryMode, mode])

  return (
    <div className="route-scene">
      {playMode === 'full' && pathname !== '/' && (
        <div className="route-sweep" aria-hidden="true"><span /><span /></div>
      )}
      <RouteEntrance mode={playMode}>{children}</RouteEntrance>
    </div>
  )
}

function NotFound() {
  return (
    <section className="page-container not-found">
      <h1>页面未找到</h1>
      <p>请检查地址，或从首页进入需要的功能。</p>
      <Link className="button button-primary" to="/">返回首页</Link>
    </section>
  )
}

export default function App() {
  useScrollRestoration()
  return (
    <AuthProvider>
      <CorpusProvider>
        <FxProvider>
          <a className="skip-link" href="#main-content">跳到主要内容</a>
          <div className="site-shell">
            <SidebarNav />
            <main className="site-main" id="main-content" tabIndex={-1}>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<RouteView page={Home} />} />
                  <Route path="/library" element={<RouteView page={Library} />} />
                  <Route path="/keywords" element={<RouteView page={Keywords} />} />
                  <Route path="/analysis" element={<RouteView page={Analysis} />} />
                  <Route path="/map" element={<RouteView page={MapPage} />} />
                  <Route path="/ask" element={<RouteView page={Ask} />} />
                  <Route path="/about" element={<RouteView page={About} />} />
                  <Route path="/account" element={<RouteView page={Account} />} />
                  <Route path="*" element={<RouteView page={NotFound} />} />
                </Routes>
              </Suspense>
            </main>
          </div>
        </FxProvider>
      </CorpusProvider>
    </AuthProvider>
  )
}
