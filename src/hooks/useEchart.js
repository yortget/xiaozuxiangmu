import { useEffect, useRef } from 'react'
import echarts from '../lib/echarts.js'
import { canvasDpr, easeMotion, motionEnter } from '../lib/motion.js'
import { useFirstEntrance } from '../components/RouteEntrance.jsx'
import { useFxEnabled } from '../components/Fx.jsx'

export function useEchart(option) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)
  const fx = useFxEnabled()
  const firstEntrance = useFirstEntrance()

  useEffect(() => {
    const element = containerRef.current
    if (!element) return undefined
    const chart = echarts.init(element, null, { devicePixelRatio: canvasDpr() })
    chartRef.current = chart
    const observer = new ResizeObserver(() => {
      if (element.clientWidth && element.clientHeight) chart.resize()
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      chart.dispose()
      chartRef.current = null
    }
  }, [])

  useEffect(() => {
    chartRef.current?.setOption({
      ...option,
      animation: fx && firstEntrance,
      animationDuration: motionEnter,
      animationDurationUpdate: motionEnter,
      animationEasing: easeMotion,
      animationEasingUpdate: easeMotion,
    })
  }, [option, fx, firstEntrance])

  return containerRef
}
