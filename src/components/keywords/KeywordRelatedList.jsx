import { useState } from 'react'
import DocumentList from '../library/DocumentList.jsx'

export default function KeywordRelatedList({ keyword, docs }) {
  const [expandedId, setExpandedId] = useState(null)
  return (
    <section className="keyword-related motion-heavy" aria-labelledby="keyword-related-title">
      <h2 id="keyword-related-title" data-entrance="title">关联文献材料（{docs.length} 篇）</h2>
      {docs.length ? (
        <>
          <p data-entrance="small">包含「{keyword}」的公开合规文献。</p>
          <DocumentList docs={docs} expandedId={expandedId} onToggleDetail={id => setExpandedId(current => current === id ? null : id)} />
        </>
      ) : <p>选择词云中的词语查看相关文献。</p>}
    </section>
  )
}
