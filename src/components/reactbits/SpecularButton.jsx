// React Bits SpecularButton-JS-CSS · See LICENSE.md and CATALOG.md.
// Local renderer for the same pointer-following specular highlight. The hero owns the WebGL context.
import './SpecularButton.css'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export default function SpecularButton({ as: Element = 'button', enabled = true, className = '', children, ...props }) {
  function follow(event) {
    const element = event.currentTarget
    const box = element.getBoundingClientRect()
    const x = clamp(event.clientX - box.left, 0, box.width)
    element.style.setProperty('--specular-x', x + 'px')
  }

  return (
    <Element
      className={'specular-button ' + className}
      onPointerMove={enabled ? follow : undefined}
      data-specular={enabled ? '' : undefined}
      {...props}
    >
      <span className="specular-button__shine" aria-hidden="true" />
      <span className="specular-button__label">{children}</span>
    </Element>
  )
}
