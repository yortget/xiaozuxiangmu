import ArchiveMark from '../library/ArchiveMark.jsx'
import { ScenePixel } from '../SceneMarks.jsx'
import BorderGlow from '../reactbits/BorderGlow.jsx'
import { useFxEnabled } from '../Fx.jsx'

const RISKS = [
  { key: '高', tone: 'high' }, { key: '中', tone: 'middle' }, { key: '低', tone: 'low' }
]

function Distribution({ title, rows }) {
  return (
    <section className="keyword-distribution">
      <h3>{title}</h3>
      <ul>
        {rows.map(({ name, count }) => (
          <li key={name}><span>{name}</span><small>{count} 篇</small></li>
        ))}
      </ul>
    </section>
  )
}

export default function KeywordDashboard({ keyword, docCount, riskLevels, businessStages, categories, turned }) {
  const fx = useFxEnabled()
  const flagged = riskLevels['高'] + riskLevels['中']
  const riskRatio = docCount ? Math.round(flagged * 100 / docCount) : 0

  return (
    <section className="keyword-audit surface" data-entrance="unroll" aria-label="当前词语的关联分析">
      <div className="keyword-dossier">
        <div>
          <h2>{keyword || '待选择关键词'}</h2>
          <p className="keyword-audit-summary" role="status">{docCount} 篇关联文献 · {riskRatio}% 中高风险</p>
          <ScenePixel active={turned} />
        </div>
        <ArchiveMark turned={turned} title={keyword} short={docCount + ' 篇关联文献'} />
      </div>
      <BorderGlow
        enabled={fx}
        className="keyword-risk-frame"
        backgroundColor="#faf6ef"
        glowColor="40 48 50"
        glowRadius={12}
        glowIntensity={0.38}
        borderRadius={9}
        fillOpacity={0.08}
        colors={['#b84040', '#b08839', '#2d6b5e']}
      >
        <dl className="keyword-risks">
          {RISKS.map(({ key, tone }) => (
            <div key={key} className={'keyword-risk-' + tone}>
              <dt>{key}风险</dt><dd>{riskLevels[key]} 篇</dd>
            </div>
          ))}
        </dl>
      </BorderGlow>
      <Distribution title="关联业务环节" rows={businessStages} />
      <Distribution title="关联政策主题" rows={categories} />
    </section>
  )
}
