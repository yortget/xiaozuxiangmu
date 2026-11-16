import { useMemo, useRef } from 'react'
import { rawDocs } from '../lib/docs.js'
import { useRevealClass } from '../hooks/useReveal.js'
import SubpageBgVideo from '../components/gonggongzujian/SubpageBgVideo.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import AnalysisHero from '../components/analysis/AnalysisHero.jsx'
import AnalysisCategoryPie from '../components/analysis/AnalysisCategoryPie.jsx'
import AnalysisStageBar from '../components/analysis/AnalysisStageBar.jsx'
import AnalysisRiskRadar from '../components/analysis/AnalysisRiskRadar.jsx'
import AnalysisGauge from '../components/analysis/AnalysisGauge.jsx'
import '../styles/analysis-page.css'

const BG_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260403_050628_c4e32401-fab4-4a27-b7a8-6e9291cd5959.mp4'

const countBy = (list, key) => {
  const map = new Map()
  list.forEach((item) => {
    if (!item[key]) return
    map.set(item[key], (map.get(item[key]) || 0) + 1)
  })
  return map
}

export default function Analysis() {
  const rootRef = useRef(null)

  const stats = useMemo(() => {
    const totalDocs = rawDocs.length
    const highMedium = rawDocs.filter((doc) => ['高', '中'].includes(doc.riskLevel)).length
    const lowRisk = rawDocs.filter((doc) => doc.riskLevel === '低').length

    const categoryMap = countBy(rawDocs, 'category')
    const stageMap = countBy(rawDocs, 'businessStage')

    const regionMap = new Map()
    rawDocs.forEach((doc) => {
      if (!doc.region) return
      if (!regionMap.has(doc.region)) {
        regionMap.set(doc.region, { region: doc.region, high: 0, medium: 0, low: 0 })
      }
      const region = regionMap.get(doc.region)
      if (doc.riskLevel === '高') region.high += 1
      else if (doc.riskLevel === '中') region.medium += 1
      else if (doc.riskLevel === '低') region.low += 1
    })

    return {
      totalDocs,
      highMediumRatio: totalDocs ? Math.round((highMedium / totalDocs) * 100) : 0,
      totalCategories: new Set(rawDocs.map((doc) => doc.category)).size,
      lowRiskPercent: totalDocs ? Math.round((lowRisk / totalDocs) * 100) : 0,
      categoryPieData: [...categoryMap.entries()].map(([name, value]) => ({ name, value })),
      stageBarData: [...stageMap.entries()].map(([name, value]) => ({ name, value })),
      riskRadarData: [...regionMap.values()],
    }
  }, [])

  useRevealClass(rootRef, '.analysis-page .analysis-motion', {
    threshold: 0.08,
    rootMargin: '100px 0px 100px 0px',
  })

  return (
    <main className="analysis-page" ref={rootRef}>
      <SubpageBgVideo src={BG_VIDEO} />
      <div className="analysis-shell">
        <AnalysisHero
          className="analysis-motion reveal-hero"
          totalDocs={stats.totalDocs}
          highMediumRatio={stats.highMediumRatio}
          totalCategories={stats.totalCategories}
        />
        <div className="charts-dashboard-grid">
          <AnalysisCategoryPie className="analysis-motion reveal-pie" data={stats.categoryPieData} />
          <AnalysisStageBar className="analysis-motion reveal-bar" data={stats.stageBarData} />
          <AnalysisRiskRadar className="analysis-motion reveal-radar" data={stats.riskRadarData} />
          <AnalysisGauge className="analysis-motion reveal-gauge" value={stats.lowRiskPercent} />
        </div>
      </div>
      <LibraryFooter />
    </main>
  )
}
