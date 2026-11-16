import { createContext, useContext, useLayoutEffect, useRef } from 'react'

const EntranceContext = createContext(false)

export function useFirstEntrance() {
  return useContext(EntranceContext)
}

export default function RouteEntrance({ mode, children }) {
  const scope = useRef(null)
  const full = mode === 'full'

  useLayoutEffect(() => {
    if (!full || typeof IntersectionObserver === 'undefined') return
    const container = scope.current
    const targets = [...container.querySelectorAll('[data-entrance]')]
    const order = new Map(targets.map((target, index) => [target, index]))
    const observer = new IntersectionObserver(entries => {
      const batch = entries
        .filter(entry => entry.isIntersecting && entry.target.dataset.arrival === 'queued')
        .sort((a, b) => order.get(a.target) - order.get(b.target))
      const step = Math.min(110, 560 / Math.max(1, batch.length - 1))

      batch.forEach(({ target }, index) => {
        const delay = target.dataset.entranceDelay ?? (50 + index * step)
        target.style.setProperty('--entrance-delay', delay + 'ms')
        target.dataset.arrival = 'shown'
        observer.unobserve(target)
      })
    }, { rootMargin: '0px 0px -22px', threshold: 0 })

    function revealFocused(event) {
      if (!event.target.matches(':focus-visible')) return
      for (let target = event.target; target && target !== container; target = target.parentElement) {
        if (!order.has(target)) continue
        target.dataset.arrival = 'skipped'
        observer.unobserve(target)
      }
    }

    for (const target of targets) {
      if (target.dataset.arrival === 'shown' || target.dataset.arrival === 'skipped') continue
      target.dataset.arrival = 'queued'
      observer.observe(target)
    }
    container.addEventListener('focusin', revealFocused)
    return () => {
      observer.disconnect()
      container.removeEventListener('focusin', revealFocused)
    }
  }, [full])

  return (
    <EntranceContext.Provider value={full}>
      <div ref={scope} data-entrance-pass={full ? '' : undefined}
        className={mode === 'reduced' ? 'route-content route-content-reduced' : 'route-content'}>
        {children}
      </div>
    </EntranceContext.Provider>
  )
}
