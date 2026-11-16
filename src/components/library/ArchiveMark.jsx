import { useFxEnabled } from '../Fx.jsx'
import TiltedCard from '../reactbits/TiltedCard.jsx'

export default function ArchiveMark({ title, short, turned }) {
  const enabled = useFxEnabled()
  const front = <div className="archive-mark-face"><strong>{title}</strong></div>
  const back = <div className="archive-mark-face is-open"><strong>{short}</strong></div>
  return (
    <div className="archive-mark scene-art" aria-hidden="true" inert>
      {enabled ? (
        <TiltedCard containerWidth="100%" containerHeight="100%" imageWidth="100%" imageHeight="100%"
          backContent={back} flipped={turned} flipOnClick={false} showTooltip={false}
          intro={false} radius={8} rotateAmplitude={24} gyroscope={false} shadow={0} glare={0.2} floating={false}>
          {front}
        </TiltedCard>
      ) : turned ? back : front}
    </div>
  )
}
