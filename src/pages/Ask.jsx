
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { totalDocs } from '../lib/docs.js'
import { useChat } from '../hooks/useChat.js'
import { useFxEnabled } from '../components/Fx.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import ChatMessage from '../components/ask/ChatMessage.jsx'
import ChatInput from '../components/ask/ChatInput.jsx'
import SettingsDialog from '../components/ask/SettingsDialog.jsx'
import BubbleMenu from '../components/reactbits/BubbleMenu.jsx'
import IconGlyph from '../components/library/IconGlyph.jsx'
import '../styles/defense-ask.css'

const SUGGESTED_QUESTIONS = [
  '海南自贸港对矿业企业有哪些税收优惠？',
  '跨境矿业投资需要关注哪些环保合规要求？',
  '紫金矿业在三亚的运营中心涉及哪些合规要点？',
  'CBAM碳边境调节机制对矿产品出口有什么影响？',
  '企业如何管理数据跨境传输的合规风险？',
  'AEO认证对矿业供应链有什么帮助？',
]

export default function Ask() {
  const scrollRef = useRef(null)
  const followRef = useRef(true)
  const [showSettings, setShowSettings] = useState(false)
  const fx = useFxEnabled()
  const { messages, isLoading, apiKeyConfigured, sendMessage, clearChat, retryLast, refreshApiKey } = useChat()
  const lastContent = messages.at(-1)?.content

  useEffect(() => {
    const element = scrollRef.current
    if (element && followRef.current) element.scrollTop = element.scrollHeight
  }, [messages.length, lastContent])

  function send(text) {
    followRef.current = true
    sendMessage(text)
  }

  return (
    <>
      <div className="page-container page-flow defense-ask">
        <header className="page-heading ask-heading">
          <div>
            <p className="page-overline">合规文献检索与引用</p>
            <h1>AI 合规问答</h1>
            <p>基于 {totalDocs} 篇公开合规文献作答。展开引用，核对原文与分析。</p>
          </div>
          <div className="ask-actions">
            <button className="button" type="button" onClick={() => setShowSettings(true)}><IconGlyph name="settings" /> API 设置</button>
            {messages.length > 0 && <button className="button" type="button" onClick={clearChat}>清空对话</button>}
          </div>
        </header>
        <section className="ask-console surface" aria-label="合规问答工作区">
          {messages.length > 0 ? (
            <div className="chat-transcript" ref={scrollRef} onScroll={event => {
              const el = event.currentTarget
              followRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 56
            }}>
              {messages.map(message => <ChatMessage message={message} key={message.id} onRetry={retryLast} />)}
            </div>
          ) : (
            <div className="ask-welcome">
              <span className="seal-stamp gold" aria-hidden="true">问</span>
              <h2>{apiKeyConfigured ? '从一个合规问题开始' : '配置 DeepSeek 后开始提问'}</h2>
              <p>{apiKeyConfigured ? '可询问海南自贸港、跨境投资、国际规则或 ESG，参考文献会随回答呈现。' : '问答调用需要 API Key。公开文献与分析仍可直接浏览。'}</p>
              {!apiKeyConfigured && (
                <div className="ask-welcome-actions">
                  <button className="button button-primary" type="button" onClick={() => setShowSettings(true)}>配置 API Key</button>
                  <Link className="button" to="/library">浏览文本库</Link>
                </div>
              )}
            </div>
          )}
          {apiKeyConfigured && (
            <div className="ask-command">
              <BubbleMenu items={SUGGESTED_QUESTIONS} enabled={fx} onItemClick={send} disabled={isLoading} />
              <ChatInput disabled={isLoading} onSend={send} />
            </div>
          )}
        </section>
      </div>
      {showSettings && <SettingsDialog onClose={() => setShowSettings(false)} onSaved={refreshApiKey} />}
      <LibraryFooter />
    </>
  )
}
