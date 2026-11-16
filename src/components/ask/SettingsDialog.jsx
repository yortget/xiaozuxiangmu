import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import '../../styles/settings-dialog.css'

export default function SettingsDialog({ open, onClose, onSaved }) {
  const [apiKey, setApiKey] = useState('')
  const [model, setModel] = useState('deepseek-chat')
  const [showKey, setShowKey] = useState(false)

  useEffect(() => {
    if (!open) return
    setApiKey(localStorage.getItem('deepseek_api_key') || '')
    setModel(localStorage.getItem('deepseek_model') || 'deepseek-chat')
    setShowKey(false)
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  function handleSubmit(event) {
    event.preventDefault()
    localStorage.setItem('deepseek_api_key', apiKey.trim())
    localStorage.setItem('deepseek_model', model)
    onSaved?.()
    onClose()
  }

  return createPortal(
    <div className="dialog-overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="dialog-panel">
        <header className="dialog-header">
          <h2>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            API 设置
          </h2>
          <button className="dialog-close" onClick={onClose} aria-label="关闭" type="button">
            &times;
          </button>
        </header>

        <form onSubmit={handleSubmit} className="dialog-form">
          <label className="form-field">
            <span>DeepSeek API Key</span>
            <div className="input-wrap">
              <input
                value={apiKey}
                type={showKey ? 'text' : 'password'}
                placeholder="sk-..."
                autoComplete="off"
                onChange={(event) => setApiKey(event.target.value)}
              />
              <button
                type="button"
                className="toggle-vis"
                onClick={() => setShowKey((value) => !value)}
                aria-label="切换显示"
              >
                {showKey ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
            {apiKey && !apiKey.startsWith('sk-') ? (
              <small className="field-warn">API Key 通常以 sk- 开头，请确认输入正确</small>
            ) : null}
          </label>

          <label className="form-field">
            <span>模型</span>
            <select
              className="form-select"
              value={model}
              onChange={(event) => setModel(event.target.value)}
            >
              <option value="deepseek-chat">deepseek-chat（推荐 · 通用对话）</option>
              <option value="deepseek-reasoner">deepseek-reasoner（深度推理）</option>
            </select>
          </label>

          <div className="dialog-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              取消
            </button>
            <button type="submit" className="btn-save">
              保存设置
            </button>
          </div>
        </form>

        <footer className="dialog-footer">
          <p>API Key 仅保存在您的浏览器本地，不会被上传到任何服务器。</p>
          <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer">
            获取 API Key →
          </a>
        </footer>
      </div>
    </div>,
    document.body,
  )
}
