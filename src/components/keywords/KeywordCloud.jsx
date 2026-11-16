import '../../styles/keyword-cloud.css'

function weightClass(count) {
  if (count >= 5) return 'high-max'
  if (count === 4) return 'high'
  if (count === 3) return 'medium-high'
  if (count === 2) return 'medium'
  return 'low'
}

export default function KeywordCloud({ className = '', keywords, activeKeyword, onSelectKeyword }) {
  const sorted = [...keywords].sort((a, b) => b.count - a.count)

  return (
    <section className={`keyword-cloud-section ${className}`.trim()}>
      <div className="section-header">
        <h2>特征词云图</h2>
        <p>点击下方任意特征词以查看其合规风险分布与关联文献列表。</p>
      </div>
      <div className="cloud-card">
        <div className="tags-wrapper">
          {sorted.map((keyword) => (
            <button
              key={keyword.name}
              type="button"
              className={`cloud-tag weight-${weightClass(keyword.count)}${
                activeKeyword === keyword.name ? ' is-active' : ''
              }`}
              onClick={() => onSelectKeyword(keyword.name)}
            >
              {keyword.name}
              <span className="tag-count">{keyword.count}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
