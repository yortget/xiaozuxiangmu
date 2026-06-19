<template>
  <section class="visual-section" id="analysis">
    <div class="geo-divider"></div>
    <div class="visual-inner">
      <div class="visual-copy">
        <span class="section-label">合规可视化引擎 | VISUALIZATION ENGINE</span>
        <h2><span class="cn-num">贰</span>把合规文本转成可读的业务判断</h2>
        <p>
          平台不仅是静态展示资料，还会围绕地区、业务环节、风险等级和关键词进行多维度关联，
          帮助用户秒懂跨境合规文本之间的联系与潜在风险。
        </p>

        <ul class="feature-list">
          <li class="feature-item">
            <span class="checkmark-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="checkmark-icon">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
            <div class="feature-text">
              <h4>智能关联索引</h4>
              <p>按国家、地区和业务环节建立全球文本深度索引</p>
            </div>
          </li>
          <li class="feature-item">
            <span class="checkmark-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="checkmark-icon">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
            <div class="feature-text">
              <h4>核心实体抽取</h4>
              <p>精准提取高频关键词，形成智能化分类与合规要点</p>
            </div>
          </li>
          <li class="feature-item">
            <span class="checkmark-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="checkmark-icon">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
            <div class="feature-text">
              <h4>多维直观洞察</h4>
              <p>以图形化看板展示风险等级、资料类型与关键词热度</p>
            </div>
          </li>
        </ul>

        <div class="action-btn-group">
          <RouterLink to="/library" class="explore-btn">
            探索可视化引擎
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="btn-arrow">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </RouterLink>
        </div>
      </div>

      <div class="visual-frame">
        <div class="dashboard-card">
          <div class="card-inner">
            <img
              src="/123.png"
              alt="Data Dashboard Visualization"
              class="dashboard-img"
            />
            <div class="stream-overlay">
              <div class="stream-bar">
                <div class="status-indicator">
                  <span class="pulse-dot"></span>
                  <span class="status-text">全球合规文献流式处理中...</span>
                </div>
                <span class="live-tag">LIVE</span>
              </div>
            </div>
          </div>
        </div>

        <div class="floating-card animate-float">
          <div class="floating-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="node-svg">
              <circle cx="12" cy="12" r="3"></circle>
              <circle cx="6" cy="6" r="3"></circle>
              <circle cx="18" cy="6" r="3"></circle>
              <circle cx="18" cy="18" r="3"></circle>
              <circle cx="6" cy="18" r="3"></circle>
              <line x1="6" y1="6" x2="12" y2="12"></line>
              <line x1="18" y1="6" x2="12" y2="12"></line>
              <line x1="18" y1="18" x2="12" y2="12"></line>
              <line x1="6" y1="18" x2="12" y2="12"></line>
            </svg>
          </div>
          <div class="floating-meta">
            <strong>关联节点 analysis</strong>
            <span>Node Analysis</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.visual-section {
  position: relative;
  overflow: hidden;
  padding: 118px clamp(20px, 5vw, 64px);
  background:
    radial-gradient(circle at 8% 20%, rgba(139, 105, 20, 0.05), transparent 32%),
    radial-gradient(circle at 82% 52%, rgba(45, 107, 94, 0.04), transparent 34%),
    #fefcf8;
  color: var(--color-text);
}

.visual-section::before {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(139, 105, 20, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(139, 105, 20, 0.03) 1px, transparent 1px);
  background-size: 72px 72px;
  mask-image: linear-gradient(180deg, transparent, #000 12%, #000 88%, transparent);
  content: "";
}

.visual-inner {
  display: grid;
  max-width: 1240px;
  margin: 0 auto;
  grid-template-columns: minmax(0, 1.3fr) minmax(260px, 0.7fr);
  gap: clamp(48px, 6vw, 80px);
  align-items: center;
}

.visual-copy .section-label {
  display: inline-block;
  color: var(--color-gold);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.08em;
  margin-bottom: 12px;
}

.visual-copy h2 {
  max-width: 560px;
  margin: 0 0 20px;
  font-family: "Noto Serif SC", "SimSun", serif;
  font-size: clamp(32px, 4vw, 48px);
  font-weight: 700;
  line-height: 1.16;
  color: #2c2416;
}

.visual-copy p {
  max-width: 560px;
  margin: 0 0 34px;
  color: var(--color-muted);
  font-size: 17px;
  line-height: 1.8;
}

.feature-list {
  display: grid;
  gap: 26px;
  margin: 0 0 42px;
  padding: 0;
  list-style: none;
}

.feature-item {
  display: flex;
  gap: 18px;
  align-items: flex-start;
}

.checkmark-wrapper {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(139, 105, 20, 0.08);
  border: 1px solid rgba(139, 105, 20, 0.18);
  color: var(--color-gold);
  flex-shrink: 0;
}

.checkmark-icon {
  width: 14px;
  height: 14px;
}

.feature-text h4 {
  margin: 0 0 6px;
  font-size: 17px;
  font-weight: 700;
  color: var(--color-text);
}

.feature-text p {
  margin: 0;
  font-size: 14px;
  color: var(--color-muted);
  line-height: 1.55;
}

.explore-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 0 24px;
  border-radius: 2px;
  border: 2px solid rgba(139, 105, 20, 0.25);
  background: rgba(139, 105, 20, 0.04);
  color: #5a4e38;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  transition: all 0.35s var(--ease-premium);
}

