<template>
  <header class="analysis-hero">
    <div class="hero-content">
      <span class="subtitle">COMPLIANCE INTELLIGENCE DASHBOARD</span>
      <h1>合规数据可视化驾驶舱</h1>
      <p class="description">
        通过图形化界面多维度分析跨境合规公开文献。图表从主题类别、风险等级、业务生命周期、地域分布等视角进行数据挖掘与联动透视。
      </p>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <p class="card-label">已清洗合规文献</p>
        <strong class="card-value">{{ totalDocs }} <span class="unit">篇</span></strong>
        <span class="card-desc">平台数据源总计记录数</span>
      </div>

      <div class="metric-card warning-metric">
        <p class="card-label">中高风险文献率</p>
        <strong class="card-value">{{ highMediumRatio }}<span class="unit">%</span></strong>
        <span class="card-desc">需要重点关注与应对建议的文献</span>
      </div>

      <div class="metric-card">
        <p class="card-label">政策主题大类</p>
        <strong class="card-value">{{ totalCategories }} <span class="unit">个</span></strong>
        <span class="card-desc">已涵盖的核心合规政策分支</span>
      </div>
    </div>
  </header>
</template>

<script setup>
defineProps({
  totalDocs: {
    type: Number,
    required: true,
  },
  highMediumRatio: {
    type: Number,
    required: true,
  },
  totalCategories: {
    type: Number,
    required: true,
  },
})
</script>

<style scoped>
.analysis-hero {
  margin-bottom: clamp(40px, 5vw, 60px);
}

.hero-content {
  max-width: 800px;
  margin-bottom: clamp(30px, 4vw, 42px);
}

.subtitle {
  display: block;
  font-size: 12px;
  font-weight: 950;
  letter-spacing: 0.18em;
  color: var(--color-gold, #c8a866);
  margin-bottom: 12px;
  text-transform: uppercase;
}

h1 {
  font-size: clamp(28px, 3.2vw, 44px);
  font-weight: 900;
  line-height: 1.2;
  margin: 0 0 16px;
  color: var(--color-text, #ffffff);
  color: #2c2416;
}

.description {
  font-size: clamp(14px, 1.8vw, 17px);
  line-height: 1.7;
  color: var(--color-muted, #8e8e93);
  margin: 0;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: clamp(16px, 2vw, 24px);
}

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

.warning-metric::before {
  background: var(--color-risk);
}

.card-label {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 700;
  color: rgba(44, 36, 22, 0.5);
}

.card-value {
  display: block;
  font-size: clamp(34px, 3.8vw, 44px);
  font-weight: 700;
  line-height: 1.1;
  color: #2c2416;
  font-family: "Noto Serif SC", serif;
  margin-bottom: 8px;
}

.unit {
  font-size: 14px;
  font-weight: 700;
  color: rgba(44, 36, 22, 0.5);
  margin-left: 4px;
}

.card-desc {
  font-size: 12px;
  color: var(--color-muted);
}
</style>
