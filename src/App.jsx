import { Suspense, lazy, useLayoutEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import SidebarNav from './components/gonggongzujian/SidebarNav.jsx'
import ClickSpark from './components/reactbits/ClickSpark.jsx'
import Home from './pages/Home.jsx'
import './styles/app-shell.css'

// 除首页外按路由拆分，避免 ECharts / 世界地图 JSON 进入首屏包体
const Library = lazy(() => import('./pages/Library.jsx'))
const Keywords = lazy(() => import('./pages/Keywords.jsx'))
const Analysis = lazy(() => import('./pages/Analysis.jsx'))
const MapPage = lazy(() => import('./pages/Map.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Ask = lazy(() => import('./pages/Ask.jsx'))

/** 等价于 vue-router 的 scrollBehavior：hash 平滑定位，其余回到顶部 */
function ScrollManager() {
  const { pathname, hash } = useLocation()

  useLayoutEffect(() => {
    if (hash) {
      const target = document.querySelector(hash)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  return null
}

function RouteFallback() {
  return (
    <div className="route-fallback">
      <span className="route-fallback-dot" />
      页面加载中…
    </div>
  )
}

export default function App() {
  return (
    <ClickSpark
      sparkColor={['#8b6914', '#c8960f', '#2d6b5e']}
      sparkSize={13}
      sparkRadius={26}
      sparkCount={9}
      sparkWidth={1.8}
      duration={620}
      glow={0.45}
      style={{ height: 'auto', minHeight: '100vh' }}
    >
      <ScrollManager />
      <div className="app-shell">
        <SidebarNav />
        <main className="app-main">
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/library" element={<Library />} />
              <Route path="/keywords" element={<Keywords />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/ask" element={<Ask />} />
              <Route path="/about" element={<About />} />
              <Route path="/analysis" element={<Analysis />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </ClickSpark>
  )
}
