import { useMemo, useState } from 'react'
import '../../styles/chat-message.css'

function renderContent(raw) {
  if (!raw) return ''
  // 转义 HTML
  let text = raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  // 粗体 **text**
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  // 换行
  text = text.replace(/\n/g, '<br>')
  return text
}

function formatRelativeTime(timestamp) {
  if (!timestamp) return ''
  const diff = Date.now() - timestamp
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟前`
  return new Date(timestamp).toLocaleString('zh-CN')
}

export default function ChatMessage({ message, onRetry }) {
  const [expanded, setExpanded] = useState(false)
  const [openSources, setOpenSources] = useState({})

  const html = useMemo(() => renderContent(message.content), [message.content])
  const relativeTime = useMemo(() => formatRelativeTime(message.timestamp), [message.timestamp])

  const hasSources =
    message.sources && message.sources.length && !message.isStreaming && !message.error

  return (
    <div
      className={`chat-message role-${message.role}${message.isStreaming ? ' is-streaming' : ''}${
        message.error ? ' has-error' : ''
      }`}
    >
      {/* 头像 */}
      <div className="msg-avatar">
        {message.role === 'user' ? (
          <span className="avatar-user">你</span>
        ) : (
          <span className="avatar-ai">紫</span>
        )}
      </div>

      <div className="msg-body">
        {/* 内容 */}
        <div className="msg-content">
          <span dangerouslySetInnerHTML={{ __html: html }} />
          {message.isStreaming ? <span className="streaming-cursor">▊</span> : null}
        </div>

        {/* 错误 */}
        {message.error ? (
          <div className="msg-error">
            <p>{message.error}</p>
            <button type="button" onClick={onRetry}>
              重新发送
            </button>
          </div>
        ) : null}

        {/* 来源引用 */}
        {hasSources ? (
          <div className="msg-sources">
            <button className="sources-toggle" type="button" onClick={() => setExpanded((value) => !value)}>
              参考了 {message.sources.length} 篇文献
              <span className={`toggle-arrow${expanded ? ' open' : ''}`}>▾</span>
            </button>
            {expanded ? (
              <div className="sources-list">
                {message.sources.map(({ doc }) => (
                  <div
                    key={doc.id}
                    className={`source-item risk-${doc.riskLevel}`}
                    onClick={() =>
                      setOpenSources((state) => ({ ...state, [doc.id]: !state[doc.id] }))
                    }
                  >
                    <div className="source-header">
                      <span className="source-title">{doc.title}</span>
                      <span className="source-meta">
                        <span className="source-type">{doc.sourceType}</span>
                        <span className="source-risk">{doc.riskLevel}风险</span>
                      </span>
                    </div>
                    {openSources[doc.id] ? (
                      <div className="source-detail">
                        <p>{doc.summary}</p>
                        <p className="source-analysis">{doc.analysis}</p>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* 时间 */}
        <time className="msg-time">{relativeTime}</time>
      </div>
    </div>
  )
}
