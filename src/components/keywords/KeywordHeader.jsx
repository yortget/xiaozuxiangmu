import CountUp from '../reactbits/CountUp.jsx'
import ShinyText from '../reactbits/ShinyText.jsx'
import '../../styles/keyword-header.css'

export default function KeywordHeader({ totalKeywords, avgKeywords, topKeywords }) {
  return (
    <header className="keyword-header">
      <div className="header-content">
        <ShinyText
          className="subtitle"
          text="KEYWORD STATISTICS"
          color="#8b6914"
          shineColor="#e9cd8a"
          speed={2.4}
          delay={0.8}
          angle={100}
          shineWidth={20}
          trigger="view"
        />
        <h1>合规关键词特征分析</h1>
        <p className="description">
          平台通过对公开文本进行分词清洗与人工标注，提取出反映跨境合规动态的核心特征词。以下是关键词的多维度统计指标。
        </p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <p className="card-label">唯一特征词总数</p>
          <strong className="card-value">
            <CountUp to={totalKeywords} from={0} duration={1.6} />
          </strong>
          <span className="card-desc">已提取的去重高频词</span>
        </div>

        <div className="metric-card">
          <p className="card-label">平均文献标注量</p>
          <strong className="card-value">
            <CountUp to={Number(avgKeywords)} from={0} duration={1.6} decimals={1} />
          </strong>
          <span className="card-desc">平均每篇文献特征词数</span>
        </div>

        <div className="metric-card top-keywords-card">
          <p className="card-label">最常出现特征词排行</p>
          <ul className="top-list">
            {topKeywords.map((item, index) => (
              <li key={item.name}>
                <span className={`rank-badge rank-${index + 1}`}>{index + 1}</span>
                <span className="keyword-name">{item.name}</span>
                <span className="keyword-count">{item.count} 次</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  )
}
