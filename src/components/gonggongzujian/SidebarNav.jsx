import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import '../../styles/sidebar-nav.css'

const NAV_ITEMS = [
  {
    to: '/',
    label: '首页',
    title: '首页',
    icon: (
      <>
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </>
    ),
  },
  {
    to: '/library',
    label: '文本库',
    title: '文本库',
    icon: (
      <>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </>
    ),
  },
  {
    to: '/keywords',
    label: '关键词',
    title: '关键词',
    icon: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </>
    ),
  },
  {
    to: '/analysis',
    label: '分析',
    title: '分析',
    icon: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
  },
  {
    to: '/map',
    label: '合规地图',
    title: '合规地图',
    icon: (
      <>
        <circle cx="12" cy="10" r="4" />
        <path d="M12 2C7.58 2 4 5.58 4 10c0 5.6 7 11 8 11s8-5.4 8-11c0-4.42-3.58-8-8-8z" />
      </>
    ),
  },
  {
    to: '/ask',
    label: 'AI问答',
    title: 'AI问答',
    icon: (
      <>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <circle cx="9" cy="10" r="1" fill="currentColor" />
        <circle cx="13" cy="10" r="1" fill="currentColor" />
        <circle cx="17" cy="10" r="1" fill="currentColor" />
      </>
    ),
  },
  {
    to: '/about',
    label: '关于',
    title: '关于',
    icon: (
      <>
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </>
    ),
  },
]

export default function SidebarNav() {
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputRef = useRef(null)

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  function closeSearch() {
    setSearchOpen(false)
    setSearchQuery('')
  }

  function toggleSearch() {
    if (searchOpen) {
      closeSearch()
      return
    }
    setSearchOpen(true)
  }

  function onSearchBlur() {
    if (!searchQuery.trim()) closeSearch()
  }

  function doSearch(event) {
    event.preventDefault()
    const query = searchQuery.trim()
    if (!query) return
    closeSearch()
    navigate({ pathname: '/library', search: `?search=${encodeURIComponent(query)}` })
  }

  return (
    <nav
      className={`sidebar${expanded ? ' is-expanded' : ''}`}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div className="sidebar-inner">
        <NavLink className="sidebar-brand" to="/">
          <span className="brand-icon">紫</span>
          <span className="brand-text">
            紫金矿业
            <br />
            合规平台
          </span>
        </NavLink>

        <div className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}
              title={item.title}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                {item.icon}
              </svg>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className={`search-area${searchOpen ? ' is-active' : ''}`}>
            <form className="search-form" onSubmit={doSearch}>
              <input
                ref={searchInputRef}
                type="search"
                className="search-input"
                placeholder="搜索合规文本…"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onBlur={onSearchBlur}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') closeSearch()
                }}
              />
            </form>
            <button type="button" className="nav-item" title="搜索" onClick={toggleSearch}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span>搜索</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
