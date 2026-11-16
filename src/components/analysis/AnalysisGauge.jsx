
import { useMemo } from 'react'
import { useEchart } from '../../hooks/useEchart.js'

export default function AnalysisGauge({ value }) {
  const option = useMemo(() => ({
    series: [{
      type: 'gauge',
      startAngle: 180,
      endAngle: 0,
      center: ['50%', '69%'],
      radius: '88%',
      min: 0,
      max: 100,
      splitNumber: 10,
      axisLine: { lineStyle: { width: 11, color: [[0.3, '#dc8e86'], [0.7, '#d5b477'], [1, '#7cb7a2']] } },
      pointer: { width: 4, length: '61%', itemStyle: { color: '#eee2c8' } },
      anchor: { show: true, size: 8, itemStyle: { color: '#eee2c8' } },
      axisTick: { length: 4, distance: -17, lineStyle: { color: '#dfd6c4' } },
      splitLine: { length: 7, distance: -19, lineStyle: { color: '#dfd6c4' } },
      axisLabel: { distance: 4, color: '#e7dac5', formatter: tick => tick % 50 === 0 ? tick + '%' : '' },
      detail: { valueAnimation: false, formatter: '{value}%', offsetCenter: [0, '24%'], color: '#f7edd8', fontSize: 27, fontFamily: 'monospace' },
      data: [{ value }],
    }],
  }), [value])

  const ref = useEchart(option)
  return (
    <div className="chart-card">
      <h3>低风险文献占比</h3>
      <div className="chart-container" role="img" aria-label={'低风险文献占比 ' + value + '%'} ref={ref} />
      <ul className="chart-band-legend" aria-label="仪表盘区间">
        <li>关注 0–30%</li><li>中等 30–70%</li><li>安全 70–100%</li>
      </ul>
    </div>
  )
}
