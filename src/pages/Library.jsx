import { useEffect, useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { docs, getCategory, libraryCategories, libraryInsight } from '../lib/docs.js'
import { Fx, useFxEnabled } from '../components/Fx.jsx'
import LibrarySidebar from '../components/library/LibrarySidebar.jsx'
import DocumentList from '../components/library/DocumentList.jsx'
import LibraryPagination from '../components/library/LibraryPagination.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import GlideSelect from '../components/reactbits/GlideSelect.jsx'
import ElasticSlider from '../components/reactbits/ElasticSlider.jsx'
import PixelCard from '../components/reactbits/PixelCard.jsx'
import '../styles/defense-library.css'

const PAGE_SIZE = 3
const SORT = [{ value: 'desc', label: '最新发布' }, { value: 'asc', label: '最早发布' }]
const RISK = { 低: 0, 中: 1, 高: 2 }
const RISK_LABELS = ['全部', '中及高', '仅高']
const formatRisk = value => RISK_LABELS[value]

export default function Library() {
  const { key } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('search') || ''
  const [search, setSearch] = useState(initialQuery)
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('desc')
  const [risk, setRisk] = useState(0)
  const [page, setPage] = useState(1)
  const [pageDirection, setPageDirection] = useState(null)
  const [expandedId, setExpandedId] = useState(null)
  const fx = useFxEnabled()

  function clearPageAndDetail() {
    setPage(1)
    setPageDirection(null)
    setExpandedId(null)
  }

  useEffect(() => {
    setSearch(initialQuery)
    clearPageAndDetail()
  }, [initialQuery, key])

  const selectedCategory = getCategory(category)
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return docs
      .filter(selectedCategory.match)
      .filter(doc => !risk || RISK[doc.riskLevel] >= risk)
      .filter(doc => !term || doc.searchableText.includes(term))
      .sort((left, right) => {
        const difference = new Date(left.publishDate).getTime() - new Date(right.publishDate).getTime()
        return sort === 'asc' ? difference : -difference
      })
  }, [search, selectedCategory, risk, sort])
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const results = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  function resetFilters() {
    setSearch('')
    setCategory('all')
    setRisk(0)
    setSort('desc')
    clearPageAndDetail()
    if (searchParams.has('search')) {
      const next = new URLSearchParams(searchParams)
      next.delete('search')
      setSearchParams(next, { replace: true })
    }
  }

  function changePage(next) {
    const target = Math.min(Math.max(next, 1), totalPages)
    if (target === currentPage) return
    setPageDirection(target > currentPage ? 'next' : 'previous')
    setPage(target)
    setExpandedId(null)
    document.getElementById('library-results')?.scrollIntoView({ block: 'start' })
  }

  return (
    <>
      <div className="page-container page-flow defense-library">
        <header className="page-heading library-heading stage-dark" data-entrance="board">
          <p className="page-overline" data-entrance="small">公开文献检索</p>
          <h1 data-entrance="title">合规文献资料库</h1>
          <p data-entrance="rise">检索公开政策、国际规则与企业披露，展开查看节选、合规分析与原文出处。</p>
        </header>

        <section className="library-controls surface" data-entrance="unroll" aria-label="筛选与排序">
          <label className="library-filter-search" data-entrance="slide">
            <span>搜索合规文本</span>
            <input className="control-input" type="search" value={search} placeholder="标题、关键词、地区或风险"
              onChange={event => { setSearch(event.target.value); clearPageAndDetail() }} />
          </label>
          <div className="library-filter-sort" data-entrance="drop">
            <span>发布日期</span>
            <GlideSelect ariaLabel="按发布日期排序" value={sort} options={SORT} onChange={value => { setSort(value); clearPageAndDetail() }}
              size="lg" radius={7} showTags={false} placement="bottom" menuWidth={145}
              popDuration={fx ? 180 : 0} glideDuration={fx ? 180 : 0}
              surfaceColor="#fefcf8" highlightColor="#eee1c9" textColor="#2c2416" accentColor="#745416" />
          </div>
          <div className="library-risk-control" data-entrance="unroll">
            <span>最低风险等级</span>
            <ElasticSlider
              value={risk} startingValue={0} maxValue={2} stepSize={1} isStepped
              onChange={value => { setRisk(value); clearPageAndDetail() }}
              ariaLabel="最低风险等级" formatValue={formatRisk}
              growOnHover={false} thickness={6} activeThickness={6} maxStretch={fx ? 9 : 0} bounce={0}
              leftIcon={null} rightIcon={null} thumb ticks valuePosition="top" intro={false}
              thumbColor="#fefcf8" rangeColor="#986237" trackColor="#d8c9b2" contentColor="#605343"
            />
          </div>
          <button type="button" className="button" data-entrance="small" onClick={resetFilters}>重置筛选</button>
        </section>

        <div className="defense-library-grid">
          <div id="classification" data-entrance="slide">
            <LibrarySidebar categories={libraryCategories} activeCategory={category} insight={libraryInsight}
              onSelectCategory={value => { setCategory(value); clearPageAndDetail() }} />
          </div>
          <section className="library-results" id="library-results" aria-label="合规文献列表">
            {pageDirection && <div className="library-page-ornament scene-art" aria-hidden="true"><div className="library-page-shift" data-direction={pageDirection} key={currentPage} /></div>}
            <p className="results-note" data-entrance="small" role="status">{selectedCategory.label} · 找到 <strong>{filtered.length}</strong> 篇，共 {docs.length} 篇</p>
            {results.length ? (
              <DocumentList
                key={results.map(doc => doc.id).join(',')} docs={results} expandedId={expandedId}
                onToggleDetail={id => setExpandedId(current => current === id ? null : id)} glare
              />
            ) : (
              <Fx desktopOnly className="library-empty" data-entrance="board">
                {({ active }) => (
                  <PixelCard enabled={active} variant="default" theme="light" colors="#bd914a,#ded0ad,#a4864b"
                    opacity={0.4} gap={9} glow={0} clickPulse={false} noFocus intro={false} radius={14}>
                    <div className="empty-results-content">
                      <h2>没有找到匹配文本</h2>
                      <p>换一个关键词，或清除分类和风险筛选。</p>
                      <button type="button" className="button" onClick={resetFilters}>查看全部资料</button>
                    </div>
                  </PixelCard>
                )}
              </Fx>
            )}
            <LibraryPagination currentPage={currentPage} totalPages={totalPages} onChange={changePage} />
          </section>
        </div>
        <span className="anchor-target" id="keyword-analysis" />
      </div>
      <LibraryFooter />
    </>
  )
}
