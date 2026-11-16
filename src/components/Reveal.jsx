
import AnimatedContent from './reactbits/AnimatedContent.jsx'
import { useFxEnabled } from './Fx.jsx'
import { easeMotion, motionEnter, motionRoute } from '../lib/motion.js'

export default function Reveal({ children, route = false, ...props }) {
  const enabled = useFxEnabled()
  return (
    <AnimatedContent
      enabled={enabled}
      trigger={route ? 'mount' : 'scroll'}
      duration={(route ? motionRoute : motionEnter) / 1000}
      initialOpacity={route ? 0.93 : 0.75}
      distance={route ? 5 : 14}
      ease={easeMotion}
      {...props}
    >
      {children}
    </AnimatedContent>
  )
}
