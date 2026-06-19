<template>
  <div class="chat-input-wrap">
    <div class="chat-input-inner">
      <textarea
        ref="textareaRef"
        v-model="text"
        :disabled="disabled"
        :placeholder="disabled ? 'AI 正在回答中…' : placeholder"
        rows="1"
        @keydown.enter.exact.prevent="handleSend"
        @input="autoResize"
      ></textarea>
      <button
        class="send-btn"
        :disabled="disabled || !text.trim()"
        @click="handleSend"
        aria-label="发送"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </svg>
      </button>
    </div>
    <p class="input-hint">Enter 发送 · Shift+Enter 换行</p>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'

const props = defineProps({
  disabled: { type: Boolean, default: false },
  placeholder: {
    type: String,
    default: '输入合规相关问题…',
  },
})

const emit = defineEmits(['send'])

const text = ref('')
const textareaRef = ref(null)

function autoResize() {
  const el = textareaRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 6 * 24) + 'px'
}

function handleSend() {
  const trimmed = text.value.trim()
  if (!trimmed || props.disabled) return
  emit('send', trimmed)
  text.value = ''
  nextTick(() => {
    if (textareaRef.value) {
      textareaRef.value.style.height = 'auto'
    }
  })
}

function focus() {
  textareaRef.value?.focus()
}

defineExpose({ focus })
</script>

<style scoped>
.chat-input-wrap {
  width: 100%;
}

.chat-input-inner {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  padding: 10px 14px;
  border: 1px solid rgba(139, 105, 20, 0.15);
  border-radius: 2px;
  background: #fefcf8;
  transition: border-color 0.25s var(--ease-premium), box-shadow 0.25s var(--ease-premium);
}

.chat-input-inner:focus-within {
  border-color: rgba(139, 105, 20, 0.35);
  box-shadow: 0 0 0 3px rgba(139, 105, 20, 0.05);
}

textarea {
  flex: 1;
  border: 0;
  background: transparent;
  outline: none;
  resize: none;
  font: inherit;
  font-size: 14px;
  line-height: 1.6;
  color: #2c2416;
  min-height: 24px;
  max-height: 144px;
}

textarea::placeholder {
  color: rgba(44, 36, 22, 0.3);
  font-weight: 400;
}

textarea:disabled {
  opacity: 0.5;
}

.send-btn {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 2px;
  background: var(--color-gold);
  color: #fefcf8;
  cursor: pointer;
  transition: background 0.25s var(--ease-premium), transform 0.2s var(--ease-premium);
}

.send-btn:hover:not(:disabled) {
  background: #9e7917;
  transform: translateY(-1px);
}

.send-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.send-btn svg {
  width: 18px;
  height: 18px;
}

.input-hint {
  margin: 6px 0 0;
  font-size: 10px;
  color: rgba(44, 36, 22, 0.25);
  font-weight: 600;
  text-align: right;
}
</style>
