<template>
  <div class="chart-card">
    <h3>合规主题类别分布</h3>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  data: {
    type: Array,
    required: true,
  },
})

const chartRef = ref(null)
let chartInstance = null
let resizeObserver = null

const initChart = () => {
  if (!chartRef.value) return

  chartInstance = echarts.init(chartRef.value)

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      formatter: '{b} : {c} 篇 ({d}%)',
      backgroundColor: 'rgba(254, 252, 248, 0.95)',
      borderColor: 'rgba(139, 105, 20, 0.15)',
      borderWidth: 1,
      textStyle: {
        color: '#2c2416',
        fontSize: 12,
        fontFamily: 'inherit',
      },
    },
    series: [
      {
        name: '合规主题',
        type: 'pie',
        radius: ['15%', '70%'],
        center: ['50%', '50%'],
        roseType: 'radius',
        itemStyle: {
          borderRadius: 5,
        },
        label: {
          show: true,
          color: '#5a4e38',
          fontSize: 11,
          formatter: '{b}\n{c}篇',
        },
        labelLine: {
          lineStyle: {
            color: 'rgba(139, 105, 20, 0.2)',
          },
          smooth: 0.2,
          length: 10,
          length2: 12,
        },
        data: props.data,
      },
    ],
    // 调色盘选用和金黑色调一致的深空渐变系
    color: [
      '#b8860b', // 铜金
      '#3d7a6b', // 崖州青
      '#a07050', // 矿砂褐
      '#6b8a9e', // 石蓝
      '#9b6b8a', // 紫铜
      '#c8960f', // 浅铜金
      '#c8a090', // 暖珊瑚
    ],
  }

  chartInstance.setOption(option)
}

watch(
  () => props.data,
  (newData) => {
    if (chartInstance) {
      chartInstance.setOption({
        series: [{ data: newData }],
      })
    }
  },
  { deep: true },
)

onMounted(() => {
  initChart()

  // 监听容器大小改变自适应
  if (window.ResizeObserver && chartRef.value) {
    resizeObserver = new ResizeObserver(() => {
      chartInstance?.resize()
    })
    // 监听图表外层的容器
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
