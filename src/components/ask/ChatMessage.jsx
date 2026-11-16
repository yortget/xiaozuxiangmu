import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { useFxEnabled } from '../Fx.jsx'
import { SceneFlip } from '../SceneMarks.jsx'
import BorderGlow from '../reactbits/BorderGlow.jsx'
import DecryptedText from '../reactbits/DecryptedText.jsx'

function MessageText({ content }) {
  const lines = content.split('\n')
  return lines.map((line, index) => (
    <p key={index}>{line.split(/(\*\*.+?\*\*)/).map((part, n) => (
      part.startsWith('**') && part.endsWith('**') ? <strong key={n}>{part.slice(2, -2)}</strong> : part
    ))}</p>
  ))
}

function Announcement({ message }) {
  const segments = message.content.split(/(?<=[。！？\n])/)
  const spoken = message.isStreaming && !/[。！？\n]$/.test(message.content) ? segments.slice(0, -1) : segments
  return <div className="sr-only" aria-live="polite" aria-relevant="additions">{spoken.filter(Boolean).map((segment, i) => <p key={i}>{segment}</p>)}</div>
}

function Citation({ doc }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const fx = useFxEnabled()
  return (
    <BorderGlow enabled={fx} className="citation-glow" backgroundColor="#faf6ef" glowRadius={11} glowIntensity={0.33} borderRadius={8} fillOpacity={0.09} colors={['#a17b26', '#2d6b5e', '#b84040']}>
      <button className="citation-toggle" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}>
        <span>{doc.title}</span><small>{doc.sourceType} · {doc.riskLevel}风险</small>
      </button>
      <div id={id} className="citation-detail" hidden={!open}>
        <p>{doc.summary}</p>
        <p>{doc.analysis}</p>
        <Link to={'/library?search=' + encodeURIComponent(doc.title)}>在文本库查证</Link>
      </div>
    </BorderGlow>
  )
}

export default function ChatMessage({ message, onRetry }) {
  const { role, content, error, isStreaming, sources } = message
  const fx = useFxEnabled()
  const [open, setOpen] = useState(false)
  const citationId = useId()

  return (
    <article className={'defense-message message-' + role} aria-label={role === 'user' ? '你的提问' : '合规助手回答'}>
      <div className="message-meta"><span aria-hidden="true">{role === 'user' ? '你' : '紫'}</span>{role === 'user' ? '你的提问' : '合规助手'}</div>
      {content && <div className="message-text"><MessageText content={content} /></div>}
      {role === 'assistant' && <Announcement message={message} />}
      {isStreaming && (
        <div className="stream-state" role="status">
          {content ? '正在生成回答…' : fx ? (
            <>
              <span className="sr-only">正在等待回答</span>
              <span aria-hidden="true"><DecryptedText text="正在等待回答" animateOn="view" sequential speed={92} useOriginalCharsOnly /></span>
            </>
          ) : '正在等待回答'}
        </div>
      )}
      {error && (
        <div className="message-error" role="alert">
          <p>{error}</p><button className="button" type="button" onClick={onRetry}>重新发送</button>
        </div>
      )}
      {Boolean(sources?.length) && !isStreaming && !error && (
        <div className="answer-sources">
          <div className="citation-controls">
            <SceneFlip turned={open} front="引文" back="来源" width={58} height={34} />
            <button className="button" type="button" aria-expanded={open} aria-controls={citationId} onClick={() => setOpen(value => !value)}>
              参考了 {sources.length} 篇文献 <span aria-hidden="true">{open ? '↑' : '↓'}</span>
            </button>
          </div>
          <ul id={citationId} className="citation-list" hidden={!open}>
            {sources.map(({ doc }) => <li key={doc.id}><Citation doc={doc} /></li>)}
          </ul>
        </div>
      )}
    </article>
  )
}
