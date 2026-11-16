import AnimatedContent from './reactbits/AnimatedContent.jsx'
import { useFxEnabled } from './Fx.jsx'
import { easeMotion, motionEnter } from '../lib/motion.js'

export default function Reveal({ children, ...props }) {
  const enabled = useFxEnabled()
  return (
    <AnimatedContent
      enabled={enabled}
      trigger="scroll"
      duration={motionEnter / 1000}
      initialOpacity={0.86}
      distance={14}
      ease={easeMotion}
      {...props}
    >
      {children}
    </AnimatedContent>
  )
}
