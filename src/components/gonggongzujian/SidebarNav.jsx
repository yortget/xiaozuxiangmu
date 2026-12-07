import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import LineSidebar from '../reactbits/LineSidebar.jsx'
import { useFxEnabled, useFxSettings } from '../Fx.jsx'
import { useAuth } from '../../state/AuthContext.jsx'
import { useCorpus } from '../../state/CorpusContext.jsx'
import { API_BASE } from '../../lib/api.js'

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
    to: '/account',
    label: '账户',
    title: '账户',
    icon: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4.42 3.58-7 8-7s8 2.58 8 7" />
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
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const { desktop } = useFxSettings()
  const { user } = useAuth()
  const { fromApi, status, totalDocs } = useCorpus()
  const trackRef = useRef(null)
  const indicatorRef = useRef(null)
  const fx = useFxEnabled()
  const currentIndex = NAV_ITEMS.findIndex(item => item.to === location.pathname)

  const labels = NAV_ITEMS.map(item => item.label)

const ROLE_LABELS = { admin: '管理员', researcher: '合规研究员', viewer: '普通用户' }

  useEffect(() => setOpen(false), [location.key])

  useLayoutEffect(() => {
    const track = trackRef.current
    const indicator = indicatorRef.current
    function positionIndicator() {
      const row = track.querySelector('[aria-current="page"]')?.closest('.line-sidebar__item')
      if (!row || !row.offsetWidth) {
        indicator.removeAttribute('data-placed')
        return
      }

      const rail = track.getBoundingClientRect()
      const box = row.getBoundingClientRect()
      indicator.toggleAttribute('data-moving', indicator.hasAttribute('data-placed'))
      indicator.style.width = row.offsetWidth + 'px'
      indicator.style.height = row.offsetHeight + 'px'
      indicator.style.transform = `translate3d(${box.left - rail.left}px,${box.top - rail.top}px,0)`
      indicator.setAttribute('data-placed', '')
    }

    positionIndicator()
    const resize = new ResizeObserver(positionIndicator)
    resize.observe(track)
    return () => resize.disconnect()
  }, [currentIndex, open])

  function submitSearch(event) {
    event.preventDefault()
    const query = new FormData(event.currentTarget).get('query').trim()
    if (query) navigate('/library?search=' + encodeURIComponent(query))
  }

  const sourceLabel =
    status === 'loading' ? '正在读取数据…' : fromApi ? `后端接口 · ${totalDocs} 篇` : '内置语料（接口离线）'

  return (
    <header className='site-nav'>
      <NavLink className='site-brand' to='/' end>
        <img className='site-brand-mark' src={import.meta.env.BASE_URL + 'mineral-mark.webp'} alt='' width='40' height='40' />
        <span className='site-brand-copy'>三亚紫金矿业<small>跨境合规文本平台</small></span>
      </NavLink>
      <button className='button site-menu-button' type='button' aria-controls='site-menu' aria-expanded={open} onClick={() => setOpen(value => !value)}>菜单</button>
      <div id='site-menu' className={'site-nav-panel' + (open ? ' is-open' : '')} onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          event.currentTarget.parentElement.querySelector('.site-menu-button').focus()
        }
      }}>
        <div className='site-nav-track' ref={trackRef}>
          <span className='site-nav-indicator' ref={indicatorRef} aria-hidden='true' />
          <LineSidebar
            items={labels}
            currentIndex={currentIndex}
            enabled={desktop && fx}
            showIndex={false}
            markerLength={9}
            markerGap={4}
            maxShift={5}
            itemGap={4}
            accentColor='var(--color-gold-ink)'
            textColor='var(--color-muted)'
            markerColor='var(--color-gold)'
            renderItem={(label, index) => {
              const { to, icon } = NAV_ITEMS[index]
              return (
                <NavLink className='site-nav-link' to={to} end={to === '/'} style={{ '--nav-order': index }}>
                  <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.65' aria-hidden='true'>{icon}</svg>
                  {label}
                </NavLink>
              )
            }}
          />
        </div>
        <div className='site-nav-foot'>
          <NavLink className='nav-account' to='/account'>
            <span aria-hidden='true' className='nav-account-mark'>{user ? String(user.displayName || user.username).slice(0, 1) : '登'}</span>
            <span className='nav-account-copy'>
              {user ? (user.displayName || user.username) : '未登录 · 去登录'}
              <small>{user ? ROLE_LABELS[user.role] || user.role : '登录后可收藏文献'}</small>
            </span>
          </NavLink>
          <p className={`nav-source${fromApi ? ' is-live' : ''}`} title={`数据源接口：${API_BASE}`}>
            <span className={`api-dot ${status === 'loading' ? 'loading' : fromApi ? 'ok' : 'down'}`} aria-hidden='true' />
            {sourceLabel}
          </p>
          <form className='site-search' role='search' aria-label='全站检索' onSubmit={submitSearch}>
            <input type='search' name='query' aria-label='全站检索合规文本' placeholder='检索合规文本' />
            <button type='submit' className='button'>搜索</button>
          </form>
        </div>
      </div>
    </header>
  )
}
