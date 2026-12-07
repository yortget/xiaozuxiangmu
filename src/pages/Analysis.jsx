import { useRef, useState } from 'react'
import { useCorpus } from '../state/CorpusContext.jsx'
import { Fx, useFxEnabled, useFxSettings } from '../components/Fx.jsx'
import { useFirstEntrance } from '../components/RouteEntrance.jsx'
import Reveal from '../components/Reveal.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import AnalysisHero from '../components/analysis/AnalysisHero.jsx'
import AnalysisCategoryPie from '../components/analysis/AnalysisCategoryPie.jsx'
import AnalysisStageBar from '../components/analysis/AnalysisStageBar.jsx'
import AnalysisRiskRadar from '../components/analysis/AnalysisRiskRadar.jsx'
import AnalysisGauge from '../components/analysis/AnalysisGauge.jsx'
import { SceneFlip, ScenePixel } from '../components/SceneMarks.jsx'
import TargetCursor from '../components/reactbits/TargetCursor.jsx'
import SpotlightCard from '../components/reactbits/SpotlightCard.jsx'
import '../styles/defense-analysis.css'

function countBy(docs, field) {
  const counts = new Map()
  for (const doc of docs) {
    const name = doc[field]
    if (name) counts.set(name, (counts.get(name) || 0) + 1)
  }
  return [...counts].map(([name, value]) => ({ name, value }))
}

function ChartReport({ title, headers, rows, children, dataMode, entrance = 'board' }) {
  const enabled = useFxEnabled()
  const { desktop } = useFxSettings()
  const table = (
    <table aria-label={title}>
      <thead><tr>{headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
      <tbody>{rows.map(([label, ...values]) => (
        <tr key={label}><th scope="row">{label}</th>{values.map((value, index) => <td key={headers[index + 1]}>{value}</td>)}</tr>
      ))}</tbody>
    </table>
  )

  return (
    <article className="analysis-chart-frame" data-entrance={entrance}>
      <div className="chart-backplate scene-art" aria-hidden="true" />
      <SpotlightCard enabled={enabled && desktop} className="chart-spotlight" spotlightColor="rgba(224, 166, 111, .32)" borderGlow={0.28} intensity={0.16} ambient={false} flare={false}>
        <div hidden={dataMode}>{children}</div>
        {dataMode ? (
          <div className="chart-report chart-report-table"><h3>{title}</h3>{table}</div>
        ) : (
          <details className="chart-report"><summary>查看{title}数据</summary>{table}</details>
        )}
      </SpotlightCard>
    </article>
  )
}

export default function Analysis() {
  const [dataMode, setDataMode] = useState(false)
  const controlsRef = useRef(null)
  const firstEntrance = useFirstEntrance()
  const { rawDocs, regionData, totalDocs } = useCorpus()

  const categories = countBy(rawDocs, 'category')
  const stages = countBy(rawDocs, 'businessStage')
  const radar = regionData.map(region => ({ ...region, region: region.name }))
  const highMedium = rawDocs.filter(doc => doc.riskLevel === '高' || doc.riskLevel === '中').length
  const low = rawDocs.filter(doc => doc.riskLevel === '低').length
  const lowPercentage = totalDocs ? Math.round(low * 100 / totalDocs) : 0
  const highMediumPercentage = totalDocs ? Math.round(highMedium * 100 / totalDocs) : 0

  return (
    <>
      <div className="page-container page-flow defense-analysis">
        <AnalysisHero totalDocs={totalDocs} highMediumRatio={highMediumPercentage} totalCategories={categories.length} />
        <Reveal className="analysis-reveal" enabled={firstEntrance} distance={0}>
          <section className="chart-cabin stage-dark" data-entrance="unroll" aria-labelledby="analysis-cabin-title">
            <header className="analysis-cabin-head">
              <h2 id="analysis-cabin-title" data-entrance="title">分布与关联</h2>
              <div className="analysis-controls" data-entrance="drop" ref={controlsRef}>
                <SceneFlip turned={dataMode} front="图表" back="数据" width={88} height={42} />
                <ScenePixel active={dataMode} />
                <div role="group" aria-label="分析视图" className="analysis-view-options">
                  <button className="button analysis-mode-target" type="button" aria-pressed={!dataMode} onClick={() => setDataMode(false)}>图表</button>
                  <button className="button analysis-mode-target" type="button" aria-pressed={dataMode} onClick={() => setDataMode(true)}>数据</button>
                </div>
                <Fx desktopOnly className="analysis-cursor scene-art" aria-hidden="true">
                  {({ active }) => active && (
                    <TargetCursor container={controlsRef} targetSelector=".analysis-mode-target" hideDefaultCursor={false}
                      spinDuration={0} showLabel={false} parallaxOn={false} cursorColor="#e9ae78" blendMode="normal" hoverDuration={0.2} />
                  )}
                </Fx>
              </div>
            </header>
            <div className="analysis-chart-grid">
              <ChartReport dataMode={dataMode} title="合规主题" headers={['主题', '文献']} rows={categories.map(item => [item.name, item.value])}>
                <AnalysisCategoryPie data={categories} />
              </ChartReport>
              <ChartReport dataMode={dataMode} title="业务环节" entrance="slide" headers={['业务环节', '文献']} rows={stages.map(item => [item.name, item.value])}>
                <AnalysisStageBar data={stages} />
              </ChartReport>
              <ChartReport dataMode={dataMode} title="地域风险" entrance="fan" headers={['地区', '高', '中', '低']} rows={radar.map(item => [item.name, item.high, item.medium, item.low])}>
                <AnalysisRiskRadar data={radar} />
              </ChartReport>
              <ChartReport dataMode={dataMode} title="低风险率" entrance="drop" headers={['风险等级', '文献', '占比']} rows={[[ '低风险', low, lowPercentage + '%' ]]}>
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
