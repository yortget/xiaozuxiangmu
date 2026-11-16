import { Link } from 'react-router-dom'
import ShinyText from '../reactbits/ShinyText.jsx'
import '../../styles/home-visual.css'

const FEATURES = [
  {
    title: '智能关联索引',
    text: '按国家、地区和业务环节建立全球文本深度索引',
  },
  {
    title: '核心实体抽取',
    text: '精准提取高频关键词，形成智能化分类与合规要点',
  },
  {
    title: '多维直观洞察',
    text: '以图形化看板展示风险等级、资料类型与关键词热度',
  },
]

export default function HomeVisualSection({ id }) {
  return (
    <section className="visual-section" id={id}>
      <div className="geo-divider" />

      <div className="visual-inner">
        <div className="visual-copy">
          <ShinyText
            className="section-label"
            text="合规可视化引擎 | VISUALIZATION ENGINE"
            color="#8b6914"
            shineColor="#e9cd8a"
            speed={2.6}
            delay={1}
            angle={100}
            shineWidth={22}
            trigger="view"
          />

          <h2>
            <span className="cn-num">贰</span>把合规文本转成可读的业务判断
          </h2>

          <p>
            平台不仅是静态展示资料，还会围绕地区、业务环节、风险等级和关键词进行多维度关联，
            帮助用户秒懂跨境合规文本之间的联系与潜在风险。
          </p>

          <ul className="feature-list">
            {FEATURES.map((feature) => (
              <li className="feature-item" key={feature.title}>
                <span className="checkmark-wrapper">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="checkmark-icon"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <div className="feature-text">
                  <h4>{feature.title}</h4>
                  <p>{feature.text}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="action-btn-group">
            <Link to="/analysis" className="explore-btn">
              探索可视化引擎
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="btn-arrow"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>

        <div className="visual-frame">
          <div className="dashboard-card">
            <div className="card-inner">
              <img src="/123.png" alt="Data Dashboard Visualization" className="dashboard-img" />
              <div className="stream-overlay">
                <div className="stream-bar">
                  <div className="status-indicator">
                    <span className="pulse-dot" />
                    <span className="status-text">全球合规文献流式处理中...</span>
                  </div>
                  <span className="live-tag">LIVE</span>
                </div>
              </div>
            </div>
          </div>

          <div className="floating-card animate-float">
            <div className="floating-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="node-svg"
              >
                <circle cx="12" cy="12" r="3" />
                <circle cx="6" cy="6" r="3" />
                <circle cx="18" cy="6" r="3" />
                <circle cx="18" cy="18" r="3" />
                <circle cx="6" cy="18" r="3" />
                <line x1="6" y1="6" x2="12" y2="12" />
                <line x1="18" y1="6" x2="12" y2="12" />
                <line x1="18" y1="18" x2="12" y2="12" />
                <line x1="6" y1="18" x2="12" y2="12" />
              </svg>
            </div>
            <div className="floating-meta">
              <strong>关联节点 analysis</strong>
              <span>Node Analysis</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
