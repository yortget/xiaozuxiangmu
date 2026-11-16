import CountUp from '../reactbits/CountUp.jsx'
import ShinyText from '../reactbits/ShinyText.jsx'
import '../../styles/analysis-hero.css'

export default function AnalysisHero({ className = '', totalDocs, highMediumRatio, totalCategories }) {
  return (
    <header className={`analysis-hero ${className}`.trim()}>
      <div className="hero-content">
        <ShinyText
          className="subtitle"
          text="COMPLIANCE INTELLIGENCE DASHBOARD"
          color="#8b6914"
          shineColor="#e9cd8a"
          speed={2.6}
          delay={0.8}
          angle={100}
          shineWidth={22}
          trigger="view"
        />
        <h1>合规数据可视化驾驶舱</h1>
        <p className="description">
          通过图形化界面多维度分析跨境合规公开文献。图表从主题类别、风险等级、业务生命周期、地域分布等视角进行数据挖掘与联动透视。
        </p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <p className="card-label">已清洗合规文献</p>
          <strong className="card-value">
            <CountUp to={totalDocs} from={0} duration={1.6} />
            <span className="unit">篇</span>
          </strong>
          <span className="card-desc">平台数据源总计记录数</span>
        </div>

        <div className="metric-card warning-metric">
          <p className="card-label">中高风险文献率</p>
          <strong className="card-value">
            <CountUp to={highMediumRatio} from={0} duration={1.6} />
            <span className="unit">%</span>
          </strong>
          <span className="card-desc">需要重点关注与应对建议的文献</span>
        </div>

        <div className="metric-card">
          <p className="card-label">政策主题大类</p>
          <strong className="card-value">
            <CountUp to={totalCategories} from={0} duration={1.6} />
            <span className="unit">个</span>
          </strong>
          <span className="card-desc">已涵盖的核心合规政策分支</span>
        </div>
      </div>
    </header>
  )
}
