import { useMemo } from 'react'
import { useEchart } from '../../hooks/useEchart.js'
import '../../styles/chart-card.css'

export default function AnalysisRiskRadar({ className = '', data }) {
  const option = useMemo(() => {
    const maxVal = Math.max(...data.flatMap((item) => [item.high, item.medium, item.low]), 3)

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(254, 252, 248, 0.95)',
        borderColor: 'rgba(139, 105, 20, 0.15)',
        borderWidth: 1,
        textStyle: { color: '#2c2416', fontSize: 12, fontFamily: 'inherit' },
      },
      legend: {
        data: ['高风险', '中风险', '低风险'],
        bottom: '0%',
        icon: 'circle',
        textStyle: { color: '#dcd0b9', fontSize: 11 },
        itemGap: 20,
      },
      radar: {
        indicator: data.map((item) => ({ name: item.region, max: maxVal })),
        center: ['50%', '45%'],
        radius: '62%',
        shape: 'polygon',
        axisName: { color: '#dcd0b9', fontSize: 11, fontFamily: 'inherit' },
        splitArea: {
          show: true,
          areaStyle: { color: ['rgba(139, 105, 20, 0.02)', 'rgba(139, 105, 20, 0.04)'] },
        },
        splitLine: { lineStyle: { color: 'rgba(139, 105, 20, 0.08)' } },
        axisLine: { lineStyle: { color: 'rgba(139, 105, 20, 0.08)' } },
      },
      series: [
        {
          name: '地域风险评级',
          type: 'radar',
          symbol: 'circle',
          symbolSize: 4,
          data: [
            {
              value: data.map((item) => item.high),
              name: '高风险',
              itemStyle: { color: '#c04040' },
              lineStyle: { width: 2 },
              areaStyle: { color: 'rgba(192, 64, 64, 0.12)' },
            },
            {
              value: data.map((item) => item.medium),
              name: '中风险',
              itemStyle: { color: '#c8960f' },
              lineStyle: { width: 2 },
              areaStyle: { color: 'rgba(200, 150, 15, 0.12)' },
            },
            {
              value: data.map((item) => item.low),
              name: '低风险',
              itemStyle: { color: '#3d7a6b' },
              lineStyle: { width: 2 },
              areaStyle: { color: 'rgba(61, 122, 107, 0.12)' },
            },
          ],
        },
      ],
    }
  }, [data])

  const chartRef = useEchart(option)

  return (
    <div className={`chart-card ${className}`.trim()}>
      <h3>地域风险评级多维对比</h3>
      <div ref={chartRef} className="chart-container" role="img" aria-label="地区风险雷达图" />
    </div>
  )
}
