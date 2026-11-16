import '../../styles/subpage-bg-video.css'

export default function SubpageBgVideo({ src }) {
  return (
    <div className="subpage-bg-video" aria-hidden="true">
      <video className="video-element" autoPlay loop muted playsInline src={src} />
      <div className="video-overlay" />
    </div>
  )
}
