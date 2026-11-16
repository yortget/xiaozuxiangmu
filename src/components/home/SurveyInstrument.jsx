import '../../styles/survey-art.css'

export default function SurveyInstrument() {
  return (
    <figure className="survey-art scene-art" aria-hidden="true">
      <div className="survey-field">
        <div className="survey-floor" />
        <div className="survey-scan" />
      </div>
      <div className="survey-machine">
        <div className="survey-dial">
          <i className="survey-ring survey-ring-outer" />
          <i className="survey-ring survey-ring-inner" />
          <i className="survey-ring survey-ring-cross" />
          <i className="survey-pin survey-pin-left" />
          <i className="survey-pin survey-pin-right" />
          <div className="survey-beacon">
            <i className="survey-face survey-face-left" />
            <i className="survey-face survey-face-right" />
            <i className="survey-face survey-face-base" />
            <i className="survey-spine" />
          </div>
        </div>
      </div>
      <figcaption><i />跨境测绘 · 空间示意</figcaption>
    </figure>
  )
}
