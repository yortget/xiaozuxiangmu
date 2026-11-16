
import { rawDocs, regionData, totalDocs } from '../lib/docs.js'
import { useFxEnabled, useFxSettings } from '../components/Fx.jsx'
import Reveal from '../components/Reveal.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import AnalysisHero from '../components/analysis/AnalysisHero.jsx'
import AnalysisCategoryPie from '../components/analysis/AnalysisCategoryPie.jsx'
import AnalysisStageBar from '../components/analysis/AnalysisStageBar.jsx'
import AnalysisRiskRadar from '../components/analysis/AnalysisRiskRadar.jsx'
import AnalysisGauge from '../components/analysis/AnalysisGauge.jsx'
import SpotlightCard from '../components/reactbits/SpotlightCard.jsx'
import '../styles/defense-analysis.css'

function countBy(field) {
  const counts = new Map()
  for (const doc of rawDocs) {
    const name = doc[field]
    if (name) counts.set(name, (counts.get(name) || 0) + 1)
  }
  return [...counts].map(([name, value]) => ({ name, value }))
}

const categories = countBy('category')
const stages = countBy('businessStage')
const radar = regionData.map(region => ({...region, region:region.name}))
const highMedium = rawDocs.filter(doc => doc.riskLevel === '高' || doc.riskLevel === '中').length
const low = rawDocs.filter(doc => doc.riskLevel === '低').length
const lowPercentage = totalDocs ? Math.round(low * 100 / totalDocs) : 0
const highMediumPercentage = totalDocs ? Math.round(highMedium * 100 / totalDocs) : 0

function ChartReport({ title, headers, rows, children }) {
  const enabled = useFxEnabled()
  const { desktop } = useFxSettings()
  return (
    <SpotlightCard enabled={enabled && desktop} className="chart-spotlight" spotlightColor="rgba(217, 181, 100, .32)" borderGlow={0.28} intensity={0.16} ambient={false} flare={false}>
      {children}
      <details className="chart-report">
        <summary>查看{title}数据</summary>
        <table>
          <thead><tr>{headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
          <tbody>{rows.map(([label, ...values]) => (
            <tr key={label}><th scope="row">{label}</th>{values.map((value, index) => <td key={headers[index + 1]}>{value}</td>)}</tr>
          ))}</tbody>
        </table>
      </details>
    </SpotlightCard>
  )
}

export default function Analysis() {
  return (
    <>
      <div className="page-container page-flow defense-analysis">
        <AnalysisHero totalDocs={totalDocs} highMediumRatio={highMediumPercentage} totalCategories={categories.length} />
        <Reveal className="analysis-reveal">
          <section className="chart-cabin" aria-labelledby="analysis-cabin-title">
            <h2 id="analysis-cabin-title">分布与关联</h2>
            <div className="analysis-chart-grid">
              <ChartReport title="合规主题" headers={['主题', '文献']} rows={categories.map(item => [item.name, item.value])}>
                <AnalysisCategoryPie data={categories} />
              </ChartReport>
              <ChartReport title="业务环节" headers={['业务环节', '文献']} rows={stages.map(item => [item.name, item.value])}>
                <AnalysisStageBar data={stages} />
              </ChartReport>
              <ChartReport title="地域风险" headers={['地区', '高', '中', '低']} rows={radar.map(item => [item.name, item.high, item.medium, item.low])}>
                <AnalysisRiskRadar data={radar} />
              </ChartReport>
              <ChartReport title="低风险率" headers={['风险等级', '文献', '占比']} rows={[[ '低风险', low, lowPercentage + '%' ]]}>
                <AnalysisGauge value={lowPercentage} />
              </ChartReport>
            </div>
          </section>
        </Reveal>
      </div>
      <LibraryFooter />
    </>
  )
}
