import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { docs, getCategory, libraryCategories, libraryInsight } from '../lib/docs.js'
import { useRevealClass } from '../hooks/useReveal.js'
import SubpageBgVideo from '../components/gonggongzujian/SubpageBgVideo.jsx'
import LibrarySidebar from '../components/library/LibrarySidebar.jsx'
import LibraryToolbar from '../components/library/LibraryToolbar.jsx'
import LibraryCard from '../components/library/LibraryCard.jsx'
import LibraryPagination from '../components/library/LibraryPagination.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import '../styles/library-page.css'

const PAGE_SIZE = 3
const BG_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260325_094440_a3592600-bd1e-49e5-9bce-a73662061d83.mp4'

export default function Library() {
  const [searchParams] = useSearchParams()
  const querySearch = searchParams.get('search') || ''

  const [search, setSearch] = useState(querySearch)
  const [activeCategory, setActiveCategory] = useState('all')
  const [sortOrder, setSortOrder] = useState('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [expandedId, setExpandedId] = useState(null)
  const rootRef = useRef(null)

  // 侧边栏搜索框跳转时同步 URL 查询参数
  useEffect(() => {
    setSearch(querySearch)
    setCurrentPage(1)
    setExpandedId(null)
  }, [querySearch])

  const activeCategoryConfig = getCategory(activeCategory)

  const filteredDocs = useMemo(() => {
    const query = search.trim().toLowerCase()
    return docs
      .filter((doc) => activeCategoryConfig.match(doc))
      .filter((doc) => !query || doc.searchableText.includes(query))
      .sort((left, right) => {
        const leftTime = new Date(left.publishDate).getTime()
        const rightTime = new Date(right.publishDate).getTime()
        return sortOrder === 'desc' ? rightTime - leftTime : leftTime - rightTime
      })
  }, [search, activeCategoryConfig, sortOrder])

  const totalPages = Math.max(1, Math.ceil(filteredDocs.length / PAGE_SIZE))

  const pagedDocs = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredDocs.slice(start, start + PAGE_SIZE)
  }, [filteredDocs, currentPage])

  const listMotionKey = [activeCategory, sortOrder, currentPage, search.trim()].join('|')

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages)
  }, [currentPage, totalPages])

  useRevealClass(rootRef, '.library-page .library-motion', {
    threshold: 0.12,
    rootMargin: '80px 0px 80px 0px',
    deps: [listMotionKey, pagedDocs.length],
  })

  function selectCategory(categoryKey) {
    setActiveCategory(categoryKey)
    setCurrentPage(1)
    setExpandedId(null)
  }

  function toggleSort() {
    setSortOrder((value) => (value === 'desc' ? 'asc' : 'desc'))
    setCurrentPage(1)
    setExpandedId(null)
  }

  function resetFilters() {
    setActiveCategory('all')
    setSearch('')
    setCurrentPage(1)
    setExpandedId(null)
  }

  function handleSearchInput(event) {
    setSearch(event.target.value)
    setCurrentPage(1)
    setExpandedId(null)
  }

  function setPage(page) {
    setCurrentPage(Math.min(Math.max(page, 1), totalPages))
    setExpandedId(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function toggleDetail(id) {
    setExpandedId((value) => (value === id ? null : id))
  }

  return (
    <main className="library-page" ref={rootRef}>
      <SubpageBgVideo src={BG_VIDEO} />

      <section className="library-shell">
        <LibrarySidebar
          className="library-motion reveal-sidebar"
          categories={libraryCategories}
          activeCategory={activeCategory}
          insight={libraryInsight}
          onSelectCategory={selectCategory}
        />

        <section className="library-content library-motion reveal-content" aria-label="合规文献列表">
          <LibraryToolbar
            className="library-motion reveal-toolbar"
            total={docs.length}
            filteredTotal={filteredDocs.length}
            activeLabel={activeCategoryConfig.label}
            sortOrder={sortOrder}
            onReset={resetFilters}
            onToggleSort={toggleSort}
          />

          <label className="mobile-search library-motion reveal-mobile-search">
            <span>搜索合规文本</span>
            <input
              type="search"
              placeholder="搜索标题、关键词、地区或风险..."
              value={search}
              onChange={handleSearchInput}
            />
          </label>

          {pagedDocs.length ? (
            <div className="document-list" key={`list-${listMotionKey}`}>
              {pagedDocs.map((doc, index) => (
                <div
                  key={doc.id}
                  className="document-motion-item library-motion reveal-document"
                  style={{ '--library-delay': `${Math.min(index * 92, 260)}ms` }}
                >
                  <LibraryCard
                    doc={doc}
                    expanded={expandedId === doc.id}
                    onToggleDetail={toggleDetail}
                  />
                </div>
              ))}
            </div>
          ) : (
            <section className="empty-state library-motion reveal-document" key={`empty-${listMotionKey}`}>
              <h2>没有找到匹配文本</h2>
              <p>可以换一个关键词，或者点击 Filter 回到全部资料。</p>
              <button type="button" onClick={resetFilters}>
                查看全部资料
              </button>
            </section>
          )}

          <LibraryPagination
            className="library-motion reveal-pagination"
            currentPage={currentPage}
            totalPages={totalPages}
            onChange={setPage}
          />
        </section>
      </section>

      <span id="classification" className="anchor-target" />
      <span id="keyword-analysis" className="anchor-target" />
      <LibraryFooter />
    </main>
  )
}
