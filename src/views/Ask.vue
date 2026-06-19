<template>
  <main class="ask-page">
    <SubpageBgVideo src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260525_052706_d2e390fd-1846-4fe7-a4d8-8d2f1c875358.mp4" />

    <div class="ask-shell">
      <!-- 标题 -->
      <header class="ask-header ask-motion reveal-header">
        <div class="header-left">
          <h1>AI 合规问答</h1>
          <p>基于 {{ totalDocs }} 篇合规文献，智能回答跨境矿业合规问题</p>
        </div>
        <div class="header-right">
          <button class="settings-btn" @click="showSettings = true" title="API 设置">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span v-if="!apiKeyConfigured" class="key-badge">!</span>
          </button>
          <button v-if="messages.length" class="clear-btn" @click="clearChat" title="清空对话">
            清空
          </button>
        </div>
      </header>

      <!-- 消息区 -->
      <div ref="messagesRef" class="messages-area ask-motion reveal-messages">
        <!-- 欢迎态 -->
        <div v-if="messages.length === 0" class="welcome-state">
          <div class="welcome-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              <circle cx="9" cy="10" r="1" fill="currentColor"/>
              <circle cx="13" cy="10" r="1" fill="currentColor"/>
              <circle cx="17" cy="10" r="1" fill="currentColor"/>
            </svg>
          </div>
          <h2>跨境合规智能问答</h2>
          <p>基于平台内 {{ totalDocs }} 篇合规文献，回答海南自贸港、跨境投资、国际规则、ESG 等问题。</p>

          <!-- 未配置 Key -->
          <div v-if="!apiKeyConfigured" class="key-prompt">
            <p>请先配置 DeepSeek API Key 以启用 AI 问答</p>
            <button @click="showSettings = true">配置 API Key</button>
          </div>

          <!-- 建议问题 -->
          <div v-if="apiKeyConfigured" class="suggestions">
            <h3>试试这些问题</h3>
            <div class="suggestion-chips">
              <button v-for="q in suggestedQuestions" :key="q" @click="sendMessage(q)">
                {{ q }}
              </button>
            </div>
          </div>
        </div>

        <!-- 消息列表 -->
        <div v-if="messages.length > 0" class="messages-list">
          <ChatMessage
            v-for="(msg, idx) in messages"
            :key="msg.id"
            :message="msg"
            @retry="retryLast"
          />
        </div>
      </div>

      <!-- 输入区 -->
      <div class="input-area ask-motion reveal-input">
        <ChatInput
          v-if="apiKeyConfigured"
          ref="chatInputRef"
          :disabled="isLoading"
          @send="sendMessage"
        />
        <div v-else class="no-key-bar">
          <p>请先配置 API Key 才能开始提问</p>
          <button @click="showSettings = true">配置</button>
        </div>
      </div>
    </div>

    <SettingsDialog v-model="showSettings" @close="showSettings = false" />
    <LibraryFooter />
  </main>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import docs from '../data/complianceDocs.json'
import SubpageBgVideo from '../components/gonggongzujian/SubpageBgVideo.vue'
import LibraryFooter from '../components/library/LibraryFooter.vue'
import ChatMessage from '../components/ask/ChatMessage.vue'
import ChatInput from '../components/ask/ChatInput.vue'
import SettingsDialog from '../components/ask/SettingsDialog.vue'
import { useChat } from '../composables/useChat.js'

const totalDocs = computed(() => docs.length)

const {
  messages,
  isLoading,
  apiKeyConfigured,
  sendMessage: chatSend,
  clearChat,
  retryLast,
} = useChat()

const showSettings = ref(false)
const messagesRef = ref(null)
const chatInputRef = ref(null)

const suggestedQuestions = [
  '海南自贸港对矿业企业有哪些税收优惠？',
  '跨境矿业投资需要关注哪些环保合规要求？',
  '紫金矿业在三亚的运营中心涉及哪些合规要点？',
  'CBAM碳边境调节机制对矿产品出口有什么影响？',
  '企业如何管理数据跨境传输的合规风险？',
  'AEO认证对矿业供应链有什么帮助？',
]

function sendMessage(text) {
  chatSend(text)
}

// 自动滚到底部
watch(
  () => messages.value.length,
  () => scrollToBottom(),
)
watch(
  () => messages.value[messages.value.length - 1]?.content,
  () => scrollToBottom(),
)

function scrollToBottom() {
  nextTick(() => {
    const el = messagesRef.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

// ── 渐显动效 ──
const observedElements = new WeakSet()
let revealObserver
const setupAskMotion = () => {
  if (typeof window === 'undefined') return
  const targets = document.querySelectorAll('.ask-page .ask-motion')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const canObserve = 'IntersectionObserver' in window
  if (reduceMotion || !canObserve) { targets.forEach((el) => el.classList.add('is-visible')); return }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver?.unobserve(entry.target) }
        })
      },
      { threshold: 0.08, rootMargin: '80px 0px 80px 0px' },
    )
  }
  targets.forEach((el) => {
    if (!(el instanceof HTMLElement) || observedElements.has(el)) return
    observedElements.add(el)
    revealObserver.observe(el)
  })
}

onMounted(async () => {
  await nextTick()
  setupAskMotion()
})

onBeforeUnmount(() => {
  revealObserver?.disconnect()
})
</script>

