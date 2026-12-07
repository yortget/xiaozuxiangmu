
import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export default function SettingsDialog({ onClose, onSaved, serverKey = false }) {
  const dialogRef = useRef(null)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('deepseek_api_key') || '')
  const [model, setModel] = useState(() => localStorage.getItem('deepseek_model') === 'deepseek-reasoner' ? 'deepseek-reasoner' : 'deepseek-chat')
  const [showKey, setShowKey] = useState(false)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const previous = document.activeElement
    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  function save(event) {
    event.preventDefault()
    localStorage.setItem('deepseek_api_key', apiKey.trim())
    localStorage.setItem('deepseek_model', model)
    onSaved()
    onClose()
  }

  return createPortal(
    <dialog className="defense-key-dialog" aria-labelledby="api-settings-title" onCancel={event => { event.preventDefault(); onClose() }} ref={dialogRef}>
      <header>
        <h2 id="api-settings-title">问答设置</h2>
        <button className="button" type="button" aria-label="关闭设置" onClick={onClose}>×</button>
      </header>
      <form onSubmit={save}>
        <label className="key-field">
          <span>DeepSeek API Key</span>
          <input className="control-input" type={showKey ? 'text' : 'password'} autoComplete="off" value={apiKey}
            onChange={event => setApiKey(event.target.value)}
            placeholder={serverKey ? '后端已配置服务端密钥，可留空' : 'sk-...'} />
        </label>
        <button className="button key-visibility" type="button" aria-pressed={showKey} onClick={() => setShowKey(value => !value)}>{showKey ? '隐藏 Key' : '显示 Key'}</button>
        <label className="key-field">
          <span>回答模式</span>
          <select className="control-input" value={model} onChange={event => setModel(event.target.value)}>
            <option value="deepseek-chat">通用对话</option>
            <option value="deepseek-reasoner">深度推理</option>
          </select>
        </label>
        <p>
          Key 只保存在当前浏览器；提问时由 Node.js 后端转发给 DeepSeek，不会写入数据库。
          {serverKey && ' 本站点已配置后端密钥，留空即可直接提问。'}
        </p>
        <div className="dialog-actions">
          <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer">获取 API Key ↗</a>
          <button className="button button-primary" type="submit">保存设置</button>
        </div>
      </form>
    </dialog>,
    document.body,
  )
}
