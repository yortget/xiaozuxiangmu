<template>
  <div class="chart-card">
    <h3>地域风险评级多维对比</h3>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  data: {
    type: Array,
    required: true, // 结构：[{ region: '海南自贸港', high: 2, medium: 1, low: 4 }]
  },
})

const chartRef = ref(null)
let chartInstance = null
let resizeObserver = null

const initChart = () => {
  if (!chartRef.value) return

  chartInstance = echarts.init(chartRef.value)

  const regions = props.data.map(item => item.region)
  const maxVal = Math.max(...props.data.flatMap(item => [item.high, item.medium, item.low]), 3)

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(254, 252, 248, 0.95)',
      borderColor: 'rgba(139, 105, 20, 0.15)',
      borderWidth: 1,
      textStyle: {
        color: '#2c2416',
        fontSize: 12,
        fontFamily: 'inherit',
      },
    },
    legend: {
      data: ['高风险', '中风险', '低风险'],
      bottom: '0%',
      icon: 'circle',
      textStyle: {
        color: '#5a4e38',
        fontSize: 11,
      },
      itemGap: 20,
    },
    radar: {
      indicator: regions.map(name => ({ name, max: maxVal })),
      center: ['50%', '45%'],
      radius: '62%',
      shape: 'polygon',
      axisName: {
        color: '#5a4e38',
        fontSize: 11,
        fontFamily: 'inherit',
      },
      splitArea: {
        show: true,
        areaStyle: {
          color: ['rgba(139, 105, 20, 0.02)', 'rgba(139, 105, 20, 0.04)'],
        },
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(139, 105, 20, 0.08)',
        },
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(139, 105, 20, 0.08)',
        },
      },
    },
    series: [
      {
        name: '地域风险评级',
        type: 'radar',
        symbol: 'circle',
        symbolSize: 4,
        data: [
          {
            value: props.data.map(item => item.high),
            name: '高风险',
            itemStyle: { color: '#c04040' },
            lineStyle: { width: 2 },
            areaStyle: {
              color: 'rgba(192, 64, 64, 0.12)',
            },
          },
          {
            value: props.data.map(item => item.medium),
            name: '中风险',
            itemStyle: { color: '#c8960f' },
            lineStyle: { width: 2 },
            areaStyle: {
              color: 'rgba(200, 150, 15, 0.12)',
            },
          },
          {
            value: props.data.map(item => item.low),
            name: '低风险',
            itemStyle: { color: '#3d7a6b' },
            lineStyle: { width: 2 },
            areaStyle: {
              color: 'rgba(61, 122, 107, 0.12)',
            },
          },
        ],
      },
    ],
  }

  chartInstance.setOption(option)
}

watch(
  () => props.data,
  (newData) => {
    if (chartInstance) {
      const maxVal = Math.max(...newData.flatMap(item => [item.high, item.medium, item.low]), 3)
      chartInstance.setOption({
        radar: {
          indicator: newData.map(item => ({ name: item.region, max: maxVal })),
        },
        series: [
          {
            data: [
              { value: newData.map(item => item.high), name: '高风险' },
              { value: newData.map(item => item.medium), name: '中风险' },
              { value: newData.map(item => item.low), name: '低风险' },
            ],
          },
        ],
      })
    }
  },
  { deep: true },
)

onMounted(() => {
  initChart()

  if (window.ResizeObserver && chartRef.value) {
    resizeObserver = new ResizeObserver(() => {
      chartInstance?.resize()
    })
    const parent = chartRef.value.parentElement
    if (parent) resizeObserver.observe(parent)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  chartInstance?.dispose()
})
</script>

<style scoped>
.chart-card {
  padding: clamp(20px, 3vw, 28px);
  border-radius: 2px;
  border: 1px solid rgba(139, 105, 20, 0.1);
  background: #fefcf8;
  box-shadow: 0 2px 12px rgba(44, 36, 22, 0.05);
  display: flex;
  flex-direction: column;
  height: 380px;
}

h3 {
  font-size: 15px;
  font-weight: 700;
  margin: 0 0 16px;
  color: #2c2416;
  letter-spacing: 0.05em;
}

.chart-container {
  flex-grow: 1;
  width: 100%;
  height: 100%;
}
</style>
