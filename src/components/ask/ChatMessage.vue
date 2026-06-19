<template>
  <div
    class="chat-message"
    :class="[`role-${message.role}`, { 'is-streaming': message.isStreaming, 'has-error': message.error }]"
  >
    <!-- 头像 -->
    <div class="msg-avatar">
      <span v-if="message.role === 'user'" class="avatar-user">你</span>
      <span v-else class="avatar-ai">紫</span>
    </div>

    <div class="msg-body">
      <!-- 内容 -->
      <div class="msg-content">
        <span v-html="renderedContent"></span>
        <span v-if="message.isStreaming" class="streaming-cursor">▊</span>
      </div>

      <!-- 错误 -->
      <div v-if="message.error" class="msg-error">
        <p>{{ message.error }}</p>
        <button @click="$emit('retry')">重新发送</button>
      </div>

      <!-- 来源引用 -->
      <div
        v-if="message.sources && message.sources.length && !message.isStreaming && !message.error"
        class="msg-sources"
      >
        <button class="sources-toggle" @click="expanded = !expanded">
          参考了 {{ message.sources.length }} 篇文献
          <span class="toggle-arrow" :class="{ open: expanded }">▾</span>
        </button>
        <div v-if="expanded" class="sources-list">
          <div
            v-for="{ doc } in message.sources"
            :key="doc.id"
            class="source-item"
            :class="`risk-${doc.riskLevel}`"
            @click="toggleSource(doc.id)"
          >
            <div class="source-header">
              <span class="source-title">{{ doc.title }}</span>
              <span class="source-meta">
                <span class="source-type">{{ doc.sourceType }}</span>
                <span class="source-risk">{{ doc.riskLevel }}风险</span>
              </span>
            </div>
            <div v-if="openSources[doc.id]" class="source-detail">
              <p>{{ doc.summary }}</p>
              <p class="source-analysis">{{ doc.analysis }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 时间 -->
      <time class="msg-time">{{ relativeTime }}</time>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, reactive } from 'vue'

const props = defineProps({
  message: { type: Object, required: true },
})

defineEmits(['retry'])

const expanded = ref(false)
const openSources = reactive({})

function toggleSource(id) {
  openSources[id] = !openSources[id]
}

const renderedContent = computed(() => {
  let text = props.message.content || ''
  if (!text) return ''
  // 转义 HTML
  text = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  // 粗体 **text**
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  // 换行
  text = text.replace(/\n/g, '<br>')
  return text
})

const relativeTime = computed(() => {
  if (!props.message.timestamp) return ''
  const diff = Date.now() - props.message.timestamp
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return '刚刚'
  if (mins < 60) return `${mins} 分钟前`
  return new Date(props.message.timestamp).toLocaleString('zh-CN')
})
</script>

<style scoped>
.chat-message {
  display: flex;
  gap: 12px;
  padding: 4px 0;
}

/* ── 头像 ── */
.msg-avatar {
  flex-shrink: 0;
  width: 34px;
  height: 34px;
}
.avatar-user,
.avatar-ai {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 2px;
  font-size: 14px;
  font-weight: 900;
  font-family: "Noto Serif SC", serif;
}
.avatar-user {
  background: var(--color-gold-soft);
  color: var(--color-gold);
}
.avatar-ai {
  background: rgba(123, 94, 167, 0.1);
  color: #7b5ea7;
}

/* ── 气泡 ── */
.msg-body {
  flex: 1;
  min-width: 0;
}
.msg-content {
  padding: 14px 18px;
  border-radius: 2px;
  font-size: 14px;
  line-height: 1.78;
  word-break: break-word;
}

.role-user .msg-content {
  background: rgba(139, 105, 20, 0.07);
  color: #2c2416;
}
.role-assistant .msg-content {
  background: #fefcf8;
  border: 1px solid rgba(139, 105, 20, 0.1);
  color: #2c2416;
}
.has-error .msg-content {
  border-color: rgba(184, 64, 64, 0.25);
  background: rgba(184, 64, 64, 0.03);
}

/* 流式光标 */
.streaming-cursor {
  animation: blink 0.8s infinite;
  color: var(--color-gold);
  font-weight: 700;
}
@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.2; }
}

/* ── 错误 ── */
.msg-error {
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.msg-error p {
  margin: 0;
  font-size: 12px;
  color: #b84040;
  flex: 1;
}
.msg-error button {
  padding: 4px 14px;
  border: 1px solid rgba(184, 64, 64, 0.3);
  border-radius: 2px;
  background: transparent;
  color: #b84040;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.msg-error button:hover {
  background: rgba(184, 64, 64, 0.06);
}

/* ── 来源引用 ── */
.msg-sources {
  margin-top: 10px;
}
.sources-toggle {
  background: none;
  border: 0;
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
}
.toggle-arrow {
  display: inline-block;
  transition: transform 0.2s;
  font-size: 14px;
}
.toggle-arrow.open {
  transform: rotate(180deg);
}
.sources-list {
  margin-top: 8px;
  display: grid;
  gap: 6px;
}
.source-item {
  padding: 10px 14px;
  border-radius: 2px;
  border-left: 3px solid var(--color-gold);
  background: rgba(139, 105, 20, 0.03);
  cursor: pointer;
  transition: background 0.2s;
}
.source-item:hover {
  background: rgba(139, 105, 20, 0.06);
}
.source-item.risk-高 {
  border-left-color: #c04040;
}
.source-item.risk-中 {
  border-left-color: #c8960f;
}
.source-item.risk-低 {
  border-left-color: #3d7a6b;
}
.source-header {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: baseline;
}
.source-title {
  flex: 1;
  font-size: 13px;
  font-weight: 700;
  color: #2c2416;
}
.source-meta {
  display: flex;
  gap: 4px;
  font-size: 10px;
  font-weight: 600;
}
.source-type {
  color: var(--color-muted);
}
.source-risk {
  padding: 0 5px;
  border-radius: 2px;
}
.risk-高 .source-risk { background: rgba(192, 64, 64, 0.1); color: #c04040; }
.risk-中 .source-risk { background: rgba(200, 150, 15, 0.1); color: #c8960f; }
.risk-低 .source-risk { background: rgba(61, 122, 107, 0.1); color: #3d7a6b; }

.source-detail {
  margin-top: 8px;
  font-size: 12px;
  color: var(--color-muted);
  line-height: 1.7;
  border-top: 1px solid rgba(139, 105, 20, 0.08);
  padding-top: 8px;
}
.source-detail p { margin: 0 0 6px; }
.source-analysis { font-style: italic; }

/* ── 时间 ── */
.msg-time {
  display: block;
  margin-top: 4px;
  font-size: 10px;
  color: rgba(44, 36, 22, 0.3);
  font-weight: 600;
}
</style>
