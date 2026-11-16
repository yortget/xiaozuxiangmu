import { useCallback, useEffect, useRef, useState } from 'react'
import { totalDocs } from '../lib/docs.js'
import { useChat } from '../hooks/useChat.js'
import { useRevealClass } from '../hooks/useReveal.js'
import SubpageBgVideo from '../components/gonggongzujian/SubpageBgVideo.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import ChatMessage from '../components/ask/ChatMessage.jsx'
import ChatInput from '../components/ask/ChatInput.jsx'
import SettingsDialog from '../components/ask/SettingsDialog.jsx'
import '../styles/ask-page.css'

const BG_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260525_052706_d2e390fd-1846-4fe7-a4d8-8d2f1c875358.mp4'

const SUGGESTED_QUESTIONS = [
  '海南自贸港对矿业企业有哪些税收优惠？',
  '跨境矿业投资需要关注哪些环保合规要求？',
  '紫金矿业在三亚的运营中心涉及哪些合规要点？',
  'CBAM碳边境调节机制对矿产品出口有什么影响？',
  '企业如何管理数据跨境传输的合规风险？',
  'AEO认证对矿业供应链有什么帮助？',
]

export default function Ask() {
  const rootRef = useRef(null)
  const messagesRef = useRef(null)
  const [showSettings, setShowSettings] = useState(false)

  const {
    messages,
    isLoading,
    apiKeyConfigured,
    sendMessage,
    clearChat,
    retryLast,
    refreshApiKey,
  } = useChat()

  // 自动滚到底部
  const lastContent = messages.length ? messages[messages.length - 1].content : ''
  useEffect(() => {
    const element = messagesRef.current
    if (element) element.scrollTop = element.scrollHeight
  }, [messages.length, lastContent])

  useRevealClass(rootRef, '.ask-page .ask-motion', {
    threshold: 0.08,
    rootMargin: '80px 0px 80px 0px',
  })

  const handleSend = useCallback(
    (text) => {
      sendMessage(text)
    },
    [sendMessage],
  )

  return (
    <main className="ask-page" ref={rootRef}>
      <SubpageBgVideo src={BG_VIDEO} />

      <div className="ask-shell">
        {/* 标题 */}
        <header className="ask-header ask-motion reveal-header">
          <div className="header-left">
            <h1>AI 合规问答</h1>
            <p>基于 {totalDocs} 篇合规文献，智能回答跨境矿业合规问题</p>
          </div>
          <div className="header-right">
            <button
              className="settings-btn"
              onClick={() => setShowSettings(true)}
              title="API 设置"
              type="button"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              {!apiKeyConfigured ? <span className="key-badge">!</span> : null}
            </button>
            {messages.length ? (
              <button className="clear-btn" onClick={clearChat} title="清空对话" type="button">
                清空
              </button>
            ) : null}
          </div>
        </header>

        {/* 消息区 */}
        <div ref={messagesRef} className="messages-area ask-motion reveal-messages">
          {/* 欢迎态 */}
          {messages.length === 0 ? (
            <div className="welcome-state">
              <div className="welcome-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="48" height="48">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  <circle cx="9" cy="10" r="1" fill="currentColor" />
                  <circle cx="13" cy="10" r="1" fill="currentColor" />
                  <circle cx="17" cy="10" r="1" fill="currentColor" />
                </svg>
              </div>
              <h2>跨境合规智能问答</h2>
              <p>
                基于平台内 {totalDocs} 篇合规文献，回答海南自贸港、跨境投资、国际规则、ESG 等问题。
              </p>

              {/* 未配置 Key */}
              {!apiKeyConfigured ? (
                <div className="key-prompt">
                  <p>请先配置 DeepSeek API Key 以启用 AI 问答</p>
                  <button onClick={() => setShowSettings(true)} type="button">
                    配置 API Key
                  </button>
                </div>
              ) : null}

              {/* 建议问题 */}
              {apiKeyConfigured ? (
                <div className="suggestions">
                  <h3>试试这些问题</h3>
                  <div className="suggestion-chips">
                    {SUGGESTED_QUESTIONS.map((question) => (
                      <button key={question} onClick={() => handleSend(question)} type="button">
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* 消息列表 */}
          {messages.length > 0 ? (
            <div className="messages-list">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} onRetry={retryLast} />
              ))}
            </div>
          ) : null}
        </div>

        {/* 输入区 */}
        <div className="input-area ask-motion reveal-input">
          {apiKeyConfigured ? (
            <ChatInput disabled={isLoading} onSend={handleSend} />
          ) : (
            <div className="no-key-bar">
              <p>请先配置 API Key 才能开始提问</p>
              <button onClick={() => setShowSettings(true)} type="button">
                配置
              </button>
            </div>
          )}
        </div>
      </div>

      <SettingsDialog
        open={showSettings}
        onClose={() => setShowSettings(false)}
        onSaved={refreshApiKey}
      />
      <LibraryFooter />
    </main>
  )
}
