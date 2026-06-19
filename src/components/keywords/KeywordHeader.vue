<template>
  <header class="keyword-header">
    <div class="header-content">
      <span class="subtitle">KEYWORD STATISTICS</span>
      <h1>合规关键词特征分析</h1>
      <p class="description">
        平台通过对公开文本进行分词清洗与人工标注，提取出反映跨境合规动态的核心特征词。以下是关键词的多维度统计指标。
      </p>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <p class="card-label">唯一特征词总数</p>
        <strong class="card-value">{{ totalKeywords }}</strong>
        <span class="card-desc">已提取的去重高频词</span>
      </div>

      <div class="metric-card">
        <p class="card-label">平均文献标注量</p>
        <strong class="card-value">{{ avgKeywords }}</strong>
        <span class="card-desc">平均每篇文献特征词数</span>
      </div>

      <div class="metric-card top-keywords-card">
        <p class="card-label">最常出现特征词排行</p>
        <ul class="top-list">
          <li v-for="(item, index) in topKeywords" :key="item.name">
            <span class="rank-badge" :class="`rank-${index + 1}`">{{ index + 1 }}</span>
            <span class="keyword-name">{{ item.name }}</span>
            <span class="keyword-count">{{ item.count }} 次</span>
          </li>
        </ul>
      </div>
    </div>
  </header>
</template>

<script setup>
defineProps({
  totalKeywords: {
    type: Number,
    required: true,
  },
  avgKeywords: {
    type: String,
    required: true,
  },
  topKeywords: {
    type: Array,
    required: true,
  },
})
</script>

<style scoped>
.keyword-header {
  margin-bottom: clamp(40px, 5vw, 60px);
}

.header-content {
  max-width: 800px;
  margin-bottom: clamp(30px, 4vw, 42px);
}

.subtitle {
  display: block;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: var(--color-gold);
  margin-bottom: 12px;
  text-transform: uppercase;
}

h1 {
  font-family: "Noto Serif SC", "SimSun", serif;
  font-size: clamp(28px, 3.2vw, 44px);
  font-weight: 700;
  line-height: 1.2;
  margin: 0 0 16px;
  color: var(--color-text);
}

.description {
  font-size: clamp(14px, 1.8vw, 17px);
  line-height: 1.7;
  color: var(--color-muted, #8e8e93);
  margin: 0;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: clamp(16px, 2vw, 20px);
}
.metrics-grid > :first-child { grid-column: span 5; }
.metrics-grid > :nth-child(2) { grid-column: span 3; }
.metrics-grid > :nth-child(3) { grid-column: span 4; }

.metric-card {
  position: relative;
  overflow: hidden;
  padding: 26px 30px;
  border-radius: 2px;
  border: 1px solid rgba(139, 105, 20, 0.1);
  background: #fefcf8;
  box-shadow: 0 2px 12px rgba(44, 36, 22, 0.05);
  transition: border-color 0.3s var(--ease-premium), transform 0.3s var(--ease-premium);
}

.metric-card:hover {
  border-color: rgba(139, 105, 20, 0.25);
  transform: translateY(-2px);
}

.metric-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 3px;
  height: 100%;
  background: var(--color-gold);
  opacity: 0.7;
}

.card-label {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 700;
  color: rgba(44, 36, 22, 0.5);
}

.card-value {
  display: block;
  font-size: clamp(36px, 4vw, 48px);
  font-weight: 700;
  font-family: "Noto Serif SC", serif;
  line-height: 1.1;
  color: var(--color-gold);
  margin-bottom: 8px;
}

.card-desc {
  font-size: 12px;
  color: var(--color-muted);
}

.top-keywords-card {
  grid-column: span 1;
}

@media (max-width: 860px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  .metrics-grid > * { grid-column: span 1 !important; }
}

.top-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.top-list li {
  display: flex;
  align-items: center;
  font-size: 14px;
}

.rank-badge {
  display: grid;
  place-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 700;
  margin-right: 12px;
  background: rgba(139, 105, 20, 0.08);
  color: #5a4e38;
}

.rank-1 {
  background: var(--color-gold);
  color: #fefcf8;
}

.rank-2 {
  background: rgba(139, 105, 20, 0.4);
  color: #2c2416;
}

.rank-3 {
  background: rgba(139, 105, 20, 0.16);
  color: #5a4e38;
}

.keyword-name {
  color: var(--color-text);
  font-weight: 700;
  flex-grow: 1;
}

.keyword-count {
  color: var(--color-gold, #c8a866);
  font-weight: 900;
  font-size: 13px;
}
</style>
