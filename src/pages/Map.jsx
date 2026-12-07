import { useState } from 'react'
import { useCorpus } from '../state/CorpusContext.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import MapGlobe from '../components/map/MapGlobe.jsx'
import MapPanel from '../components/map/MapPanel.jsx'
import PillNav from '../components/reactbits/PillNav.jsx'
import { useFxEnabled } from '../components/Fx.jsx'
import '../styles/document-list.css'
import '../styles/defense-map.css'

export default function MapPage() {
  const { regionData, totalDocs } = useCorpus()
  const [selectedState, setSelected] = useState(null)
  const fx = useFxEnabled()
  const selected = selectedState ?? regionData[0] ?? null
  const regions = regionData.map(region => ({ key: region.name, label: region.name }))

  return (
    <>
      <div className="page-container page-flow defense-map">
        <header className="page-heading">
          <p className="page-overline" data-entrance="small">公开文献地理分布</p>
          <h1 data-entrance="title">跨境合规地图</h1>
          <p data-entrance="rise">共 {totalDocs} 篇文献，覆盖 {regionData.length} 个地区。选择地图标记或地区按钮查看详情。</p>
        </header>
        <div data-entrance="drop">
          <PillNav
            items={regions} activeKey={selected?.name || null} enabled={fx} ariaLabel="选择地区" className="region-nav"
            onItemClick={(_item, index) => setSelected(regionData[index])} collapse="never" layout="joined" size="md"
            theme="light" surface="solid" hoverEffect="fill" indicator="pill" stretch={0} bounce={0} intro={false}
            barColor="#faf6ef" textColor="#605343" highlightColor="#eee1c9" highlightTextColor="#624713"
          />
        </div>
        <section className="defense-map-grid" aria-label="地区分布与详情">
          <MapGlobe markers={regionData} selected={selected} onSelect={setSelected} />
          <MapPanel selected={selected} onClose={() => setSelected(null)} />
        </section>
      </div>
      <LibraryFooter />
    </>
  )
}
