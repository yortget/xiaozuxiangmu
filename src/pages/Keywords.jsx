import { useMemo, useState } from 'react'
import { avgKeywordsPerDoc, docs, keywordList, topKeywords } from '../lib/docs.js'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import KeywordCloud from '../components/keywords/KeywordCloud.jsx'
import KeywordDashboard from '../components/keywords/KeywordDashboard.jsx'
import KeywordRelatedList from '../components/keywords/KeywordRelatedList.jsx'
import '../styles/defense-keywords.css'

function groupBy(related, field) {
  const groups = new Map()
  for (const document of related) {
    const name = document[field]
    if (name) groups.set(name, (groups.get(name) || 0) + 1)
  }
  return [...groups].map(([name, count]) => ({ name, count })).sort((left, right) => right.count - left.count)
}

export default function Keywords() {
  const [{ keyword, turned }, setSelection] = useState({ keyword: topKeywords[0]?.name || '', turned: false })
  function choose(next) {
    setSelection(current => current.keyword === next ? current : { keyword: next, turned: !current.turned })
  }
  const related = useMemo(() => docs.filter(doc => doc.keywords.includes(keyword)), [keyword])
  const dashboard = useMemo(() => {
    const riskLevels = { 高: 0, 中: 0, 低: 0 }
    for (const doc of related) {
      if (doc.riskLevel in riskLevels) riskLevels[doc.riskLevel] += 1
    }
    return {
      riskLevels,
      businessStages: groupBy(related, 'businessStage'),
      categories: groupBy(related, 'category'),
    }
  }, [related])

  return (
    <>
      <div className="page-container page-flow defense-keywords">
        <header className="page-heading">
          <p className="page-overline" data-entrance="small">术语与文献关联</p>
          <h1 data-entrance="title">合规关键词特征分析</h1>
          <p data-entrance="rise">从公开文献的术语出发，查看同一关键词下的风险、业务环节和政策主题。</p>
        </header>
        <dl className="keyword-metrics surface" data-entrance="unroll">
          <div data-entrance="drop"><dt>去重特征词</dt><dd>{keywordList.length}</dd></div>
          <div data-entrance="drop"><dt>篇均标注词数</dt><dd>{avgKeywordsPerDoc}</dd></div>
          <div data-entrance="slide">
            <dt>高频词</dt>
            <dd className="keyword-most-used">
              {topKeywords.map(item => (
                <button type="button" key={item.name} className="button" aria-pressed={keyword === item.name} onClick={() => choose(item.name)}>
                  {item.name} <small>{item.count} 次</small>
                </button>
              ))}
            </dd>
          </div>
        </dl>
        <div className="keyword-layout">
          <KeywordCloud keywords={keywordList} activeKeyword={keyword} onSelectKeyword={choose} />
          <KeywordDashboard keyword={keyword} docCount={related.length} turned={turned} {...dashboard} />
        </div>
        <KeywordRelatedList key={keyword} keyword={keyword} docs={related} />
      </div>
      <LibraryFooter />
    </>
  )
}
