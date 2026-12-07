import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import Terrain from '../components/home/Terrain.jsx'
import HomeDeck from '../components/home/HomeDeck.jsx'
import SurveyInstrument from '../components/home/SurveyInstrument.jsx'
import { useFirstEntrance } from '../components/RouteEntrance.jsx'
import { Fx, useFxEnabled, useFxSettings } from '../components/Fx.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import Magnet from '../components/reactbits/Magnet.jsx'
import SplitText from '../components/reactbits/SplitText.jsx'
import MagicBento from '../components/reactbits/MagicBento.jsx'
import ClickSpark from '../components/reactbits/ClickSpark.jsx'
import ScrollExpand from '../components/reactbits/ScrollExpand.jsx'
import SpecularButton from '../components/reactbits/SpecularButton.jsx'
import IconGlyph from '../components/library/IconGlyph.jsx'
import { useCorpus } from '../state/CorpusContext.jsx'
import { easeMotion, motionEnter } from '../lib/motion.js'
import '../styles/defense-home.css'

const CorpusCount = lazy(() => import('../components/home/CorpusCount.jsx'))

const features = [
  { href: '/library', title: '文本库', description: '按来源分类、发布日期和风险等级查证文献与原文。', icon: 'search' },
  { href: '/keywords', title: '关键词', description: '从高频术语找到相关文献、业务环节与风险。', icon: 'filter' },
  { href: '/analysis', title: '数据分析', description: '比较合规主题、业务阶段和地域风险分布。', icon: 'analytics' },
  { href: '/map', title: '合规地图', description: '查看各地区的风险结构与公开材料。', icon: 'external' },
  { href: '/ask', title: 'AI 问答', description: '围绕合规语料提问，并展开核对回答引用。', icon: 'search' },
  { href: '/about', title: '项目与数据', description: '了解采集管线、风险标注和字段字典。', icon: 'settings' },
].map(item => ({...item, id: item.href, icon: <IconGlyph name={item.icon} />}))

function FeatureLink({ href, ...props }) {
  return <Link to={href} data-entrance="fan" {...props} />
}

function HeroTitle({ enabled }) {
  const lines = ['跨境矿业', '合规文本平台']
  return (
    <h1 id="home-title" aria-label={lines.join('')}>
      {lines.map((text, index) => (
        <span className={'hero-title-line' + (index ? ' hero-title-ink' : '')} data-entrance="title" data-entrance-delay={115 + index * 135} key={text}>
          {enabled ? (
            <SplitText
              text={text} tag="span" splitType="lines" trigger="load" textAlign="left" duration={motionEnter / 1000}
              ease={easeMotion} from={{ opacity: 0.94, y: 5 }} to={{ opacity: 1, y: 0 }}
            />
          ) : text}
        </span>
      ))}
    </h1>
  )
}

function Overview({ overview }) {
  const firstEntrance = useFirstEntrance()
  return (
    <section className="page-container home-section" id="stats" aria-labelledby="overview-title">
      <span className="anchor-target" id="library" />
      <header className="home-section-heading" data-entrance="title">
        <h2 id="overview-title">语料概览</h2>
        <p>依据收录的公开合规文献统计。</p>
      </header>
      <Fx className="home-overview surface" data-entrance="unroll">
        {({ active }) => overview.map(({ label, value, unit, risk }) => (
          <div className={risk ? 'overview-risk' : undefined} data-entrance="small" key={label}>
            <span>{label}</span>
            <strong>
              {active && firstEntrance ? <Suspense fallback={value}><CorpusCount value={value} /></Suspense> : value}
              <small>{unit}</small>
            </strong>
          </div>
        ))}
      </Fx>
    </section>
  )
}

