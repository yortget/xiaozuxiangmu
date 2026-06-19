<template>
  <div class="gauge-card">
    <h3 class="gauge-title">平台安全低风险率</h3>
    <svg
      class="gauge-svg"
      viewBox="0 0 300 200"
      xmlns="http://www.w3.org/2000/svg"
    >
        <!--
          半圆仪表盘：圆心 (150, 140)，半径 90
          起始 180°(左) → 0°(右)，顺时针扫过 180°（经过顶部 270°）
        -->
        <defs>
          <filter id="gauge-shadow">
            <feDropShadow dx="0" dy="1" stdDeviation="2" flood-opacity="0.08" />
          </filter>
        </defs>

        <!-- 灰色底弧 -->
        <path
          :d="arcD"
          fill="none"
          stroke="rgba(139, 105, 20, 0.1)"
          stroke-width="12"
          stroke-linecap="round"
        />

        <!-- 红色段 0-30 -->
        <path
          :d="segmentD(0, 30)"
          fill="none"
          stroke="#c04040"
          stroke-width="12"
          stroke-linecap="butt"
        />
        <!-- 琥珀段 30-70 -->
        <path
          :d="segmentD(30, 70)"
          fill="none"
          stroke="#c8960f"
          stroke-width="12"
          stroke-linecap="butt"
        />
        <!-- 绿色段 70-100 -->
        <path
          :d="segmentD(70, 100)"
          fill="none"
          stroke="#3d7a6b"
          stroke-width="12"
          stroke-linecap="round"
        />

        <!-- 刻度线 -->
        <g v-for="t in tickLines" :key="'t'+t.v">
          <line
            :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2"
            stroke="rgba(44, 36, 22, 0.28)"
            :stroke-width="t.v % 20 === 0 ? 2 : 1"
            stroke-linecap="round"
          />
        </g>

        <!-- 刻度标签 -->
        <text
          v-for="l in tickLabels" :key="'l'+l.v"
          :x="l.x" :y="l.y"
          text-anchor="middle"
          dominant-baseline="middle"
          fill="rgba(44, 36, 22, 0.42)"
          font-size="10"
          font-weight="600"
        >{{ l.text }}</text>

        <!-- 指针组 — 绕圆心旋转 -->
        <g :transform="`rotate(${needleDeg}, ${CX}, ${CY})`" filter="url(#gauge-shadow)">
          <line
            :x1="CX" :y1="CY + 12"
            :x2="CX" :y2="CY - R + 16"
            stroke="#2c2416"
            stroke-width="3"
            stroke-linecap="round"
          />
          <circle :cx="CX" :cy="CY" r="8" fill="#2c2416" />
          <circle :cx="CX" :cy="CY" r="3.5" fill="#fefcf8" />
        </g>

        <!-- 中心数值 -->
        <text
          :x="CX" :y="CY + 18"
          text-anchor="middle"
          dominant-baseline="middle"
          fill="#2c2416"
          font-size="30"
          font-weight="900"
        >{{ displayValue }}%</text>

        <!-- 底部说明 -->
        <text
          :x="CX" :y="CY + 40"
          text-anchor="middle"
          dominant-baseline="middle"
          fill="rgba(44, 36, 22, 0.38)"
          font-size="10"
          font-weight="600"
        >安全级低风险比例</text>
      </svg>

      <!-- 图例 -->
      <div class="gauge-legend">
        <span class="legend-item"><i class="legend-dot risk-high"></i>关注 0-30%</span>
        <span class="legend-item"><i class="legend-dot risk-mid"></i>中等 30-70%</span>
        <span class="legend-item"><i class="legend-dot risk-low"></i>安全 70-100%</span>
      </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: { type: Number, required: true },
})

// ── 几何参数 ──
const CX = 150  // 圆心 x
const CY = 140  // 圆心 y
const R = 90    // 半径
const A0 = 180  // 起始角度（左）
const A1 = 0    // 结束角度（右），顺时针扫 180° 经顶部

// 值 → 角度 (deg)
function valToAngle(v) {
  return A0 + (Math.max(0, Math.min(100, v)) / 100) * (A1 + 360 - A0)
  // A0=180, A1=0 → span = 360-180 = 180°, 即 180 + v/100*180
}

// 角度 → 坐标
function angleToXY(deg) {
  const rad = (deg * Math.PI) / 180
  return { x: CX + R * Math.cos(rad), y: CY + R * Math.sin(rad) }
}

// 整条底弧路径
const arcD = computed(() => {
  const s = angleToXY(A0)
  const e = angleToXY(A1)
  return `M${s.x},${s.y} A${R},${R} 0 0 1 ${e.x},${e.y}`
})

// 分段弧线路径
function segmentD(fromVal, toVal) {
  const s = angleToXY(valToAngle(fromVal))
  const e = angleToXY(valToAngle(toVal))
  return `M${s.x},${s.y} A${R},${R} 0 0 1 ${e.x},${e.y}`
}

// 刻度线（每 10 一条）
const tickLines = computed(() => {
  const lines = []
  for (let v = 0; v <= 100; v += 10) {
    const deg = valToAngle(v)
    const rad = (deg * Math.PI) / 180
    const inner = R - 10
    const outer = R + 6
    lines.push({
      v,
      x1: (CX + inner * Math.cos(rad)).toFixed(1),
      y1: (CY + inner * Math.sin(rad)).toFixed(1),
      x2: (CX + outer * Math.cos(rad)).toFixed(1),
      y2: (CY + outer * Math.sin(rad)).toFixed(1),
    })
  }
  return lines
})

// 刻度标签（两端 + 中间）
const tickLabels = computed(() => {
  return [
    { v: 0, text: '0%', ...angleToXY(valToAngle(0)) },
    { v: 50, text: '中', ...angleToXY(valToAngle(50)) },
    { v: 100, text: '安全', ...angleToXY(valToAngle(100)) },
  ].map((p) => {
    const rad = (valToAngle(p.v) * Math.PI) / 180
    const dist = R + 20
    return {
      ...p,
      x: (CX + dist * Math.cos(rad)).toFixed(1),
      y: (CY + dist * Math.sin(rad)).toFixed(1),
    }
  })
})

// 指针角度
const needleDeg = computed(() => valToAngle(props.value))

// 显示值
const displayValue = computed(() => Math.round(props.value))
</script>

<style scoped>
.gauge-card {
  padding: clamp(18px, 3vw, 26px) clamp(20px, 3vw, 28px);
  border-radius: 2px;
  border: 1px solid rgba(139, 105, 20, 0.1);
  background: #fefcf8;
  box-shadow: 0 2px 12px rgba(44, 36, 22, 0.05);
  box-sizing: border-box;
  height: 380px;
  display: flex;
  flex-direction: column;
}

.gauge-title {
  font-size: 15px;
  font-weight: 700;
  margin: 0 0 6px;
  color: #2c2416;
  letter-spacing: 0.05em;
  flex-shrink: 0;
}

.gauge-svg {
  display: block;
  width: 100%;
  flex: 1;
  min-height: 0;
}

/* 指针旋转过渡 */
.gauge-svg g[filter] {
  transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
  transform-origin: 150px 140px;
}

/* 图例 */
.gauge-legend {
  display: flex;
  gap: 16px;
  margin-top: 4px;
  justify-content: center;
  flex-shrink: 0;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  font-weight: 600;
  color: rgba(44, 36, 22, 0.45);
}

.legend-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-dot.risk-high { background: #c04040; }
.legend-dot.risk-mid  { background: #c8960f; }
.legend-dot.risk-low  { background: #3d7a6b; }
</style>