.explore-btn:hover {
  transform: translateY(-2px);
  border-color: var(--color-gold);
  background: rgba(139, 105, 20, 0.08);
  color: #2c2416;
}

.btn-arrow {
  width: 16px;
  height: 16px;
  transition: transform 0.35s var(--ease-premium);
}

.explore-btn:hover .btn-arrow {
  transform: translateX(4px);
}

.visual-frame {
  position: relative;
  width: 100%;
}

.dashboard-card {
  position: relative;
  overflow: hidden;
  border-radius: 2px;
  border: 1px solid rgba(139, 105, 20, 0.12);
  background: #fefcf8;
  box-shadow: 0 8px 32px rgba(44, 36, 22, 0.1);
  padding: 10px;
  transition:
    border-color 0.45s var(--ease-premium),
    box-shadow 0.45s var(--ease-premium);
}

.dashboard-card:hover {
  border-color: rgba(139, 105, 20, 0.3);
  box-shadow: 0 16px 48px rgba(44, 36, 22, 0.16);
}

.card-inner {
  position: relative;
  overflow: hidden;
  border-radius: 2px;
  width: 100%;
  aspect-ratio: 4 / 3.4;
}

.dashboard-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 2px;
  transition:
    transform 0.8s cubic-bezier(0.25, 1, 0.3, 1);
}

.dashboard-card:hover .dashboard-img {
  transform: scale(1.03);
}

.stream-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px;
  background: linear-gradient(180deg, transparent 0%, rgba(44, 36, 22, 0.85) 100%);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 3;
}

.stream-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  width: 100%;
  min-height: 46px;
  padding: 0 18px;
  border-radius: 2px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(44, 36, 22, 0.7);
  backdrop-filter: blur(14px);
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-gold);
  box-shadow: 0 0 0 4px rgba(139, 105, 20, 0.2);
  animation: gold-pulse 2s infinite;
}

.status-text {
  font-size: 11px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.8);
  letter-spacing: 0.05em;
}

.live-tag {
  font-size: 11px;
  font-weight: 700;
  color: var(--color-gold);
  letter-spacing: 0.08em;
  animation: flash-live 2.5s infinite;
}

.floating-card {
  position: absolute;
  top: -14px;
  right: -14px;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 22px;
  border-radius: 2px;
  border: 1px solid rgba(139, 105, 20, 0.15);
  background: #fefcf8;
  box-shadow: 0 8px 32px rgba(44, 36, 22, 0.12);
  transition:
    border-color 0.35s var(--ease-premium),
    transform 0.35s var(--ease-premium);
}

.floating-card:hover {
  border-color: var(--color-gold);
  transform: translateY(-4px) scale(1.02) !important;
}

.floating-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 2px;
  background: rgba(139, 105, 20, 0.06);
  border: 1px solid rgba(139, 105, 20, 0.14);
  color: var(--color-gold);
  flex-shrink: 0;
}

.node-svg {
  width: 20px;
  height: 20px;
  animation: node-spin 20s linear infinite;
}

.floating-meta strong {
  font-size: 13px;
  font-weight: 700;
  color: #2c2416;
}

.floating-meta span {
  font-size: 9px;
  font-weight: 700;
  color: var(--color-muted);
  letter-spacing: 0.05em;
  margin-top: 2px;
}

@keyframes gold-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(139, 105, 20, 0.3);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(139, 105, 20, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(139, 105, 20, 0);
  }
}

@keyframes flash-live {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

@keyframes node-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.animate-float {
  animation: float-y 5s ease-in-out infinite;
}

@keyframes float-y {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
}

@media (max-width: 980px) {
  .visual-inner {
    grid-template-columns: 1fr;
    gap: 56px;
  }
}

@media (max-width: 640px) {
  .visual-section {
    padding: 72px 18px;
  }
  .floating-card {
    display: none;
  }
  .stream-bar {
    padding: 0 12px;
  }
  .status-text {
    font-size: 9px;
  }
}
</style>
