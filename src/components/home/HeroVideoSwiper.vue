<template>
  <section class="crystal-hero" aria-hidden="true">
    <div class="crystal crystal-1"></div>
    <div class="crystal crystal-2"></div>
    <div class="crystal crystal-3"></div>
    <div class="crystal crystal-4"></div>
    <div class="crystal crystal-5"></div>
    <div class="crystal crystal-6"></div>
  </section>
</template>

<style scoped>
.crystal-hero {
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 30% 20%, rgba(139, 105, 20, 0.15), transparent 50%),
    radial-gradient(ellipse at 70% 60%, rgba(45, 107, 94, 0.1), transparent 50%),
    #1a1612;
}

.crystal {
  position: absolute;
  opacity: 0.28;
  filter: blur(0.5px);
  animation: crystal-drift 20s ease-in-out infinite alternate;
}

/* 大块铜金色菱形 — 左上 */
.crystal-1 {
  top: 8%;
  left: 5%;
  width: 280px;
  height: 280px;
  background: linear-gradient(135deg, rgba(139, 105, 20, 0.5), rgba(200, 150, 15, 0.15));
  clip-path: polygon(50% 0%, 100% 40%, 85% 100%, 15% 100%, 0% 40%);
  animation-delay: 0s;
  animation-duration: 18s;
}

/* 崖州青三角形 — 右上 */
.crystal-2 {
  top: 12%;
  right: 8%;
  width: 200px;
  height: 260px;
  background: linear-gradient(180deg, rgba(45, 107, 94, 0.45), rgba(61, 122, 107, 0.1));
  clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
  animation-delay: -4s;
  animation-duration: 22s;
}

/* 朱砂红小三角 — 中右 */
.crystal-3 {
  top: 35%;
  right: 22%;
  width: 120px;
  height: 140px;
  background: linear-gradient(225deg, rgba(192, 64, 64, 0.4), rgba(184, 64, 64, 0.08));
  clip-path: polygon(30% 0%, 100% 30%, 70% 100%, 0% 70%);
  animation-delay: -8s;
  animation-duration: 16s;
}

/* 矿砂褐平行四边形 — 左下 */
.crystal-4 {
  bottom: 15%;
  left: 20%;
  width: 180px;
  height: 160px;
  background: linear-gradient(45deg, rgba(160, 112, 80, 0.4), rgba(160, 112, 80, 0.08));
  clip-path: polygon(25% 0%, 100% 0%, 75% 100%, 0% 100%);
  animation-delay: -12s;
  animation-duration: 24s;
}

/* 紫铜色六边形 — 右下 */
.crystal-5 {
  bottom: 10%;
  right: 10%;
  width: 220px;
  height: 220px;
  background: linear-gradient(135deg, rgba(155, 107, 138, 0.35), rgba(139, 90, 122, 0.06));
  clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
  animation-delay: -6s;
  animation-duration: 20s;
}

/* 小金色碎片 — 中间 */
.crystal-6 {
  top: 50%;
  left: 45%;
  width: 60px;
  height: 60px;
  background: rgba(200, 150, 15, 0.35);
  clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
  animation-delay: -3s;
  animation-duration: 14s;
}

@keyframes crystal-drift {
  0% {
    transform: translate(0, 0) rotate(0deg) scale(1);
  }
  50% {
    transform: translate(14px, -10px) rotate(1.5deg) scale(1.04);
  }
  100% {
    transform: translate(-8px, 12px) rotate(-1deg) scale(0.96);
  }
}

@media (prefers-reduced-motion: reduce) {
  .crystal {
    animation: none;
  }
}
</style>
