<template>
  <aside class="map-panel" :class="{ 'is-open': selected }">
    <div class="panel-inner">
      <button class="panel-close" @click="$emit('close')" aria-label="关闭">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>

      <template v-if="selected">
        <h2 class="panel-region-name">
          <span class="seal-stamp gold">{{ selected.name.charAt(0) }}</span>
          {{ selected.name }}
        </h2>

        <div class="panel-stats">
          <div class="stat-item">
            <span class="stat-value">{{ selected.count }}</span>
            <span class="stat-label">合规文献</span>
          </div>
          <div class="stat-item risk-high">
            <span class="stat-value">{{ selected.high }}</span>
            <span class="stat-label">高风险</span>
          </div>
          <div class="stat-item risk-mid">
            <span class="stat-value">{{ selected.medium }}</span>
            <span class="stat-label">中风险</span>
          </div>
          <div class="stat-item risk-low">
            <span class="stat-value">{{ selected.low }}</span>
            <span class="stat-label">低风险</span>
          </div>
        </div>

        <!-- 风险条 -->
        <div class="risk-bar-wrap">
          <div class="risk-bar">
            <div class="risk-seg high" :style="{ width: highPct + '%' }"></div>
            <div class="risk-seg mid" :style="{ width: midPct + '%' }"></div>
            <div class="risk-seg low" :style="{ width: lowPct + '%' }"></div>
          </div>
        </div>

        <!-- 关键词标签 -->
        <div v-if="selected.keywords && selected.keywords.length" class="panel-keywords">
          <h4>高频关键词</h4>
          <div class="keyword-tags">
            <span v-for="kw in selected.keywords" :key="kw" class="kw-tag">{{ kw }}</span>
          </div>
        </div>

        <!-- 文献列表摘要 -->
        <div v-if="selected.docs && selected.docs.length" class="panel-docs">
          <h4>相关文献</h4>
          <ul>
            <li v-for="doc in selected.docs.slice(0, 5)" :key="doc.id">
              <RouterLink :to="`/library?search=${encodeURIComponent(doc.title.slice(0, 6))}`">
                {{ doc.title }}
              </RouterLink>
              <span class="doc-risk" :class="'risk-' + doc.riskLevel">{{ doc.riskLevel }}风险</span>
            </li>
          </ul>
        </div>
      </template>

      <div v-else class="panel-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="6" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <p>点击地图上的标记<br/>查看地区合规详情</p>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  selected: { type: Object, default: null },
})

defineEmits(['close'])

const total = computed(() => {
  if (!props.selected) return 1
  return props.selected.high + props.selected.medium + props.selected.low || 1
})
const highPct = computed(() => props.selected ? Math.round((props.selected.high / total.value) * 100) : 0)
const midPct = computed(() => props.selected ? Math.round((props.selected.medium / total.value) * 100) : 0)
const lowPct = computed(() => props.selected ? Math.round((props.selected.low / total.value) * 100) : 0)
</script>

<style scoped>
.map-panel {
  position: sticky;
  top: 100px;
  min-width: 300px;
  max-width: 360px;
  border-radius: 2px;
  border: 1px solid rgba(139, 105, 20, 0.1);
  background: #fefcf8;
  box-shadow: 0 2px 12px rgba(44, 36, 22, 0.05);
  transition: box-shadow 0.3s var(--ease-premium), border-color 0.3s var(--ease-premium);
}

.map-panel.is-open {
  box-shadow: 0 8px 32px rgba(44, 36, 22, 0.1);
  border-color: rgba(139, 105, 20, 0.25);
}

/* 面板内容过渡 */
.panel-inner > :first-child:not(.panel-close) {
  animation: panel-fade-in 0.35s var(--ease-premium);
}

@keyframes panel-fade-in {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

.panel-inner {
  padding: 28px 24px 24px;
  position: relative;
}

.panel-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border: 0;
  background: transparent;
  color: var(--color-muted);
  cursor: pointer;
  border-radius: 2px;
  transition: background 0.2s;
}
.panel-close:hover { background: rgba(139, 105, 20, 0.08); }
.panel-close svg { width: 18px; height: 18px; }

.panel-region-name {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 20px;
  font-size: 20px;
  font-weight: 900;
  color: #2c2416;
  letter-spacing: 0.04em;
}

/* 统计 */
.panel-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 16px;
}
.stat-item {
  text-align: center;
  padding: 10px 4px;
  border-radius: 2px;
  background: rgba(139, 105, 20, 0.04);
}
.stat-value {
  display: block;
  font-size: 22px;
  font-weight: 900;
  color: #2c2416;
  line-height: 1.2;
}
.stat-label {
  display: block;
  font-size: 10px;
  font-weight: 600;
  color: var(--color-muted);
  margin-top: 2px;
}
.stat-item.risk-high .stat-value { color: #c04040; }
.stat-item.risk-mid .stat-value { color: #c8960f; }
.stat-item.risk-low .stat-value { color: #3d7a6b; }

/* 风险条 */
.risk-bar-wrap { margin-bottom: 20px; }
.risk-bar {
  display: flex;
  height: 6px;
  border-radius: 3px;
  overflow: hidden;
  background: rgba(139, 105, 20, 0.06);
}
.risk-seg.high { background: #c04040; }
.risk-seg.mid { background: #c8960f; }
.risk-seg.low { background: #3d7a6b; }

/* 关键词 */
.panel-keywords h4,
.panel-docs h4 {
  font-size: 12px;
  font-weight: 700;
  color: var(--color-muted);
  margin: 0 0 10px;
  letter-spacing: 0.06em;
}
.keyword-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 20px;
}
.kw-tag {
  padding: 3px 10px;
  border-radius: 2px;
  background: rgba(139, 105, 20, 0.06);
  color: var(--color-gold);
  font-size: 11px;
  font-weight: 700;
}

/* 文献 */
.panel-docs ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}
.panel-docs li {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 2px;
  background: rgba(139, 105, 20, 0.03);
  font-size: 12px;
  line-height: 1.5;
}
.panel-docs a {
  color: #2c2416;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.2s;
}
.panel-docs a:hover { color: var(--color-gold); }
.doc-risk {
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 2px;
}
.doc-risk.risk-高 { background: rgba(192, 64, 64, 0.1); color: #c04040; }
.doc-risk.risk-中 { background: rgba(200, 150, 15, 0.1); color: #c8960f; }
.doc-risk.risk-低 { background: rgba(61, 122, 107, 0.1); color: #3d7a6b; }

/* 空态 */
.panel-empty {
  text-align: center;
  padding: 32px 0 8px;
  color: var(--color-muted);
}
.panel-empty svg {
  width: 40px;
  height: 40px;
  margin-bottom: 12px;
  opacity: 0.35;
}
.panel-empty p {
  font-size: 12px;
  line-height: 1.7;
  font-weight: 600;
  color: rgba(44, 36, 22, 0.35);
}
</style>