function RegionPreview({ regions }) {
  const firstEntrance = useFirstEntrance()
  return (
    <section id="analysis" className="page-container home-section region-preview" aria-labelledby="region-preview-title">
      <header className="home-section-heading" data-entrance="title">
        <h2 id="region-preview-title">地区风险速览</h2>
        <p>按地区对照文献数量及高、中、低风险分布。</p>
      </header>
      <Fx className="region-preview-fx" data-entrance="unroll">
        {({ active }) => (
          <ScrollExpand enabled={active && firstEntrance}>
            <div className="region-ledger surface">
              <table>
                <caption className="sr-only">地区与文献风险等级</caption>
                <thead><tr><th scope="col">地区</th><th scope="col">文献</th><th scope="col">高风险</th><th scope="col">中风险</th><th scope="col">低风险</th></tr></thead>
                <tbody>
                  {regions.map(region => (
                    <tr key={region.name}>
                      <th scope="row">{region.name}</th><td>{region.count}</td><td className="risk-high-ink">{region.high}</td><td>{region.medium}</td><td>{region.low}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Link className="button" to="/analysis">打开数据分析 <span aria-hidden="true">→</span></Link>
            </div>
          </ScrollExpand>
        )}
      </Fx>
    </section>
  )
}


function ReadingDeck() {
  return (
    <section className="page-container home-section reading-section" aria-labelledby="reading-title">
      <header className="home-section-heading" data-entrance="title">
        <h2 id="reading-title">从三篇文献开始</h2>
        <p>在政策、国际规则和企业披露之间切换选读样本。</p>
      </header>
      <HomeDeck />
    </section>
  )
}

export default function Home() {
  const fx = useFxEnabled()
  const firstEntrance = useFirstEntrance()
  const { desktop } = useFxSettings()
  const { keywordList, libraryInsight, regionData } = useCorpus()

  const stats = [
    { label: '收录文献', value: libraryInsight.total, unit: '篇' },
    { label: '覆盖地区', value: regionData.length, unit: '个' },
    { label: '高风险条目', value: libraryInsight.highRisk, unit: '篇', risk: true },
  ]
  const overview = [
    { label: '信源类型', value: libraryInsight.sourceTypes, unit: '类' },
    { label: '去重关键词', value: keywordList.length, unit: '个' },
    ...stats,
  ]

  return (
    <>
      <section className="defense-hero stage-dark" aria-labelledby="home-title">
        <div className="page-container defense-hero-inner">
          <div className="defense-hero-body">
            <div className="defense-copy">
              <p className="page-overline" data-entrance="small" data-entrance-delay="25">三亚紫金矿业 · 海南自贸港</p>
              <HeroTitle enabled={fx && firstEntrance} />
              <p className="defense-lede" data-entrance="rise" data-entrance-delay="355">检索公开政策、企业披露与国际规则，按关键词、地区和风险查找依据。</p>
              <div className="defense-actions">
                <div data-entrance="drop" data-entrance-delay="465">
                  <Magnet disabled={!fx || !desktop} padding={40} maxOffset={7}>
                    <ClickSpark enabled={fx && desktop} sparkColor="#efb87d" sparkCount={6} sparkRadius={18} sparkSize={9} duration={320} style={{ display: 'inline-flex', width: 'auto' }}>
                      <SpecularButton as={Link} to="/library" enabled={fx && desktop} className="button button-primary">
                        进入文本库 <span aria-hidden="true">↗</span>
                      </SpecularButton>
                    </ClickSpark>
                  </Magnet>
                </div>
                <Link className="button button-soft" to="/#stats" data-entrance="small" data-entrance-delay="550">
                  浏览数据概览 <span aria-hidden="true">↓</span>
                </Link>
              </div>
            </div>
            <div className="defense-art" data-entrance="board" data-entrance-delay="175">
              <SurveyInstrument />
              <Link to="/map" className="defense-map-link" data-entrance="small" data-entrance-delay="530">
                <span className="legend-pin" aria-hidden="true" />
                合规地图 <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <dl className="defense-metrics" data-entrance="unroll" data-entrance-delay="570">
            {stats.map(({ label, value, unit, risk }, index) => (
              <div data-entrance="drop" data-entrance-delay={630 + index * 90} key={label} className={risk ? 'overview-risk' : undefined}>
                <dt>{label}</dt><dd>{value}<small>{unit}</small></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <Overview overview={overview} />
      <ReadingDeck />
      <section className="page-container home-section" aria-labelledby="workflow-title">
        <header className="home-section-heading" data-entrance="title">
          <h2 id="workflow-title">检索、研判与核对</h2>
        </header>
        <Fx className="feature-grid-fx" desktopOnly>
          {({ active }) => (
            <MagicBento
              items={features} LinkComponent={FeatureLink} columns={3} rowHeight={142} gap={12}
              theme="light" radius={14} glowColor="148, 87, 50" intro={false}
              textAutoHide={false} enableStars={false} clickEffect={false}
              enableSpotlight={active} enableBorderGlow={active} disableAnimations={!active}
              className="platform-bento"
            />
          )}
        </Fx>
      </section>
      <RegionPreview regions={regionData} />
      <section className="page-container terrain-section" aria-labelledby="terrain-title">
        <header className="home-section-heading" data-entrance="title"><h2 id="terrain-title">地形剖面</h2><p>地质等高线示意。</p></header>
        <div data-entrance="board"><Terrain /></div>
      </section>
      <SiteFooter id="about" />
    </>
  )
}
