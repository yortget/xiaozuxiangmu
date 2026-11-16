
import { Suspense, lazy, useEffect, useState } from 'react'
import { Fx } from '../Fx.jsx'
import { motionEnter } from '../../lib/motion.js'

const Topography = lazy(() => import('../reactbits/Topography.jsx'))

export default function Terrain() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), motionEnter)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Fx desktopOnly className="terrain" aria-hidden="true">
      {({ active }) => (
        <>
          <div className="terrain-poster" />
          {active && ready && (
            <Suspense fallback={null}>
              <Topography
                className="terrain-live"
                color="#9a6d1d"
                lineCount={28}
                lineWidth={1.05}
                tilt={39}
                elevation={1.25}
                scale={1.25}
                detail={0.42}
                depthOfField={0}
                speed={0.055}
                morph={0}
                glow={0.13}
                fog={0.16}
                brightness={0.92}
                opacity={0.92}
                mouseStrength={0.3}
                mouseRadius={1.1}
                clickEffect="none"
                lightMode
                dpr={1}
              />
            </Suspense>
          )}
          <div className="terrain-reticle" />
        </>
      )}
    </Fx>
  )
}
