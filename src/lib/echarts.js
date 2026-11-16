
import * as echarts from 'echarts/core'
import { BarChart, EffectScatterChart, GaugeChart, PieChart, RadarChart, ScatterChart } from 'echarts/charts'
import { GeoComponent, GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([
  BarChart, EffectScatterChart, GaugeChart, PieChart, RadarChart, ScatterChart,
  GeoComponent, GridComponent, LegendComponent, TooltipComponent, CanvasRenderer,
])

export const graphic = echarts.graphic
export default echarts
