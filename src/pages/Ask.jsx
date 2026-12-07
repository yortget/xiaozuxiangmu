import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCorpus } from '../state/CorpusContext.jsx'
import { useChat } from '../hooks/useChat.js'
import { useFxEnabled } from '../components/Fx.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import ChatMessage from '../components/ask/ChatMessage.jsx'
import ChatInput from '../components/ask/ChatInput.jsx'
import SettingsDialog from '../components/ask/SettingsDialog.jsx'
import RotatingText from '../components/reactbits/RotatingText.jsx'
import BubbleMenu from '../components/reactbits/BubbleMenu.jsx'
import IconGlyph from '../components/library/IconGlyph.jsx'
import { motionEase, motionHover } from '../lib/motion.js'
import '../styles/defense-ask.css'

const SUGGESTED_QUESTIONS = [
  '海南自贸港对矿业企业有哪些税收优惠？',
  '跨境矿业投资需要关注哪些环保合规要求？',
  '紫金矿业在三亚的运营中心涉及哪些合规要点？',
  'CBAM碳边境调节机制对矿产品出口有什么影响？',
  '企业如何管理数据跨境传输的合规风险？',
  'AEO认证对矿业供应链有什么帮助？',
]

const states = ['可以提问', '检索文献', '生成回答', '回答完成', '回答中断']

function RequestState({ index }) {
  const visualRef = useRef(null)
  const fx = useFxEnabled()
  useEffect(() => { visualRef.current?.jumpTo(index) }, [index, fx])
  return (
    <div className="request-state" role="status">
      <i aria-hidden="true" />
      {fx ? (
        <>
          <span className="sr-only">{states[index]}</span>
          <span className="request-state-visual" aria-hidden="true">
            <RotatingText ref={visualRef} texts={states} auto={false} loop={false} blur={0} splitBy="words"
              animatePresenceMode="sync" transition={{ type: 'tween', duration: motionHover / 1000, ease: motionEase }} />
          </span>
        </>
      ) : states[index]}
    </div>
  )
}

export default function Ask() {
  const scrollRef = useRef(null)
  const followRef = useRef(true)
  const [showSettings, setShowSettings] = useState(false)
  const [sequence, setSequence] = useState(0)
  const fx = useFxEnabled()
  const { totalDocs } = useCorpus()
  const { messages, isLoading, apiKeyConfigured, capabilities, sendMessage, clearChat, retryLast, refreshApiKey } = useChat()
  const last = messages.at(-1)
  const lastContent = last?.content
  const stage = !last ? 0 : last.error ? 4 : last.isStreaming ? (lastContent ? 2 : 1) : 3
  const serverKey = Boolean(capabilities?.serverKeyConfigured)

  useEffect(() => {
    const element = scrollRef.current
    if (element && followRef.current) element.scrollTop = element.scrollHeight
  }, [messages.length, lastContent])

  function send(text) {
    if (isLoading || !text.trim()) return
    followRef.current = true
    setSequence(value => value + 1)
    sendMessage(text)
  }

  return (
    <>
      <div className="page-container page-flow defense-ask">
        <header className="page-heading ask-heading">
          <div>
            <p className="page-overline" data-entrance="small">合规文献检索与引用</p>
            <h1 data-entrance="title">AI 合规问答</h1>
            <p data-entrance="rise">
              基于 {totalDocs} 篇公开合规文献作答，检索在 Node.js 后端完成，回答会附上命中的原文依据。
            </p>
          </div>
          <div className="ask-actions" data-entrance="drop">
            <button className="button" type="button" onClick={() => setShowSettings(true)}><IconGlyph name="settings" /> 问答设置</button>
            {messages.length > 0 && <button className="button" type="button" onClick={() => { clearChat(); setSequence(0) }}>清空对话</button>}
          </div>
        </header>
        <section className="ask-console surface" data-entrance="unroll" aria-label="合规问答工作区">
          <header className="ask-console-header stage-dark" data-entrance="slide">
            <h2>文献问答</h2>
            {apiKeyConfigured ? <RequestState index={stage} /> : <span className="request-state">等候 API 配置</span>}
          </header>
          {sequence > 0 && <div className="ask-submit-beam scene-art" key={sequence} aria-hidden="true"><span /></div>}
          {messages.length > 0 ? (
            <div className="chat-transcript" ref={scrollRef} onScroll={event => {
              const el = event.currentTarget
              followRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 56
            }}>
              {messages.map(message => <ChatMessage message={message} key={message.id} onRetry={() => { setSequence(value => value + 1); retryLast() }} />)}
            </div>
          ) : (
            <div className="ask-welcome">
              <span className="seal-stamp gold" data-entrance="small" aria-hidden="true">问</span>
              <h2 data-entrance="title">{apiKeyConfigured ? '从一个合规问题开始' : '配置 DeepSeek 后开始提问'}</h2>
              <p data-entrance="rise">
                {apiKeyConfigured
                  ? `后端会先在数据库中检索最相关的 ${capabilities?.maxSources || 5} 篇文献，再把问题与依据一起交给模型。`
                  : '问答需要 DeepSeek API Key。公开文献、关键词与图表仍可直接浏览。'}
              </p>
              {!apiKeyConfigured && (
                <div className="ask-welcome-actions" data-entrance="drop">
                  <button className="button button-primary" type="button" onClick={() => setShowSettings(true)}>配置 API Key</button>
                  <Link className="button" to="/library">浏览文本库</Link>
                </div>
              )}
              {apiKeyConfigured && (
                <p className="ask-backend-note" data-entrance="small">
                  {serverKey ? '当前使用后端服务端密钥，无需填写自己的 Key。' : '当前使用你自己填写的 Key，由后端代为转发。'}
                </p>
              )}
            </div>
          )}
          {apiKeyConfigured && (
            <div className="ask-command" data-entrance="unroll">
              <BubbleMenu items={SUGGESTED_QUESTIONS} enabled={fx} onItemClick={send} disabled={isLoading} />
              <ChatInput disabled={isLoading} onSend={send} />
            </div>
          )}
        </section>
      </div>
      {showSettings && <SettingsDialog onClose={() => setShowSettings(false)} onSaved={refreshApiKey} serverKey={serverKey} />}
      <LibraryFooter />
    </>
  )
}
