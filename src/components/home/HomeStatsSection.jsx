import SpotlightCard from '../reactbits/SpotlightCard.jsx'
import CountUp from '../reactbits/CountUp.jsx'
import ShinyText from '../reactbits/ShinyText.jsx'
import '../../styles/home-stats.css'

const cardTint = {
  '--spotlight-card-surface': '#fefcf8',
  '--spotlight-card-border': 'rgba(139, 105, 20, 0.12)',
  '--spotlight-card-shadow': '0 2px 16px rgba(44, 36, 22, 0.06)',
}

const KeywordTags = ['ESG', 'LEGAL', 'RISK', 'MINING', 'COMPLIANCE', 'CROSS-BORDER']

export default function HomeStatsSection({ id, metrics }) {
  return (
    <section className="stats-section" id={id}>
      <div className="geo-divider" />

      <div className="section-heading">
        <ShinyText
          className="label"
          text="数据智能全景分析 | PANORAMIC DATA INTELLIGENCE"
          color="#8b6914"
          shineColor="#e9cd8a"
          speed={2.6}
          delay={1}
          angle={100}
          shineWidth={22}
          trigger="view"
        />
        <h2>
          <span className="cn-num">壹</span>数据智能概览
        </h2>
        <div className="title-divider" />
        <p>
          基于已采集的公开文本资料，提取来源类型、合规主题、关键词与风险等级，形成课程项目的数据基础。
        </p>
      </div>

      <div className="stats-bento">
        {/* Card 1: Total */}
        <SpotlightCard className="stat-card stat-card-large" theme="light" style={cardTint}>
          <div className="stat-content">
            <span className="stat-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="svg-icon"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </span>
            <span className="meta-label">已整理文献总数 | TOTAL MANAGED TEXTS</span>
            <strong className="number-display">
              <CountUp to={metrics.total} from={0} duration={1.8} />
            </strong>
            <p className="desc">
              汇集自三亚自贸港政策、跨国企业公开信息、国际行业规则与海外运营风险资料的合规文本语料库。
            </p>
          </div>
          <div className="db-bg-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
              <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
            </svg>
          </div>
        </SpotlightCard>

        {/* Card 2: Policy */}
        <SpotlightCard className="stat-card" theme="light" style={cardTint}>
          <span className="stat-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="svg-icon"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </span>
          <span className="meta-label">政策法规文献 | POLICY DOCUMENTS</span>
          <strong className="number-display">
            <CountUp to={metrics.policies} from={0} duration={1.6} />
          </strong>
          <div className="trend-badge">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="trend-arrow"
            >
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
            <span>+12% 本月新增</span>
          </div>
        </SpotlightCard>

        {/* Card 3: News */}
        <SpotlightCard className="stat-card" theme="light" style={cardTint}>
          <span className="stat-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="svg-icon"
            >
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <path d="M16 8h2" />
              <path d="M16 12h2" />
              <path d="M16 16h2" />
              <path d="M6 8h6v8H6z" />
            </svg>
          </span>
          <span className="meta-label">行业与企业动态 | INDUSTRY NEWS</span>
          <strong className="number-display">
            <CountUp to={metrics.news} from={0} duration={1.6} />
          </strong>
          <p className="sub-info">每日全球自动更新 | Daily updates</p>
        </SpotlightCard>

        {/* Card 4: Corporate */}
        <SpotlightCard className="stat-card" theme="light" style={cardTint}>
          <span className="stat-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="svg-icon"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </span>
          <span className="meta-label">上市公司披露 | CORPORATE ANNOUNCEMENTS</span>
          <strong className="number-display">
            <CountUp to={metrics.company} from={0} duration={1.6} />
          </strong>
          <p className="sub-info">上市公司合规披露 | Regulatory updates</p>
        </SpotlightCard>

        {/* Card 5: Keywords */}
        <SpotlightCard className="stat-card stat-card-large stat-card-wide" theme="light" style={cardTint}>
          <div className="keyword-meta">
            <span className="meta-label">AI 提取合规关键词 | COMPLIANCE KEYWORDS</span>
            <strong className="number-display gold">
              <CountUp to={metrics.keywords} from={0} duration={1.8} />
            </strong>
            <p className="desc">采用智能化自然语言处理技术抽取的跨境矿业合规核心词云。</p>
          </div>
          <div className="keyword-cloud">
            {KeywordTags.map((tag) => (
              <span className="cloud-tag" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        </SpotlightCard>

        {/* Card 6: Risk */}
        <SpotlightCard className="stat-card stat-card-alert" theme="light" style={cardTint}>
          <span className="stat-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="svg-icon"
            >
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </span>
          <span className="meta-label">合规风险预警 | RISK ALERTS</span>
          <strong className="number-display alert">
            <CountUp to={metrics.highRisk} from={0} duration={1.6} />
          </strong>
          <div className="alert-pill">
            <span>需要立即关注 | IMMEDIATE ATTENTION</span>
          </div>
          <span className="seal-stamp seal-stamp-corner">预警</span>
        </SpotlightCard>
      </div>
    </section>
  )
}
