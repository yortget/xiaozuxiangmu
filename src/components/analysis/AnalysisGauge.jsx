import { useMemo } from 'react'
import '../../styles/analysis-gauge.css'

// ── 几何参数 ──
const CX = 150 // 圆心 x
const CY = 140 // 圆心 y
const R = 90 // 半径
const A0 = 180 // 起始角度（左）
const A1 = 0 // 结束角度（右），顺时针扫 180° 经顶部

const valToAngle = (value) => A0 + (Math.max(0, Math.min(100, value)) / 100) * (A1 + 360 - A0)

const angleToXY = (deg) => {
  const rad = (deg * Math.PI) / 180
  return { x: CX + R * Math.cos(rad), y: CY + R * Math.sin(rad) }
}

const arcD = (() => {
  const start = angleToXY(A0)
  const end = angleToXY(A1)
  return `M${start.x},${start.y} A${R},${R} 0 0 1 ${end.x},${end.y}`
})()

function segmentD(fromValue, toValue) {
  const start = angleToXY(valToAngle(fromValue))
  const end = angleToXY(valToAngle(toValue))
  return `M${start.x},${start.y} A${R},${R} 0 0 1 ${end.x},${end.y}`
}

const tickLines = (() => {
  const lines = []
  for (let value = 0; value <= 100; value += 10) {
    const rad = (valToAngle(value) * Math.PI) / 180
    const inner = R - 10
    const outer = R + 6
    lines.push({
      v: value,
      x1: (CX + inner * Math.cos(rad)).toFixed(1),
      y1: (CY + inner * Math.sin(rad)).toFixed(1),
      x2: (CX + outer * Math.cos(rad)).toFixed(1),
      y2: (CY + outer * Math.sin(rad)).toFixed(1),
    })
  }
  return lines
})()

const tickLabels = [
  { v: 0, text: '0%' },
  { v: 50, text: '中' },
  { v: 100, text: '安全' },
].map((point) => {
  const rad = (valToAngle(point.v) * Math.PI) / 180
  const distance = R + 20
  return {
    ...point,
    x: (CX + distance * Math.cos(rad)).toFixed(1),
    y: (CY + distance * Math.sin(rad)).toFixed(1),
  }
})

export default function AnalysisGauge({ className = '', value }) {
  const needleDeg = useMemo(() => valToAngle(value), [value])
  const displayValue = Math.round(value)

  return (
    <div className={`gauge-card ${className}`.trim()}>
      <h3 className="gauge-title">平台安全低风险率</h3>

      <svg className="gauge-svg" viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="gauge-shadow">
            <feDropShadow dx="0" dy="1" stdDeviation="2" floodOpacity="0.08" />
          </filter>
        </defs>

        {/* 灰色底弧 */}
        <path d={arcD} fill="none" stroke="rgba(139, 105, 20, 0.1)" strokeWidth="12" strokeLinecap="round" />

        {/* 红色段 0-30 */}
        <path d={segmentD(0, 30)} fill="none" stroke="#c04040" strokeWidth="12" strokeLinecap="butt" />
        {/* 琥珀段 30-70 */}
        <path d={segmentD(30, 70)} fill="none" stroke="#c8960f" strokeWidth="12" strokeLinecap="butt" />
        {/* 绿色段 70-100 */}
        <path d={segmentD(70, 100)} fill="none" stroke="#3d7a6b" strokeWidth="12" strokeLinecap="round" />

        {/* 刻度线 */}
        {tickLines.map((tick) => (
          <line
            key={`t${tick.v}`}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke="rgba(44, 36, 22, 0.28)"
            strokeWidth={tick.v % 20 === 0 ? 2 : 1}
            strokeLinecap="round"
          />
        ))}

        {/* 刻度标签 */}
        {tickLabels.map((label) => (
          <text
            key={`l${label.v}`}
            x={label.x}
            y={label.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="rgba(44, 36, 22, 0.42)"
            fontSize="10"
            fontWeight="600"
          >
            {label.text}
          </text>
        ))}

        {/* 指针组 — 绕圆心旋转 */}
        <g transform={`rotate(${needleDeg}, ${CX}, ${CY})`} filter="url(#gauge-shadow)">
          <line
            x1={CX}
            y1={CY + 12}
            x2={CX}
            y2={CY - R + 16}
            stroke="#2c2416"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx={CX} cy={CY} r="8" fill="#2c2416" />
          <circle cx={CX} cy={CY} r="3.5" fill="#fefcf8" />
        </g>

        {/* 中心数值 */}
        <text
          x={CX}
          y={CY + 18}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#2c2416"
          fontSize="30"
          fontWeight="900"
        >
          {displayValue}%
        </text>

        {/* 底部说明 */}
        <text
          x={CX}
          y={CY + 40}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="rgba(44, 36, 22, 0.38)"
          fontSize="10"
          fontWeight="600"
        >
          安全级低风险比例
        </text>
      </svg>

      {/* 图例 */}
      <div className="gauge-legend">
        <span className="legend-item">
          <i className="legend-dot risk-high" />
          关注 0-30%
        </span>
        <span className="legend-item">
          <i className="legend-dot risk-mid" />
          中等 30-70%
        </span>
        <span className="legend-item">
          <i className="legend-dot risk-low" />
          安全 70-100%
        </span>
      </div>
    </div>
  )
}
