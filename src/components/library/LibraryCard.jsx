import { useId } from 'react'
import ArchiveMark from './ArchiveMark.jsx'
import IconGlyph from './IconGlyph.jsx'
import '../../styles/library-card.css'

export default function LibraryCard({
  doc,
  expanded = false,
  onToggleDetail,
  favorited = false,
  onToggleFavorite,
}) {
  const detailId = useId()
  return (
    <article data-entrance="fan" className={`document-card tone-${doc.tone}${expanded ? ' is-expanded' : ''}`}>
      <div className="card-main">
        <div className="document-body">
          <div className="document-meta">
            <span className="type-badge">{doc.displayType}</span>
            <span className="date-line">
              <IconGlyph name="clock" />
              {doc.dateLabel}
            </span>
            <span className={`risk-pill risk-${doc.riskLevel}`}>{doc.riskLevel}风险</span>
            <button
              type="button"
              className={`favorite-toggle${favorited ? ' is-favorite' : ''}`}
              aria-pressed={favorited}
              aria-label={favorited ? '取消收藏该文献' : '收藏该文献'}
              title={favorited ? '取消收藏' : '收藏到我的账户'}
              onClick={() => onToggleFavorite?.(doc.id)}
            >
              <span aria-hidden="true">{favorited ? '★' : '☆'}</span>
              <span className="favorite-label">{favorited ? '已收藏' : '收藏'}</span>
            </button>
          </div>
          <h2>{doc.title}</h2>
          <div className="tag-row">
            {(doc.tags || []).map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </div>
          <p className="summary">{doc.summary}</p>
        </div>

        <aside className="keyword-area" aria-label="文献高频词">
          <div>
            <p>核心高频词</p>
            <strong>{doc.keywordPreview}</strong>
          </div>
          <button type="button" aria-expanded={expanded} aria-controls={expanded ? detailId : undefined} onClick={() => onToggleDetail(doc.id)}>
            {expanded ? '收起详情' : '查看详情'}
            <IconGlyph name="external" />
          </button>
        </aside>
      </div>

      {expanded ? (
        <div className="detail-panel" id={detailId}>
          <div className="detail-cover scene-art" aria-hidden="true"><ArchiveMark title={doc.displayType} short={doc.riskLevel + '风险'} turned /></div>
          <div>
            <span>文本节选</span>
            <p>{doc.excerpt}</p>
          </div>
          <div>
            <span>合规分析</span>
            <p>{doc.analysis}</p>
          </div>
          <a href={doc.sourceUrl} target="_blank" rel="noreferrer">
            {doc.sourceName}
            <IconGlyph name="external" />
          </a>
        </div>
      ) : null}
    </article>
  )
}
