<template>
  <div class="chart-card">
    <h3>业务环节关联度分析</h3>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import * as echarts from "echarts";
const props = defineProps({
  data: {
    type: Array,
    required: true,
  },
});

const chartRef = ref(null);
let chartInstance = null;
let resizeObserver = null;

function renderChart() {
  if (!chartInstance || !props.data.length) return;
  const sortedData = [...props.data].sort((a, b) => a.value - b.value);
  const yData = sortedData.map(item => item.name);
  const xData = sortedData.map(item => item.value);

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "shadow",
      },
      backgroundColor: "rgba(254, 252, 248, 0.95)",
      borderColor: "rgba(139, 105, 20, 0.15)",
      borderWidth: 1,
      textStyle: {
        color: "#2c2416",
        fontSize: 12,
        fontFamily: "inherit",
      },
    },
    grid: {
      left: "3%",
      right: "6%",
      bottom: "3%",
      top: "5%",
      containLabel: true,
    },
    xAxis: {
      type: "value",
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: {
        lineStyle: {
          color: "rgba(139, 105, 20, 0.06)",
        },
      },
      axisLine: {
        color: "rgba(44, 36, 22, 0.5)",
      },
    },
    yAxis: {
      type: "category",
      data: yData,
      axisLine: {
        lineStyle: {
          color: "rgba(139, 105, 20, 0.1)",
        },
      },
      axisTick: { show: false },
      axisLabel: {
        color: "#5a4e38",
        fontSize: 11,
      },
    },
    series: [
      {
        name: "文献关联数",
        type: "bar",
        barWidth: "42%",
        data: xData,
        itemStyle: {
          borderRadius: [0, 4, 4, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: "rgba(184, 134, 11, 0.08)" },
            { offset: 1, color: "#b8860b" },
          ]),
        },
      },
    ],
  };
  chartInstance.setOption(option);
}

const initChart = () => {
  if (!chartRef.value) return;
  chartInstance = echarts.init(chartRef.value);
  renderChart();
};

watch(
  () => props.data,
  () => {
    renderChart();
  },
  { deep: true }
);

onMounted(() => {
  initChart();
  if (window.ResizeObserver && chartRef.value) {
    resizeObserver = new ResizeObserver(() => {
      chartInstance?.resize();
    });
    const parent = chartRef.value.parentElement;
    if (parent) resizeObserver.observe(parent);
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  chartInstance?.dispose();
});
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
