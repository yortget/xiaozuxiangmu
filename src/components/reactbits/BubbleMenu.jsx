// React Bits BubbleMenu-JS-CSS · See LICENSE.md and CATALOG.md.
// Keep the upstream staggered bubble/label entrance in an inline disclosure for prompt buttons.
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { easeMotion, motionEnter } from '../../lib/motion.js'
import './BubbleMenu.css'

export default function BubbleMenu({ items, enabled, onItemClick, disabled }) {
  const [open, setOpen] = useState(false)
  const listId = useId()
  const listRef = useRef(null)
  const toggleRef = useRef(null)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!open || !enabled || !list) return undefined
    const context = gsap.context(() => {
      const bubbles = Array.from(list.children)
      const labels = Array.from(list.querySelectorAll('.bubble-label'))
      gsap.timeline()
        .fromTo(bubbles, { scale: 0.92, opacity: 0.7 }, {
          scale: 1, opacity: 1, ease: easeMotion, duration: motionEnter / 1000, stagger: 0.018, clearProps: 'transform,opacity',
        })
        .fromTo(labels, { y: 5 }, { y: 0, ease: easeMotion, duration: motionEnter / 1000, clearProps: 'transform' }, 0)
    }, list)
    return () => context.revert()
  }, [open, enabled])

  function close() {
    setOpen(false)
    toggleRef.current?.focus()
  }

  return (
    <div className="bubble-menu" onKeyDown={event => { if (event.key === 'Escape' && open) close() }}>
      <button className="button" ref={toggleRef} type="button" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(value => !value)}>
        快捷提问 <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <ul className="bubble-menu__prompts" ref={listRef} id={listId} hidden={!open}>
        {items.map(label => (
          <li key={label}>
            <button className="button" type="button" disabled={disabled} onClick={() => { onItemClick(label); close() }}>
              <span className="bubble-label">{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
