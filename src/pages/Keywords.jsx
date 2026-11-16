import { useEffect, useMemo, useRef, useState } from 'react'
import { avgKeywordsPerDoc, docs, keywordList, topKeywords } from '../lib/docs.js'
import { useRevealClass } from '../hooks/useReveal.js'
import SubpageBgVideo from '../components/gonggongzujian/SubpageBgVideo.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import KeywordHeader from '../components/keywords/KeywordHeader.jsx'
import KeywordCloud from '../components/keywords/KeywordCloud.jsx'
import KeywordDashboard from '../components/keywords/KeywordDashboard.jsx'
import KeywordRelatedList from '../components/keywords/KeywordRelatedList.jsx'
import '../styles/keywords-page.css'

const BG_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260525_052706_d2e390fd-1846-4fe7-a4d8-8d2f1c875358.mp4'

export default function Keywords() {
  const [activeKeyword, setActiveKeyword] = useState('')
  const rootRef = useRef(null)

  useEffect(() => {
    if (topKeywords.length > 0) setActiveKeyword(topKeywords[0].name)
  }, [])

  const relatedDocs = useMemo(() => {
    if (!activeKeyword) return []
    return docs.filter((doc) => doc.keywords && doc.keywords.includes(activeKeyword))
  }, [activeKeyword])

  const dashboardData = useMemo(() => {
    if (!activeKeyword || !relatedDocs.length) {
      return { docCount: 0, riskLevels: { 高: 0, 中: 0, 低: 0 }, businessStages: [], categories: [] }
    }

    const riskLevels = { 高: 0, 中: 0, 低: 0 }
    const stagesMap = new Map()
    const catsMap = new Map()

    relatedDocs.forEach((doc) => {
      if (doc.riskLevel in riskLevels) riskLevels[doc.riskLevel] += 1
      else riskLevels[doc.riskLevel] = 1
      if (doc.businessStage) stagesMap.set(doc.businessStage, (stagesMap.get(doc.businessStage) || 0) + 1)
      if (doc.category) catsMap.set(doc.category, (catsMap.get(doc.category) || 0) + 1)
    })

    const toSortedList = (map) =>
      [...map.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)

    return {
      docCount: relatedDocs.length,
      riskLevels,
      businessStages: toSortedList(stagesMap),
      categories: toSortedList(catsMap),
    }
  }, [activeKeyword, relatedDocs])

  useRevealClass(rootRef, '.keywords-page .keywords-motion', {
    threshold: 0.08,
    rootMargin: '100px 0px 100px 0px',
  })

  return (
    <main className="keywords-page" ref={rootRef}>
      <SubpageBgVideo src={BG_VIDEO} />
      <div className="keywords-shell">
        <KeywordHeader
          className="keywords-motion reveal-header"
          totalKeywords={keywordList.length}
          avgKeywords={avgKeywordsPerDoc}
          topKeywords={topKeywords}
        />
        <KeywordCloud
          className="keywords-motion reveal-cloud"
          keywords={keywordList}
          activeKeyword={activeKeyword}
          onSelectKeyword={setActiveKeyword}
        />
        <KeywordDashboard
          className="keywords-motion reveal-dashboard"
          keyword={activeKeyword}
          docCount={dashboardData.docCount}
          riskLevels={dashboardData.riskLevels}
          businessStages={dashboardData.businessStages}
          categories={dashboardData.categories}
        />
        <KeywordRelatedList
          className="keywords-motion reveal-list"
          keyword={activeKeyword}
          docs={relatedDocs}
        />
      </div>
      <LibraryFooter />
    </main>
  )
}
