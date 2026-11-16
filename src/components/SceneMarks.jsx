import { useFxEnabled } from './Fx.jsx'
import FlipCard from './reactbits/FlipCard.jsx'
import PixelTransition from './reactbits/PixelTransition.jsx'

export function SceneFlip({ turned, front, back, width = 90, height = 48 }) {
  const enabled = useFxEnabled()
  const frontFace = <span className="scene-flip-face">{front}</span>
  const backFace = <span className="scene-flip-face is-reverse">{back}</span>
  return (
    <div className="scene-flip scene-art" style={{ width, height }} aria-hidden="true" inert>
      {enabled ? (
        <FlipCard flipped={turned} front={frontFace} back={backFace} width={width} height={height}
          radius={6} tilt={false} glare={false} shadow={false} flipOnClick={false} draggable={false} />
      ) : turned ? backFace : frontFace}
    </div>
  )
}

export function ScenePixel({ active }) {
  const enabled = useFxEnabled()
  const cold = <span className="scene-pixel-fill">·</span>
  const hot = <span className="scene-pixel-fill is-active">✓</span>
  return (
    <div className="scene-pixel scene-art" aria-hidden="true" inert>
      {enabled ? (
        <PixelTransition firstContent={cold} secondContent={hot} active={active} gridSize={5}
          animationStepDuration={0.24} pixelColor="#d69b6d" aspectRatio="1 / 1" fps={30} />
      ) : active ? hot : cold}
    </div>
  )
}
