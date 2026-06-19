<template>
  <section class="cta-section">
    <div class="geo-divider"></div>
    <div class="cta-panel">
      <h2><span class="cn-num">叁</span>开始构建跨境合规文本资料库</h2>
      <p>继续完善资料库、详情页和文本分析页，就可以形成完整的课程项目展示成果。</p>
      <div>
        <RouterLink to="/library">进入资料库</RouterLink>
        <a href="#about">查看项目说明</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cta-section {
  padding: 104px clamp(20px, 5vw, 64px);
  background: var(--color-bg-soft);
  color: var(--color-text);
}

.cta-panel {
  max-width: 1240px;
  margin: 0 auto;
  padding: clamp(42px, 7vw, 86px);
  border: 1px solid rgba(139, 105, 20, 0.12);
  border-radius: 2px;
  background:
    radial-gradient(circle at 82% 0%, rgba(139, 105, 20, 0.06), transparent 30%),
    radial-gradient(circle at 18% 100%, rgba(45, 107, 94, 0.04), transparent 34%),
    #fefcf8;
  text-align: center;
  box-shadow: 0 4px 24px rgba(44, 36, 22, 0.06);
}

h2 {
  max-width: 760px;
  margin: 0 auto;
  font-family: "Noto Serif SC", "SimSun", serif;
  font-size: clamp(32px, 4.5vw, 56px);
  font-weight: 700;
  line-height: 1.12;
  color: #2c2416;
}

p {
  max-width: 620px;
  margin: 18px auto 36px;
  color: var(--color-muted);
  font-size: 18px;
  line-height: 1.8;
}

.cta-panel div {
  display: flex;
  justify-content: center;
  gap: 16px;
}

a {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  padding: 0 28px;
  border-radius: 2px;
  font-weight: 700;
  text-decoration: none;
  transition:
    transform 0.28s var(--ease-premium),
    background 0.28s var(--ease-premium),
    border-color 0.28s var(--ease-premium);
}

a:first-child {
  background: var(--color-gold);
  color: #fefcf8;
  box-shadow: 0 4px 16px rgba(139, 105, 20, 0.25);
}

a:last-child {
  border: 1px solid rgba(139, 105, 20, 0.22);
  color: #5a4e38;
}

a:hover {
  transform: translateY(-2px);
}

a:first-child:hover {
  background: #9e7917;
}

a:last-child:hover {
  border-color: rgba(139, 105, 20, 0.5);
  background: rgba(139, 105, 20, 0.06);
}

@media (max-width: 640px) {
  .cta-panel div {
    display: grid;
  }
  a {
    justify-content: center;
  }
}
</style>
