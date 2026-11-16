import { useMemo } from 'react'
import { graphic } from '../../lib/echarts.js'
import { useEchart } from '../../hooks/useEchart.js'
import '../../styles/chart-card.css'

export default function AnalysisStageBar({ className = '', data }) {
  const option = useMemo(() => {
    const sorted = [...data].sort((a, b) => a.value - b.value)
    const yData = sorted.map((item) => item.name)
    const xData = sorted.map((item) => item.value)

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(254, 252, 248, 0.95)',
        borderColor: 'rgba(139, 105, 20, 0.15)',
        borderWidth: 1,
        textStyle: { color: '#2c2416', fontSize: 12, fontFamily: 'inherit' },
      },
      grid: { left: '3%', right: '6%', bottom: '3%', top: '5%', containLabel: true },
      xAxis: {
        type: 'value',
        axisTick: { show: false },
        axisLabel: { color: '#dcd0b9' },
        splitLine: { lineStyle: { color: '#515c50' } },
        axisLine: { show: false },
      },
      yAxis: {
        type: 'category',
        data: yData,
        axisLine: { lineStyle: { color: '#788174' } },
        axisTick: { show: false },
        axisLabel: { color: '#dcd0b9', fontSize: 11 },
      },
      series: [
        {
          name: '文献关联数',
          type: 'bar',
          barWidth: '42%',
          data: xData,
          itemStyle: {
            borderRadius: [0, 4, 4, 0],
            color: new graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#657e67' },
              { offset: 1, color: '#d4b371' },
            ]),
          },
        },
      ],
    }
  }, [data])

  const chartRef = useEchart(option)

  return (
    <div className={`chart-card ${className}`.trim()}>
      <h3>业务环节关联度分析</h3>
      <div ref={chartRef} className="chart-container" role="img" aria-label="业务环节关联条形图" />
    </div>
  )
}
