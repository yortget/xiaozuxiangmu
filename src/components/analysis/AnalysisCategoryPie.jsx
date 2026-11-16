import { useMemo } from 'react'
import { useEchart } from '../../hooks/useEchart.js'
import '../../styles/chart-card.css'

const PALETTE = ['#d4b371', '#3d7a6b', '#a07050', '#6b8a9e', '#9b6b8a', '#c8960f', '#c8a090']

export default function AnalysisCategoryPie({ className = '', data }) {
  const option = useMemo(
    () => ({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        formatter: '{b} : {c} 篇 ({d}%)',
        backgroundColor: 'rgba(254, 252, 248, 0.95)',
        borderColor: 'rgba(139, 105, 20, 0.15)',
        borderWidth: 1,
        textStyle: { color: '#2c2416', fontSize: 12, fontFamily: 'inherit' },
      },
      series: [
        {
          name: '合规主题',
          type: 'pie',
          radius: ['15%', '70%'],
          center: ['50%', '50%'],
          roseType: 'radius',
          itemStyle: { borderRadius: 5 },
          label: { show: data.length <= 10, color: '#dcd0b9', fontSize: 11, formatter: '{b}\n{c}篇' },
          labelLine: {
            lineStyle: { color: 'rgba(139, 105, 20, 0.2)' },
            smooth: 0.2,
            length: 10,
            length2: 12,
          },
          data,
        },
      ],
      color: PALETTE,
    }),
    [data],
  )

  const chartRef = useEchart(option)

  return (
    <div className={`chart-card ${className}`.trim()}>
      <h3>合规主题类别分布</h3>
      <div ref={chartRef} className="chart-container" role="img" aria-label="合规主题类别玫瑰图" />
    </div>
  )
}
