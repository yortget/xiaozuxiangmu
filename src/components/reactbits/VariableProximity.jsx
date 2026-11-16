// React Bits VariableProximity-JS-CSS · See LICENSE.md and CATALOG.md.
// The upstream distance/falloff model drives whole-word scale in fixed slots rather than changing glyph widths.
import { useEffect, useRef } from 'react'
import './VariableProximity.css'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
function proximityFalloff(distance, radius) {
  const t = 1 - clamp(distance / radius, 0, 1)
  return t * t * (3 - 2 * t)
}

export default function VariableProximity({ enabled, radius = 100, children }) {
  const rootRef = useRef(null)
  useEffect(() => {
    const root = rootRef.current
    if (!root || !enabled) return undefined
    let frame = 0
    let position
    let slots = []
    let changed = []

    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      position = undefined
      for (const label of changed) label.style.removeProperty('--proximity-scale')
      changed = []
    }

    function measure() {
      slots = [...root.querySelectorAll('[data-proximity-word]')].map(label => {
        const box = label.parentElement.getBoundingClientRect()
        return { label, x: box.x + box.width / 2, y: box.y + box.height / 2 }
      })
    }

    function draw() {
      frame = 0
      if (!position) return
      const next = []
      const { x, y } = position
      for (const slot of slots) {
        const level = proximityFalloff(Math.hypot(x - slot.x, y - slot.y), radius)
        if (level > 0) {
          slot.label.style.setProperty('--proximity-scale', String(1 + 0.13 * level))
          next.push(slot.label)
        }
      }
      for (const label of changed) {
        if (!next.includes(label)) label.style.removeProperty('--proximity-scale')
      }
      changed = next
    }

    function move(event) {
      if (!position) measure()
      position = { x: event.clientX, y: event.clientY }
      if (!frame) frame = requestAnimationFrame(draw)
    }

    root.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', reset)
    window.addEventListener('scroll', reset, { passive: true, capture: true })
    window.addEventListener('resize', reset)
    return () => {
      reset()
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', reset)
      window.removeEventListener('scroll', reset, true)
      window.removeEventListener('resize', reset)
    }
  }, [enabled, radius])

  return <div className="variable-proximity" ref={rootRef}>{children}</div>
}
