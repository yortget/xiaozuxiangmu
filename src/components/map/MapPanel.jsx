import { Link } from 'react-router-dom'
import '../../styles/map-panel.css'

export default function MapPanel({ selected, onClose }) {
  const total = selected ? selected.high + selected.medium + selected.low || 1 : 1
  const highPct = selected ? Math.round((selected.high / total) * 100) : 0
  const midPct = selected ? Math.round((selected.medium / total) * 100) : 0
  const lowPct = selected ? Math.round((selected.low / total) * 100) : 0

  return (
    <aside className={`map-panel${selected ? ' is-open' : ''}`}>
      <div className="panel-inner">
        <button className="panel-close" onClick={onClose} aria-label="关闭">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {selected ? (
          <>
            <h2 className="panel-region-name">
              <span className="seal-stamp gold">{selected.name.charAt(0)}</span>
              {selected.name}
            </h2>

            <div className="panel-stats">
              <div className="stat-item">
                <span className="stat-value">{selected.count}</span>
                <span className="stat-label">合规文献</span>
              </div>
              <div className="stat-item risk-high">
                <span className="stat-value">{selected.high}</span>
                <span className="stat-label">高风险</span>
              </div>
              <div className="stat-item risk-mid">
                <span className="stat-value">{selected.medium}</span>
                <span className="stat-label">中风险</span>
              </div>
              <div className="stat-item risk-low">
                <span className="stat-value">{selected.low}</span>
                <span className="stat-label">低风险</span>
              </div>
            </div>

            {/* 风险条 */}
            <div className="risk-bar-wrap">
              <div className="risk-bar">
                <div className="risk-seg high" style={{ width: `${highPct}%` }} />
                <div className="risk-seg mid" style={{ width: `${midPct}%` }} />
                <div className="risk-seg low" style={{ width: `${lowPct}%` }} />
              </div>
            </div>

            {/* 关键词标签 */}
            {selected.keywords && selected.keywords.length ? (
              <div className="panel-keywords">
                <h4>高频关键词</h4>
                <div className="keyword-tags">
                  {selected.keywords.map((keyword) => (
                    <span key={keyword} className="kw-tag">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {/* 文献列表摘要 */}
            {selected.docs && selected.docs.length ? (
              <div className="panel-docs">
                <h4>相关文献</h4>
                <ul>
                  {selected.docs.slice(0, 5).map((doc) => (
                    <li key={doc.id}>
                      <Link
                        to={`/library?search=${encodeURIComponent(doc.title.slice(0, 6))}`}
                      >
                        {doc.title}
                      </Link>
                      <span className={`doc-risk risk-${doc.riskLevel}`}>{doc.riskLevel}风险</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        ) : (
          <div className="panel-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="6" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p>
              点击地图上的标记
              <br />
              查看地区合规详情
            </p>
          </div>
        )}
      </div>
    </aside>
  )
}
