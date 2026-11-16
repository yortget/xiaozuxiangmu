// React Bits ScrollExpand-JS-CSS · See LICENSE.md and CATALOG.md.
// Adapted from the upstream scroll progress and smoothstep renderer for a normal-flow frame.
import { useEffect, useRef } from 'react'
import './ScrollExpand.css'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const smoothstep = (lo, hi, value) => {
  const t = clamp((value - lo) / (hi - lo), 0, 1)
  return t * t * (3 - 2 * t)
}

export default function ScrollExpand({ enabled = true, children }) {
  const frameRef = useRef(null)
  useEffect(() => {
    const frame = frameRef.current
    if (!frame || !enabled) return undefined
    let raf = 0

    function applyProgress() {
      raf = 0
      const { top, height } = frame.parentElement.getBoundingClientRect()
      const range = Math.max(height, 1)
      const p = smoothstep(0, 1, (window.innerHeight - top) / range)
      frame.style.transform = 'scale(' + (0.93 + 0.07 * p) + ')'
      frame.style.opacity = String(0.88 + 0.12 * p)
    }

    function schedule() {
      if (!raf) raf = requestAnimationFrame(applyProgress)
    }

    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(raf)
      frame.style.removeProperty('transform')
      frame.style.removeProperty('opacity')
    }
  }, [enabled])

  return <div className="scroll-expand"><div ref={frameRef} className="scroll-expand__frame">{children}</div></div>
}
