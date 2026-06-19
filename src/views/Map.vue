<template>
  <main class="map-page">
    <SubpageBgVideo src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260403_050628_c4e32401-fab4-4a27-b7a8-6e9291cd5959.mp4" />

    <section class="map-shell">
      <!-- 标题区 -->
      <header class="map-header analysis-motion reveal-hero">
        <h1>跨境合规地图</h1>
        <p>共 {{ totalDocs }} 篇文献覆盖 {{ regions.length }} 个地区 · 点击标记查看详情</p>
      </header>

      <!-- 地图 + 侧栏 -->
      <div class="map-layout">
        <MapGlobe
          class="analysis-motion reveal-map"
          :markers="regionMarkers"
          @select-region="selectRegion"
        />
        <MapPanel
          :selected="selectedRegion"
          @close="selectedRegion = null"
        />
      </div>
    </section>

    <LibraryFooter />
  </main>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import docs from '../data/complianceDocs.json'
import SubpageBgVideo from '../components/gonggongzujian/SubpageBgVideo.vue'
import LibraryFooter from '../components/library/LibraryFooter.vue'
import MapGlobe from '../components/map/MapGlobe.vue'
import MapPanel from '../components/map/MapPanel.vue'

const selectedRegion = ref(null)
const totalDocs = computed(() => docs.length)

// 按地区聚合数据
const regionData = computed(() => {
  const map = {}
  docs.forEach((doc) => {
    if (!doc.region) return
    if (!map[doc.region]) {
      map[doc.region] = { name: doc.region, count: 0, high: 0, medium: 0, low: 0, keywords: new Set(), docs: [] }
    }
    const r = map[doc.region]
    r.count++
    if (doc.riskLevel === '高') r.high++
    else if (doc.riskLevel === '中') r.medium++
    else r.low++
    doc.keywords.forEach((k) => r.keywords.add(k))
    r.docs.push({ id: doc.id, title: doc.title, riskLevel: doc.riskLevel })
  })
  // 转换 Set → Array
  return Object.values(map).map((r) => ({
    ...r,
    keywords: [...r.keywords].slice(0, 8),
    docs: r.docs.sort((a, b) => {
      const order = { 高: 0, 中: 1, 低: 2 }
      return order[a.riskLevel] - order[b.riskLevel]
    }),
  }))
})

const regions = computed(() => regionData.value.map((r) => r.name))

const regionMarkers = computed(() => regionData.value)

function selectRegion(region) {
  selectedRegion.value = region
}

// 滚动渐显
const observedElements = new WeakSet()
let revealObserver
const setupMapMotion = () => {
  if (typeof window === 'undefined') return
  const targets = document.querySelectorAll('.map-page .analysis-motion')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const canObserve = 'IntersectionObserver' in window
  if (reduceMotion || !canObserve) { targets.forEach((el) => el.classList.add('is-visible')); return }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver?.unobserve(entry.target) }
      })
    }, { threshold: 0.08, rootMargin: '80px 0px 80px 0px' })
  }
  targets.forEach((el) => {
    if (!(el instanceof HTMLElement) || observedElements.has(el)) return
    observedElements.add(el)
    revealObserver.observe(el)
  })
}

onMounted(async () => { await nextTick(); setupMapMotion() })
onBeforeUnmount(() => { revealObserver?.disconnect() })
</script>

<style scoped>
.map-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  color: var(--color-text);
}

.map-page::before {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(139, 105, 20, 0.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(139, 105, 20, 0.025) 1px, transparent 1px);
  background-size: 80px 80px;
  mask-image: linear-gradient(180deg, #000 0%, rgba(0,0,0,0.7) 50%, transparent 100%);
  content: '';
}

.map-shell {
  position: relative;
  z-index: 1;
  width: min(1440px, calc(100% - 48px));
  margin: 0 auto;
  padding: clamp(60px, 8vw, 100px) 0 92px;
}

/* 标题 */
.map-header {
  margin-bottom: clamp(28px, 4vw, 44px);
}
.map-header h1 {
  font-size: clamp(28px, 5vw, 44px);
  font-weight: 900;
  margin: 0 0 8px;
  color: #2c2416;
  letter-spacing: 0.03em;
}
.map-header p {
  font-size: 14px;
  color: var(--color-muted);
  margin: 0;
  font-weight: 600;
}

/* 地图 + 面板布局 */
.map-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: clamp(20px, 2.6vw, 24px);
  align-items: start;
}

/* 渐显动效 */
.analysis-motion {
  opacity: 0;
  filter: blur(8px);
  transform: translate3d(0, 26px, 0) scale(0.99);
  transition: opacity 0.76s var(--ease-premium), filter 0.76s var(--ease-premium), transform 0.76s var(--ease-premium);
  will-change: opacity, filter, transform;
}
.analysis-motion.is-visible { opacity: 1; filter: blur(0); transform: translate3d(0, 0, 0) scale(1); }
.reveal-hero { transition-delay: 50ms; }
.reveal-map { transition-delay: 150ms; }
.reveal-panel { transition-delay: 250ms; }

@media (max-width: 980px) {
  .map-layout {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 700px) {
  .map-shell { width: min(1440px, calc(100% - 32px)); }
}
</style>
