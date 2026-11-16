
import { createContext, useContext, useEffect, useRef, useState } from 'react'

const MotionContext = createContext(null)
const preferenceKey = 'compliance-motion'

function getPreference() {
  try {
    return localStorage.getItem(preferenceKey) !== 'off'
  } catch {
    return true
  }
}

function useMedia(query) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const media = matchMedia(query)
    const update = () => setMatches(media.matches)
    media.addEventListener('change', update)
    update()
    return () => media.removeEventListener('change', update)
  }, [query])
  return matches
}

export function FxProvider({ children }) {
  const [preference, setPreference] = useState(getPreference)
  const [foreground, setForeground] = useState(() => !document.hidden)
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const desktop = useMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)')
  const enabled = preference && !reduced

  useEffect(() => {
    const update = () => setForeground(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.motion = enabled && foreground ? 'on' : 'off'
  }, [enabled, foreground])

  function toggle() {
    const next = !preference
    setPreference(next)
    try {
      localStorage.setItem(preferenceKey, next ? 'on' : 'off')
    } catch {
      // The current tab can still honor the setting when storage is unavailable.
    }
  }

  return (
    <MotionContext.Provider value={{ enabled, foreground, desktop, reduced, toggle }}>
      {children}
    </MotionContext.Provider>
  )
}

export function useFxSettings() {
  return useContext(MotionContext)
}

export function useFxEnabled() {
  const { enabled, foreground } = useFxSettings()
  return enabled && foreground
}

export function useInViewport(ref, rootMargin = '0px') {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, rootMargin])
  return visible
}

export function Fx({ as: Element = 'div', desktopOnly = false, className, children, ...props }) {
  const ref = useRef(null)
  const { desktop, enabled, foreground } = useFxSettings()
  const visible = useInViewport(ref)
  const eligible = enabled && (!desktopOnly || desktop)

  return (
    <Element ref={ref} className={className} {...props}>
      {children({ active: eligible && foreground && visible, eligible, visible })}
    </Element>
  )
}
