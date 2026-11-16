import { useEffect, useRef, useState } from 'react'
import echarts from '../../lib/echarts.js'
import worldGeoJson from '../../data/world.json'
import '../../styles/map-globe.css'

// 地区 → 坐标映射
const COORDS = {
  海南自贸港: [110.35, 19.2],
  中国: [116.4, 35.0],
  欧洲: [8.0, 50.0],
  北美: [-100.0, 42.0],
}

// 风险颜色
function riskColor(region) {
  if (region.high > region.low) return '#c04040'
  if (region.medium > region.low) return '#c8960f'
  return '#3d7a6b'
}

export default function MapGlobe({ className = '', markers, onSelectRegion }) {
  const chartRef = useRef(null)
  const instanceRef = useRef(null)
  const selectRef = useRef(onSelectRegion)
  const [loading, setLoading] = useState(true)

  selectRef.current = onSelectRegion

  useEffect(() => {
    const element = chartRef.current
    if (!element) return undefined

    echarts.registerMap('world', worldGeoJson)
    setLoading(false)

    const chart = echarts.init(element)
    instanceRef.current = chart

    const scatterData = markers
      .filter((region) => COORDS[region.name])
      .map((region) => ({
        name: region.name,
        value: [...COORDS[region.name], region.count],
        region,
        itemStyle: { color: riskColor(region) },
      }))

    chart.setOption({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(254, 252, 248, 0.96)',
        borderColor: 'rgba(139, 105, 20, 0.2)',
        borderWidth: 1,
        textStyle: { color: '#2c2416', fontSize: 12, fontFamily: 'inherit' },
        formatter: (params) => {
          if (!params.data || !params.data.region) return params.name
          const region = params.data.region
          return `<strong>${region.name}</strong><br/>
            文献 ${region.count} 篇<br/>
            高风险 ${region.high} · 中风险 ${region.medium} · 低风险 ${region.low}`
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
        emphasis: { disabled: true },
      },
      series: [
        {
          type: 'effectScatter',
          coordinateSystem: 'geo',
          data: scatterData,
          symbolSize: (val) => Math.max(14, Math.min(52, val[2] * 10)),
          showEffectOn: 'render',
          rippleEffect: { brushType: 'stroke', scale: 3, period: 6 },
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
    })

    chart.on('click', (params) => {
      if (params.data && params.data.region) {
        selectRef.current?.(params.data.region)
      }
    })

    const observer = new ResizeObserver(() => chart.resize())
    observer.observe(element.parentElement || element)

    return () => {
      observer.disconnect()
      chart.dispose()
      instanceRef.current = null
    }
    // 地图只需初始化一次，标记数据为静态聚合结果
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={`map-globe-card ${className}`.trim()}>
      <div ref={chartRef} className="map-chart" />
      {loading ? (
        <div className="map-loading">
          <span>地图加载中…</span>
        </div>
      ) : null}
    </div>
  )
}
