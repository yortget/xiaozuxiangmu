import { Suspense, lazy } from 'react'
import { Fx } from '../Fx.jsx'
import { useFirstEntrance } from '../RouteEntrance.jsx'

const Topography = lazy(() => import('../reactbits/Topography.jsx'))

export default function Terrain() {
  const firstEntrance = useFirstEntrance()
  return (
    <Fx desktopOnly className="terrain" aria-hidden="true">
      {({ active }) => (
        <>
          <div className="terrain-poster" />
          {active && firstEntrance && (
            <Suspense fallback={null}>
              <Topography
                className="terrain-live"
                color="#9a6d1d"
                lineCount={19}
                lineWidth={1.05}
                tilt={39}
                elevation={1.25}
                scale={1.25}
                detail={0.42}
                depthOfField={0}
                speed={0.035}
                morph={0}
                glow={0.13}
                fog={0.16}
                brightness={0.92}
                opacity={0.92}
                mouseStrength={0.3}
                mouseRadius={1.1}
                clickEffect="none"
                lightMode
                dpr={0.75}
              />
            </Suspense>
          )}
          <div className="terrain-reticle" />
        </>
      )}
    </Fx>
  )
}
