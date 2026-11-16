import { useEffect, useRef } from 'react'
import echarts from '../lib/echarts.js'

/**
 * ECharts 生命周期封装：挂载初始化、容器尺寸自适应、卸载销毁，
 * option 变化时增量 setOption（等价于 Vue 版本的 watch + ResizeObserver）。
 */
export function useEchart(option) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)

  useEffect(() => {
    const element = containerRef.current
    if (!element) return undefined

    const chart = echarts.init(element)
    chartRef.current = chart
    chart.setOption(option)

    const observer = new ResizeObserver(() => chart.resize())
    observer.observe(element.parentElement || element)

    return () => {
      observer.disconnect()
      chart.dispose()
      chartRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    chartRef.current?.setOption(option)
  }, [option])

  return containerRef
}
