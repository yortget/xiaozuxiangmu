<template>
  <section class="hero-center" aria-labelledby="home-title">
    <div class="hero-title-group">
      <span class="hero-label">三亚紫金矿业 · 跨境合规</span>
      <h1 id="home-title">
        矿业合规<br/>文本智析
      </h1>
      <p>
        面向海南自贸港与全球矿业运营场景，汇集公开政策、企业公告、国际规则与风险案例。
      </p>
      <div class="hero-actions">
        <RouterLink class="primary-action" to="/library">进入资料库</RouterLink>
        <a class="secondary-action" href="#stats">浏览概览</a>
      </div>

      <!-- 竖排装饰文字 -->
      <div class="vertical-caption" aria-hidden="true">
        <span>跨境矿业文本采集与前端展示平台</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-center {
  position: relative;
  z-index: 4;
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 100px clamp(28px, 8vw, 120px) 80px;
  text-align: left;
}

.hero-title-group {
  position: relative;
  width: min(900px, 100%);
}

.hero-label {
  display: block;
  color: var(--color-gold);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  margin-bottom: 20px;
}

h1 {
  margin: 0;
  color: #f2efe6;
  font-family: "Noto Serif SC", "SimSun", serif;
  font-size: clamp(56px, 8vw, 110px);
  font-weight: 900;
  line-height: 0.95;
  letter-spacing: -0.02em;
  text-shadow: 0 4px 60px rgba(0, 0, 0, 0.5);
}

p {
  max-width: 580px;
  margin: 28px 0 0;
  color: rgba(242, 239, 230, 0.62);
  font-size: clamp(15px, 1.5vw, 18px);
  line-height: 1.8;
}

.hero-actions {
  display: flex;
  justify-content: flex-start;
  gap: 14px;
  margin-top: 40px;
}

.primary-action,
.secondary-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 140px;
  min-height: 48px;
  padding: 0 26px;
  border-radius: 2px;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.28s var(--ease-premium), background 0.28s var(--ease-premium), border-color 0.28s var(--ease-premium);
}

.primary-action {
  background: var(--color-gold);
  color: #fefcf8;
  box-shadow: 0 4px 20px rgba(139, 105, 20, 0.3);
}

.secondary-action {
  border: 1px solid rgba(242, 239, 230, 0.25);
  color: #f2efe6;
  background: rgba(26, 22, 18, 0.3);
  backdrop-filter: blur(4px);
}

.primary-action:hover,
.secondary-action:hover {
  transform: translateY(-2px);
}

.primary-action:hover {
  background: #9e7917;
}

.secondary-action:hover {
  border-color: rgba(139, 105, 20, 0.6);
  background: rgba(139, 105, 20, 0.18);
}

/* 竖排装饰文字 — 右上角 */
.vertical-caption {
  position: absolute;
  top: 0;
  right: -60px;
  writing-mode: vertical-rl;
  text-orientation: mixed;
  color: rgba(242, 239, 230, 0.18);
  font-family: "Noto Serif SC", serif;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.2em;
  line-height: 2.4;
  pointer-events: none;
}

@media (max-width: 900px) {
  .vertical-caption {
    display: none;
  }
}

@media (max-width: 720px) {
  h1 {
    font-size: clamp(42px, 13vw, 80px);
  }

  .hero-actions {
    flex-direction: column;
    align-items: flex-start;
  }

  .primary-action,
  .secondary-action {
    width: min(260px, 100%);
  }
}
</style>
