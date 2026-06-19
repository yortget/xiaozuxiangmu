<template>
  <footer class="library-footer">
    <div class="footer-inner">
      <strong>三亚紫金矿业</strong>
      <p>通过公开文献采集与监管合规大数据，赋能跨国矿业全流程合规安全运营。</p>
      <small>© 2026 三亚紫金矿业跨境合规文本展示平台</small>
    </div>
    <span class="watermark-seal" aria-hidden="true">合规</span>
  </footer>
</template>

<style scoped>
.library-footer {
  position: relative;
  z-index: 1;
  border-top: 3px solid var(--color-gold);
  background: #fefcf8;
  color: var(--color-text);
  overflow: hidden;
}
.footer-inner {
  max-width: 640px;
  margin: 0 auto;
  padding: 54px 24px 48px;
  text-align: center;
}
strong {
  display: block;
  font-family: "Noto Serif SC", serif;
  font-size: 20px;
  font-weight: 700;
}
p {
  max-width: 480px;
  margin: 12px auto 16px;
  color: var(--color-muted);
  font-size: 14px;
  line-height: 1.65;
}
small {
  color: rgba(44, 36, 22, 0.35);
  font-size: 12px;
}
.watermark-seal {
  position: absolute;
  right: -8px;
  bottom: -16px;
  display: grid;
  place-items: center;
  width: 120px;
  height: 120px;
  border: 3px solid rgba(139, 105, 20, 0.06);
  border-radius: 2px;
  color: rgba(139, 105, 20, 0.05);
  font-family: "Noto Serif SC", serif;
  font-size: 48px;
  font-weight: 900;
  transform: rotate(-10deg);
  pointer-events: none;
}
@media (max-width: 640px) {
  .watermark-seal { display: none; }
}
</style>
