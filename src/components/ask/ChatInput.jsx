import { useRef, useState } from 'react'
import '../../styles/chat-input.css'

export default function ChatInput({ disabled = false, placeholder = '输入合规相关问题…', onSend }) {
  const [text, setText] = useState('')
  const textareaRef = useRef(null)

  function autoResize() {
    const element = textareaRef.current
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, 6 * 24)}px`
  }

  function handleSend() {
    const trimmed = text.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setText('')
    requestAnimationFrame(() => {
      if (textareaRef.current) textareaRef.current.style.height = 'auto'
    })
  }

  return (
    <div className="chat-input-wrap">
      <div className="chat-input-inner">
        <textarea
          ref={textareaRef}
          value={text}
          disabled={disabled}
          placeholder={disabled ? 'AI 正在回答中…' : placeholder}
          rows={1}
          onChange={(event) => {
            setText(event.target.value)
            autoResize()
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              handleSend()
            }
          }}
        />
        <button
          className="send-btn"
          disabled={disabled || !text.trim()}
          onClick={handleSend}
          aria-label="发送"
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
      <p className="input-hint">Enter 发送 · Shift+Enter 换行</p>
    </div>
  )
}
