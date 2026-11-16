/**
 * 按需引入 ECharts（只注册平台实际用到的图表与组件），
 * 相比 `import * as echarts from 'echarts'` 可减少约一半体积。
 */
import * as echarts from 'echarts/core'
import { BarChart, EffectScatterChart, PieChart, RadarChart } from 'echarts/charts'
import {
  GeoComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([
  BarChart,
  EffectScatterChart,
  PieChart,
  RadarChart,
  GeoComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  CanvasRenderer,
])

export const graphic = echarts.graphic
export default echarts
