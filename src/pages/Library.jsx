import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useCorpus } from '../state/CorpusContext.jsx'
import { useAuth } from '../state/AuthContext.jsx'
import { useDocumentSearch } from '../hooks/useDocumentSearch.js'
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
const RISK_LABELS = ['全部', '中及高', '仅高']
const formatRisk = value => RISK_LABELS[value]

export default function Library() {
  const { key } = useLocation()
  const navigate = useNavigate()
  const { libraryCategories, libraryInsight, getCategory, totalDocs, fromApi } = useCorpus()
  const { isAuthenticated, isFavorite, toggleFavorite } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('search') || ''
  const [search, setSearch] = useState(initialQuery)
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('desc')
  const [risk, setRisk] = useState(0)
  const [page, setPage] = useState(1)
  const [pageDirection, setPageDirection] = useState(null)
  const [expandedId, setExpandedId] = useState(null)
  const [notice, setNotice] = useState(null)
  const fx = useFxEnabled()

  const corpus = useCorpus()
  const result = useDocumentSearch({
    corpus,
    search,
    category,
    risk,
    sort,
    page,
    pageSize: PAGE_SIZE,
  })

  const selectedCategory = getCategory(category)
  const results = result.items
  const totalPages = result.totalPages
  const currentPage = result.page

  function clearPageAndDetail() {
    setPage(1)
    setPageDirection(null)
    setExpandedId(null)
  }

  useEffect(() => {
    setSearch(initialQuery)
    clearPageAndDetail()
  }, [initialQuery, key])

  useEffect(() => {
    if (!notice) return undefined
    const timer = setTimeout(() => setNotice(null), 3200)
    return () => clearTimeout(timer)
  }, [notice])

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

  async function handleFavorite(documentId) {
    if (!isAuthenticated) {
      setNotice('收藏需要登录账号，正在跳转到账户页…')
      navigate('/account?next=' + encodeURIComponent('/library'))
      return
    }
    try {
      const favorited = await toggleFavorite(documentId)
      setNotice(favorited ? '已加入我的收藏' : '已从收藏中移除')
    } catch (error) {
      setNotice(error?.message || '收藏失败，请稍后重试')
    }
  }

  const resultIds = useMemo(() => results.map(doc => doc.id).join(','), [results])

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
            <p className="results-note" data-entrance="small" role="status">
              {selectedCategory.label} · 找到 <strong>{result.total}</strong> 篇，共 {result.totalAll ?? totalDocs} 篇
              <span className={`data-source-chip${result.fromApi && fromApi ? '' : ' is-local'}`} title={result.error || (result.fromApi ? '检索结果来自后端 SQLite 数据库' : '后端不可用，已降级为内置语料')}>
                {result.loading ? '检索中…' : result.fromApi ? '数据库检索' : '离线快照'}
              </span>
            </p>
            {notice && <p className="library-notice" role="status">{notice}</p>}
            {results.length > 0 && (
              <DocumentList
                key={resultIds} docs={results} expandedId={expandedId}
                onToggleDetail={id => setExpandedId(current => current === id ? null : id)} glare
                isFavorite={isFavorite} onToggleFavorite={handleFavorite}
              />
            )}
            {results.length === 0 && !result.loading && (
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
