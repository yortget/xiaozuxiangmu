import '../../styles/keyword-dashboard.css'

export default function KeywordDashboard({
  className = '',
  keyword,
  docCount = 0,
  riskLevels = { 高: 0, 中: 0, 低: 0 },
  businessStages = [],
  categories = [],
}) {
  if (!keyword) {
    return (
      <section className={`keyword-dashboard ${className}`.trim()}>
        <div className="no-selection">
          <div className="hint-box">
            <div className="pulsing-circle" />
            <h3>待选择关键词</h3>
            <p>请点击上方的词云标签，查看其与业务环节、风险等级及合规类别的关联透视数据。</p>
          </div>
        </div>
      </section>
    )
  }

  const percent = (count) => (docCount ? Math.round((count / docCount) * 100) : 0)
  const highMedium = (riskLevels['高'] || 0) + (riskLevels['中'] || 0)
  const riskRatio = docCount ? Math.round((highMedium / docCount) * 100) : 0

  const levelConfig = [
    { key: 'high', name: '高', count: riskLevels['高'] || 0, percent: percent(riskLevels['高'] || 0) },
    { key: 'medium', name: '中', count: riskLevels['中'] || 0, percent: percent(riskLevels['中'] || 0) },
    { key: 'low', name: '低', count: riskLevels['低'] || 0, percent: percent(riskLevels['低'] || 0) },
  ]

  return (
    <section className={`keyword-dashboard ${className}`.trim()}>
      <div className="dashboard-grid">
        {/* 关联概览卡片 */}
        <div className="card overview-card">
          <span className="card-subtitle">METRIC INSIGHTS</span>
          <h3>
            当前选择: <span className="highlight-word">{keyword}</span>
          </h3>
          <div className="overview-stats">
            <div className="stat-item">
              <strong>{docCount}</strong>
              <span>关联文献总数</span>
            </div>
            <div className="stat-item">
              <strong>{riskRatio}%</strong>
              <span>中高风险占比</span>
            </div>
          </div>
        </div>

        {/* 风险等级分布卡 */}
        <div className="card risk-card">
          <h4>风险等级透视</h4>
          <div className="progress-list">
            {levelConfig.map((level) => (
              <div key={level.key} className="progress-item">
                <div className="progress-labels">
                  <span className={`level-name risk-color-${level.key}`}>{level.name}风险</span>
                  <span className="level-count">
                    {level.count} 篇 ({level.percent}%)
                  </span>
                </div>
                <div className="progress-bar-bg">
                  <div className={`progress-bar-fill fill-${level.key}`} style={{ width: `${level.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 业务环节分布 */}
        <div className="card stages-card">
          <h4>关联业务环节</h4>
          <ul className="meta-list">
            {businessStages.map((stage) => (
              <li key={stage.name}>
                <span className="meta-name">{stage.name}</span>
                <div className="bar-represent">
                  <div
                    className="bar-fill"
                    style={{ width: `${docCount ? (stage.count / docCount) * 100 : 0}%` }}
                  />
                </div>
                <span className="meta-count">{stage.count} 次</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 合规类别分布 */}
        <div className="card categories-card">
          <h4>关联政策主题</h4>
          <ul className="meta-list">
            {categories.map((category) => (
              <li key={category.name}>
                <span className="meta-name">{category.name}</span>
                <div className="bar-represent">
                  <div
                    className="bar-fill theme-bar"
                    style={{ width: `${docCount ? (category.count / docCount) * 100 : 0}%` }}
                  />
                </div>
                <span className="meta-count">{category.count} 次</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
