import { useEffect, useRef, useState } from 'react'
import { useFxSettings, useInViewport } from '../Fx.jsx'
import { useFirstEntrance } from '../RouteEntrance.jsx'
import '../../styles/survey-art.css'
import '../../styles/survey-orbits.css'

const tailOpacity = [.68, .52, .37, .24, .13, .06]
const tickOpacity = [.89, .73, .54, .31, .14]

function SurveyOrbit() {
  return (
    <>
      <div className="survey-wheel">
        {tailOpacity.map((opacity, index) => (
          <span className="survey-orbit-slot" key={index} style={{ '--trail-step': index + 1 }}>
            <i className="survey-tail" style={{ opacity, '--trail-size': 5.6 - index * .52 + 'px' }} />
          </span>
        ))}
        <span className="survey-orbit-slot survey-orbit-tip">
          <i className="survey-head" />
          <i className="survey-head-flare" />
        </span>
      </div>
      <div className="survey-tick-wheel">
        {tickOpacity.map((opacity, index) => (
          <span className="survey-orbit-slot" key={index} style={{ '--trail-step': index }}>
            <i className="survey-lit-tick" style={{ opacity }} />
          </span>
        ))}
      </div>
    </>
  )
}

function SurveyRing({ variant, light, onAnimationEnd }) {
  return (
    <div className={'survey-ring survey-ring-' + variant} onAnimationEnd={onAnimationEnd}>
      <i className="survey-ring-charge" />
      {light && <SurveyOrbit />}
    </div>
  )
}

export default function SurveyInstrument() {
  const figure = useRef(null)
  const firstEntrance = useFirstEntrance()
  const { enabled, foreground } = useFxSettings()
  const visible = useInViewport(figure)
  const [finished, setFinished] = useState(false)
  const [started, setStarted] = useState(false)
  const assembled = !firstEntrance || finished
  const playing = enabled && foreground && visible && assembled

  useEffect(() => {
    if (!firstEntrance || finished) return
    const stage = figure.current.closest('[data-entrance]')
    function checkSkipped() {
      if (stage?.dataset.arrival === 'skipped' || typeof IntersectionObserver === 'undefined') setFinished(true)
    }
    checkSkipped()
    if (!stage) return
    const observer = new MutationObserver(checkSkipped)
    observer.observe(stage, { attributes: true, attributeFilter: ['data-arrival'] })
    return () => observer.disconnect()
  }, [firstEntrance, finished])

  useEffect(() => {
    if (playing) setStarted(true)
  }, [playing])

  return (
    <figure ref={figure} className="survey-art scene-art" aria-hidden="true"
      data-orbits-assembled={assembled ? '' : undefined}
      data-orbits-active={started && enabled ? '' : undefined}
      data-orbits-playing={playing ? '' : undefined}>
      <div className="survey-field">
        <div className="survey-floor">
          <i className="survey-ripple" />
          <i className="survey-ripple survey-ripple-late" />
        </div>
        <div className="survey-scan" />
      </div>
      <div className="survey-machine">
        <div className="survey-dial">
          <SurveyRing variant="outer" light />
          <SurveyRing variant="inner" light />
          <SurveyRing variant="cross" onAnimationEnd={event => {
            if (event.animationName === 'survey-rim-lock') setFinished(true)
          }} />
          <div className="survey-beacon">
            <div className="survey-beacon-body">
              <i className="survey-face survey-face-left" />
              <i className="survey-face survey-face-right" />
              <i className="survey-face survey-face-base" />
              <i className="survey-spine" />
              <div className="survey-edge-track"><i className="survey-edge-light" /></div>
            </div>
          </div>
        </div>
      </div>
      <figcaption><i />跨境测绘 · 空间示意</figcaption>
    </figure>
  )
}
