<template>
  <div class="map-globe-card">
    <div ref="chartRef" class="map-chart"></div>
    <!-- 加载遮罩 -->
    <div v-if="loading" class="map-loading">
      <span>地图加载中…</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import worldGeoJson from '../../data/world.json'

const props = defineProps({
  markers: { type: Array, required: true },
})

const emit = defineEmits(['select-region'])

const chartRef = ref(null)
const loading = ref(true)
let chartInstance = null
let resizeObserver = null

// 地区 → 坐标映射
const COORDS = {
  '海南自贸港': [110.35, 19.2],
  '中国': [116.4, 35.0],
  '欧洲': [8.0, 50.0],
  '北美': [-100.0, 42.0],
}

// 风险颜色
function riskColor(region) {
  if (region.high > region.low) return '#c04040'
  if (region.medium > region.low) return '#c8960f'
  return '#3d7a6b'
}

function initChart() {
  if (!chartRef.value) return

  echarts.registerMap('world', worldGeoJson)
  loading.value = false

  chartInstance = echarts.init(chartRef.value)

  const scatterData = props.markers
    .filter((r) => COORDS[r.name])
    .map((r) => ({
      name: r.name,
      value: [...COORDS[r.name], r.count],
      region: r,
      itemStyle: { color: riskColor(r) },
    }))

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(254, 252, 248, 0.96)',
      borderColor: 'rgba(139, 105, 20, 0.2)',
      borderWidth: 1,
      textStyle: { color: '#2c2416', fontSize: 12, fontFamily: 'inherit' },
      formatter: (p) => {
        if (!p.data || !p.data.region) return p.name
        const r = p.data.region
        return `<strong>${r.name}</strong><br/>
          文献 ${r.count} 篇<br/>
          高风险 ${r.high} · 中风险 ${r.medium} · 低风险 ${r.low}`
      },
    },
    geo: {
      map: 'world',
      roam: true,
      zoom: 1.2,
      center: [30, 30],
      silent: true,
      itemStyle: {
        areaColor: '#e8e0d2',
        borderColor: 'rgba(139, 105, 20, 0.18)',
        borderWidth: 0.5,
      },
      emphasis: {
        disabled: true,
      },
    },
    series: [
      {
        type: 'effectScatter',
        coordinateSystem: 'geo',
        data: scatterData,
        symbolSize: (val) => Math.max(14, Math.min(52, val[2] * 10)),
        showEffectOn: 'render',
        rippleEffect: {
          brushType: 'stroke',
          scale: 3,
          period: 6,
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{b}',
          color: '#2c2416',
          fontSize: 12,
          fontWeight: '700',
          fontFamily: 'inherit',
          distance: 8,
        },
        itemStyle: {
          shadowBlur: 8,
          shadowColor: 'rgba(44, 36, 22, 0.25)',
        },
      },
    ],
  }

  chartInstance.setOption(option)

  // 点击地区弹出详情
  chartInstance.on('click', (params) => {
    if (params.data && params.data.region) {
      emit('select-region', params.data.region)
    }
  })
}

onMounted(async () => {
  await nextTick()
  initChart()

  if (window.ResizeObserver && chartRef.value) {
    resizeObserver = new ResizeObserver(() => chartInstance?.resize())
    resizeObserver.observe(chartRef.value.parentElement || chartRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  chartInstance?.dispose()
})
</script>

<style scoped>
.map-globe-card {
  position: relative;
  height: 520px;
  border-radius: 2px;
  border: 1px solid rgba(139, 105, 20, 0.1);
  background: #fefcf8;
  box-shadow: 0 2px 12px rgba(44, 36, 22, 0.05);
  overflow: hidden;
}

.map-chart {
  width: 100%;
  height: 100%;
}

.map-loading {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fefcf8;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 600;
}
</style>
