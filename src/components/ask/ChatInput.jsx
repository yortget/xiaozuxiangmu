
import { useState } from 'react'

export default function ChatInput({ disabled = false, onSend }) {
  const [text, setText] = useState('')

  function send(event) {
    event.preventDefault()
    const message = text.trim()
    if (disabled || !message) return
    onSend(message)
    setText('')
  }

  return (
    <form className="defense-chat-form" onSubmit={send}>
      <label>
        <span className="sr-only">提问内容</span>
        <textarea
          className="control-input" rows={2} value={text}
          placeholder="输入合规问题…" onChange={event => setText(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) send(event)
          }}
        />
      </label>
      <button className="button button-primary" type="submit" disabled={disabled || !text.trim()}>发送</button>
      <p>Enter 发送 · Shift+Enter 换行</p>
    </form>
  )
}
