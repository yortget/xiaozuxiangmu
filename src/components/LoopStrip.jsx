
import { Suspense, lazy, useMemo } from 'react'
import { Fx } from './Fx.jsx'

const LogoLoop = lazy(() => import('./reactbits/LogoLoop.jsx'))

export default function LoopStrip({ label, items }) {
  const logos = useMemo(() => items.map(name => ({ node: <span className="source-chip">{name}</span>, title: name })), [items])
  const list = <ul className="source-static" aria-label={label}>{items.map(name => <li className="source-chip" key={name}>{name}</li>)}</ul>
  if (!items.length) return null
  return (
    <Fx desktopOnly className="source-strip">
      {({ active }) => (
        <>
          {active ? (
            <>
              <div className="sr-only">{list}</div>
              <div aria-hidden="true">
                <Suspense fallback={list}>
                  <LogoLoop logos={logos} ariaLabel={label} speed={38} hoverSpeed={0} fadeOut={false} intro={false} draggable={false} gap={10} logoHeight={31} />
                </Suspense>
              </div>
            </>
          ) : list}
        </>
      )}
    </Fx>
  )
}