<style scoped>
.ask-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  color: var(--color-text);
}

.ask-page::before {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(139, 105, 20, 0.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(139, 105, 20, 0.025) 1px, transparent 1px);
  background-size: 80px 80px;
  mask-image: linear-gradient(180deg, #000 0%, rgba(0, 0, 0, 0.7) 50%, transparent 100%);
  content: '';
}

.ask-shell {
  position: relative;
  z-index: 1;
  width: min(860px, calc(100% - 48px));
  margin: 0 auto;
  padding: clamp(60px, 8vw, 100px) 0 60px;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

/* ── 标题 ── */
.ask-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: clamp(20px, 4vw, 36px);
  flex-shrink: 0;
}
.header-left h1 {
  font-size: clamp(26px, 5vw, 40px);
  font-weight: 900;
  margin: 0 0 6px;
  color: #2c2416;
  letter-spacing: 0.03em;
}
.header-left p {
  font-size: 14px;
  color: var(--color-muted);
  margin: 0;
  font-weight: 600;
}
.header-right {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-shrink: 0;
  margin-top: 4px;
}
.settings-btn {
  position: relative;
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 2px;
  background: transparent;
  color: rgba(44, 36, 22, 0.3);
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.settings-btn:hover {
  background: rgba(139, 105, 20, 0.06);
  color: var(--color-gold);
}
.key-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #c04040;
  color: #fff;
  font-size: 10px;
  font-weight: 900;
  display: grid;
  place-items: center;
}
.clear-btn {
  padding: 8px 14px;
  border: 1px solid rgba(139, 105, 20, 0.12);
  border-radius: 2px;
  background: transparent;
  color: var(--color-muted);
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.clear-btn:hover {
  background: rgba(139, 105, 20, 0.04);
}

/* ── 消息区 ── */
.messages-area {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 20px;
  min-height: 200px;
}
.messages-list {
  display: grid;
  gap: 20px;
}

/* ── 欢迎态 ── */
.welcome-state {
  text-align: center;
  padding: 40px 20px 20px;
}
.welcome-icon {
  display: inline-flex;
  padding: 16px;
  border-radius: 50%;
  background: rgba(139, 105, 20, 0.06);
  color: var(--color-gold);
  margin-bottom: 16px;
}
.welcome-state h2 {
  font-size: 22px;
  font-weight: 900;
  margin: 0 0 8px;
  color: #2c2416;
  font-family: "Noto Serif SC", serif;
}
.welcome-state > p {
  font-size: 14px;
  color: var(--color-muted);
  max-width: 440px;
  margin: 0 auto 28px;
  line-height: 1.7;
}
.key-prompt {
  padding: 20px;
  border: 1px dashed rgba(139, 105, 20, 0.2);
  border-radius: 2px;
  background: rgba(139, 105, 20, 0.03);
  max-width: 380px;
  margin: 0 auto;
}
.key-prompt p {
  margin: 0 0 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-muted);
}
.key-prompt button {
  padding: 8px 22px;
  border: 0;
  border-radius: 2px;
  background: var(--color-gold);
  color: #fefcf8;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.key-prompt button:hover {
  background: #9e7917;
}

/* 建议问题 */
.suggestions {
  max-width: 520px;
  margin: 0 auto;
}
.suggestions h3 {
  font-size: 12px;
  font-weight: 700;
  color: var(--color-muted);
  margin: 0 0 10px;
  letter-spacing: 0.06em;
}
.suggestion-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}
.suggestion-chips button {
  padding: 8px 16px;
  border: 1px solid rgba(139, 105, 20, 0.12);
  border-radius: 2px;
  background: #fefcf8;
  color: #2c2416;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, transform 0.2s;
}
.suggestion-chips button:hover {
  background: rgba(139, 105, 20, 0.06);
  border-color: rgba(139, 105, 20, 0.25);
  transform: translateY(-1px);
}

/* ── 输入区 ── */
.input-area {
  flex-shrink: 0;
  padding-top: 12px;
  border-top: 1px solid rgba(139, 105, 20, 0.06);
}
.no-key-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 14px;
  border: 1px dashed rgba(139, 105, 20, 0.15);
  border-radius: 2px;
  background: rgba(139, 105, 20, 0.02);
}
.no-key-bar p {
  margin: 0;
  font-size: 13px;
  color: var(--color-muted);
  font-weight: 600;
}
.no-key-bar button {
  padding: 6px 18px;
  border: 0;
  border-radius: 2px;
  background: var(--color-gold);
  color: #fefcf8;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

/* ── 渐显动效 ── */
.ask-motion {
  opacity: 0;
  filter: blur(8px);
  transform: translate3d(0, 26px, 0) scale(0.99);
  transition: opacity 0.76s var(--ease-premium), filter 0.76s var(--ease-premium), transform 0.76s var(--ease-premium);
  will-change: opacity, filter, transform;
}
.ask-motion.is-visible {
  opacity: 1;
  filter: blur(0);
  transform: translate3d(0, 0, 0) scale(1);
}
.reveal-header { transition-delay: 50ms; }
.reveal-messages { transition-delay: 150ms; }
.reveal-input { transition-delay: 250ms; }

@media (max-width: 700px) {
  .ask-shell { width: min(860px, calc(100% - 32px)); }
}
</style>
