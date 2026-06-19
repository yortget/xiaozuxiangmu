<template>
  <footer class="home-footer">
    <div class="geo-divider"></div>
    <div class="footer-body">
      <strong>紫金矿业跨境合规平台</strong>
      <p>面向课程项目的跨境矿业合规文本采集、分析与可视化展示原型</p>
      <nav aria-label="页脚导航">
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/library">文本库</RouterLink>
        <RouterLink to="/analysis">分析</RouterLink>
        <RouterLink to="/about">关于</RouterLink>
      </nav>
      <small>2026 Sanya Zijin Mining Cross-border Compliance Platform</small>
    </div>
    <span class="watermark-seal" aria-hidden="true">紫金</span>
  </footer>
</template>

<style scoped>
.home-footer {
  position: relative;
  padding: 0 clamp(20px, 5vw, 64px) 64px;
  background: #fefcf8;
  color: var(--color-text);
  overflow: hidden;
}

.footer-body {
  max-width: 640px;
  margin: 0 auto;
  padding-top: 60px;
  text-align: center;
}

strong {
  display: block;
  font-family: "Noto Serif SC", serif;
  font-size: 22px;
  font-weight: 700;
  color: #2c2416;
}

p {
  margin: 12px 0 28px;
  color: var(--color-muted);
  font-size: 14px;
  line-height: 1.7;
}

nav {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 24px;
  margin-bottom: 20px;
}

nav a {
  color: #5a4e38;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
  transition: color 0.28s;
}

nav a:hover {
  color: var(--color-gold);
}

small {
  display: block;
  color: rgba(44, 36, 22, 0.35);
  font-size: 12px;
}

/* 水印印章 */
.watermark-seal {
  position: absolute;
  right: -10px;
  bottom: -20px;
  display: grid;
  place-items: center;
  width: 140px;
  height: 140px;
  border: 3px solid rgba(139, 105, 20, 0.08);
  border-radius: 2px;
  color: rgba(139, 105, 20, 0.06);
  font-family: "Noto Serif SC", serif;
  font-size: 56px;
  font-weight: 900;
  transform: rotate(-10deg);
  pointer-events: none;
}

@media (max-width: 640px) {
  .watermark-seal {
    display: none;
  }
}
</style>
