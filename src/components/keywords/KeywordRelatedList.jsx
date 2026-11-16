import { useEffect, useState } from 'react'
import LibraryCard from '../library/LibraryCard.jsx'
import '../../styles/keyword-related-list.css'

export default function KeywordRelatedList({ className = '', keyword, docs }) {
  const [expandedId, setExpandedId] = useState(null)

  // 切换关键词时收起已展开的卡片
  useEffect(() => {
    setExpandedId(null)
  }, [keyword])

  return (
    <section className={`related-docs-section ${className}`.trim()}>
      <div className="section-header">
        <h2>关联文献材料 ({docs.length} 篇)</h2>
        {keyword ? (
          <p>
            以下是包含特征词 <span className="highlight-kw">#{keyword}</span> 的所有跨境政策与企业公告数据。
          </p>
        ) : null}
      </div>

      {!docs.length ? (
        <div className="empty-docs">
          <p>暂无关联文献。请在词云中点击选择特征词。</p>
        </div>
      ) : (
        <div className="document-list">
          {docs.map((doc, index) => (
            <div
              key={doc.id}
              className="document-item"
              style={{ '--reveal-delay': `${index * 80}ms` }}
            >
              <LibraryCard
                doc={doc}
                expanded={expandedId === doc.id}
                onToggleDetail={(id) => setExpandedId((value) => (value === id ? null : id))}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
