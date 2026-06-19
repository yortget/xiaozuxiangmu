<template>
  <Teleport to="body">
    <Transition name="dialog">
      <div v-if="modelValue" class="dialog-overlay" @click.self="$emit('close')">
        <div class="dialog-panel">
          <header class="dialog-header">
            <h2>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              API 设置
            </h2>
            <button class="dialog-close" @click="$emit('close')" aria-label="关闭">&times;</button>
          </header>

          <form @submit.prevent="save" class="dialog-form">
            <label class="form-field">
              <span>DeepSeek API Key</span>
              <div class="input-wrap">
                <input
                  v-model="apiKey"
                  :type="showKey ? 'text' : 'password'"
                  placeholder="sk-..."
                  autocomplete="off"
                />
                <button type="button" class="toggle-vis" @click="showKey = !showKey">
                  <svg v-if="showKey" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
              </div>
              <small v-if="apiKey && !apiKey.startsWith('sk-')" class="field-warn">
                API Key 通常以 sk- 开头，请确认输入正确
              </small>
            </label>

            <label class="form-field">
              <span>模型</span>
              <select v-model="model" class="form-select">
                <option value="deepseek-chat">deepseek-chat（推荐 · 通用对话）</option>
                <option value="deepseek-reasoner">deepseek-reasoner（深度推理）</option>
              </select>
            </label>

            <div class="dialog-actions">
              <button type="button" class="btn-cancel" @click="$emit('close')">取消</button>
              <button type="submit" class="btn-save">保存设置</button>
            </div>
          </form>

          <footer class="dialog-footer">
            <p>API Key 仅保存在您的浏览器本地，不会被上传到任何服务器。</p>
            <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer">
              获取 API Key →
            </a>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'saved'])

const apiKey = ref('')
const model = ref('deepseek-chat')
const showKey = ref(false)

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      apiKey.value = localStorage.getItem('deepseek_api_key') || ''
      model.value = localStorage.getItem('deepseek_model') || 'deepseek-chat'
      showKey.value = false
    }
  },
)

function save() {
  localStorage.setItem('deepseek_api_key', apiKey.value.trim())
  localStorage.setItem('deepseek_model', model.value)
  emit('saved')
  emit('close')
}
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  background: rgba(44, 36, 22, 0.45);
  backdrop-filter: blur(4px);
}

.dialog-panel {
  width: min(460px, calc(100% - 32px));
  background: #fefcf8;
  border-radius: 2px;
  border: 1px solid rgba(139, 105, 20, 0.15);
  box-shadow: 0 24px 64px rgba(44, 36, 22, 0.2);
  max-height: 90vh;
  overflow-y: auto;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 24px 0;
}

.dialog-header h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 18px;
  font-weight: 900;
  color: #2c2416;
}

.dialog-close {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border: 0;
  background: transparent;
  font-size: 22px;
  color: var(--color-muted);
  cursor: pointer;
  border-radius: 2px;
}

.dialog-close:hover {
  background: rgba(139, 105, 20, 0.06);
}

.dialog-form {
  padding: 20px 24px;
  display: grid;
  gap: 18px;
}

.form-field {
  display: grid;
  gap: 6px;
}

.form-field > span {
  font-size: 13px;
  font-weight: 700;
  color: #2c2416;
}

.input-wrap {
  display: flex;
  gap: 0;
  border: 1px solid rgba(139, 105, 20, 0.15);
  border-radius: 2px;
  overflow: hidden;
  background: #fff;
}

.input-wrap input {
  flex: 1;
  border: 0;
  padding: 10px 14px;
  outline: none;
  font: inherit;
  font-size: 13px;
  color: #2c2416;
  background: transparent;
}

.input-wrap input:focus {
  box-shadow: inset 0 0 0 2px rgba(139, 105, 20, 0.15);
}

.toggle-vis {
  padding: 0 10px;
  border: 0;
  background: transparent;
  color: var(--color-muted);
  cursor: pointer;
}

.form-select {
  padding: 10px 14px;
  border: 1px solid rgba(139, 105, 20, 0.15);
  border-radius: 2px;
  font: inherit;
  font-size: 13px;
  color: #2c2416;
  background: #fff;
  outline: none;
  cursor: pointer;
}

.field-warn {
  color: #c8960f;
  font-size: 11px;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 4px;
}

.btn-cancel,
.btn-save {
  padding: 8px 22px;
  border-radius: 2px;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}

.btn-cancel {
  border: 1px solid rgba(139, 105, 20, 0.15);
  background: transparent;
  color: var(--color-muted);
}

.btn-cancel:hover {
  background: rgba(139, 105, 20, 0.04);
}

.btn-save {
  border: 0;
  background: var(--color-gold);
  color: #fefcf8;
}

.btn-save:hover {
  background: #9e7917;
  transform: translateY(-1px);
}

.dialog-footer {
  padding: 0 24px 20px;
  text-align: center;
}

.dialog-footer p {
  margin: 0 0 6px;
  font-size: 11px;
  color: rgba(44, 36, 22, 0.35);
}

.dialog-footer a {
  font-size: 12px;
  color: var(--color-gold);
  font-weight: 700;
  text-decoration: none;
}

.dialog-footer a:hover {
  text-decoration: underline;
}

/* ── Transition ── */
.dialog-enter-active,
.dialog-leave-active {
  transition: opacity 0.25s var(--ease-premium);
}
.dialog-enter-active .dialog-panel,
.dialog-leave-active .dialog-panel {
  transition: transform 0.25s var(--ease-premium), opacity 0.25s var(--ease-premium);
}
.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
}
.dialog-enter-from .dialog-panel {
  transform: scale(0.96) translateY(10px);
  opacity: 0;
}
.dialog-leave-to .dialog-panel {
  transform: scale(0.96) translateY(10px);
  opacity: 0;
}
</style>
