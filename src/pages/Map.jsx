import { useRef, useState } from 'react'
import { regionData, totalDocs } from '../lib/docs.js'
import { useRevealClass } from '../hooks/useReveal.js'
import SubpageBgVideo from '../components/gonggongzujian/SubpageBgVideo.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import MapGlobe from '../components/map/MapGlobe.jsx'
import MapPanel from '../components/map/MapPanel.jsx'
import '../styles/map-page.css'

const BG_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260403_050628_c4e32401-fab4-4a27-b7a8-6e9291cd5959.mp4'

export default function MapPage() {
  const [selectedRegion, setSelectedRegion] = useState(null)
  const rootRef = useRef(null)

  useRevealClass(rootRef, '.map-page .analysis-motion', {
    threshold: 0.08,
    rootMargin: '80px 0px 80px 0px',
  })

  return (
    <main className="map-page" ref={rootRef}>
      <SubpageBgVideo src={BG_VIDEO} />

      <section className="map-shell">
        <header className="map-header analysis-motion reveal-hero">
          <h1>跨境合规地图</h1>
          <p>
            共 {totalDocs} 篇文献覆盖 {regionData.length} 个地区 · 点击标记查看详情
          </p>
        </header>

        <div className="map-layout">
          <MapGlobe
            className="analysis-motion reveal-map"
            markers={regionData}
            onSelectRegion={setSelectedRegion}
          />
          <MapPanel selected={selectedRegion} onClose={() => setSelectedRegion(null)} />
        </div>
      </section>

      <LibraryFooter />
    </main>
  )
}
