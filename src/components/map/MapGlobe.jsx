import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import echarts from '../../lib/echarts.js'
import worldUrl from '../../data/world.json?url'
import Crosshair from '../reactbits/Crosshair.jsx'
import { Fx } from '../Fx.jsx'
import { canvasDpr, motionEnter } from '../../lib/motion.js'

export const coordinates = {
  海南自贸港: [110.35, 19.2],
  中国: [116.4, 35.0],
  欧洲: [8.0, 50.0],
  北美: [-100.0, 42.0],
}

let world
let worldRequest

function loadWorld() {
  if (world) return Promise.resolve(world)
  worldRequest ??= fetch(worldUrl).then(async response => {
    if (!response.ok) throw new Error('地图加载失败')
    const geometry = await response.json()
    if (geometry.type !== 'FeatureCollection' || !Array.isArray(geometry.features)) throw new Error('地图资源无效')
    world = geometry
    return geometry
  }).catch(error => {
    worldRequest = undefined
    throw error
  })
  return worldRequest
}

function UnavailableGlobe({ onFailure }) {
  useEffect(onFailure, [onFailure])
  return null
}

const Globe3D = lazy(() => import('./Globe3D.jsx').catch(() => ({ default: UnavailableGlobe })))
function riskColor(region) {
  if (region.high > region.low) return '#d98377'
  if (region.medium > region.low) return '#d7af67'
  return '#7bb6a0'
}

function formatCoordinate(value, positive, negative) {
  return Math.abs(value).toFixed(2) + '° ' + (value >= 0 ? positive : negative)
}

function MapCanvas({ data, markers, selected, onSelect, active }) {
  const hostRef = useRef(null)
  const chartRef = useRef(null)
  const readoutRef = useRef(null)
  const selectRef = useRef(onSelect)
  selectRef.current = onSelect

  useEffect(() => {
    echarts.registerMap('world', data)
    const element = hostRef.current
    const chart = echarts.init(element, null, { devicePixelRatio: canvasDpr() })
    chartRef.current = chart
    chart.setOption({
      animation: false,
      tooltip: {
        trigger: 'item',
        renderMode: 'richText',
        confine: true,
        backgroundColor: '#fefcf8',
        textStyle: { color: '#2c2416' },
        formatter: ({ data: item }) => {
          const region = item?.region
          return region ? [region.name, '文献 ' + region.count + ' 篇', '高 ' + region.high + ' · 中 ' + region.medium + ' · 低 ' + region.low].join('\n') : ''
        },
      },
      geo: {
        map: 'world',
        roam: true,
        center: [21, 23],
        zoom: 1.1,
        layoutCenter: ['50%', '52%'],
        layoutSize: '102%',
        silent: true,
        scaleLimit: { min: 0.8, max: 6 },
        itemStyle: { areaColor: '#46645f', borderColor: '#95a695', borderWidth: 0.65 },
        emphasis: { disabled: true },
      },
    })
    function choose(event) {
      if (event.data?.region) selectRef.current(event.data.region)
    }
    chart.on('click', choose)
    const observer = new ResizeObserver(() => {
      if (element.clientWidth && element.clientHeight) chart.resize()
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      chart.off('click', choose)
      chart.dispose()
      chartRef.current = null
    }
  }, [data])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return
    chart.setOption({
      animation: active,
      animationDuration: motionEnter,
      series: [{
        type: active ? 'effectScatter' : 'scatter',
        coordinateSystem: 'geo',
        data: markers.filter(region => coordinates[region.name]).map(region => ({
          name: region.name,
          value: [...coordinates[region.name], region.count],
          region,
          itemStyle: { color: riskColor(region), borderColor: '#f9e5b7', borderWidth: selected?.name === region.name ? 2.5 : 0 },
        })),
        symbolSize: value => Math.max(13, Math.min(30, value[2] * 4.2)),
        showEffectOn: 'emphasis',
        rippleEffect: { brushType: 'stroke', scale: 1.8, period: 3 },
        label: {
          show: true, position: 'right', formatter: '{b}', color: '#fff5df',
          textBorderColor: '#202c27', textBorderWidth: 2, distance: 4, fontWeight: 650,
        },
        labelLayout: { hideOverlap: true },
      }],
    }, { replaceMerge: ['series'] })
  }, [data, markers, selected, active])

  useEffect(() => {
    const chart = chartRef.current
    const readout = readoutRef.current
    if (!chart || !readout || !active) return undefined
    const zr = chart.getZr()
    function move({ offsetX, offsetY }) {
      const projected = chart.convertFromPixel({ geoIndex: 0 }, [offsetX, offsetY])
      if (!projected?.every(Number.isFinite)) return
      readout.textContent = formatCoordinate(projected[1], 'N', 'S') + ' · ' + formatCoordinate(projected[0], 'E', 'W')
    }
    function clear() { readout.textContent = '' }
    zr.on('mousemove', move)
    zr.on('globalout', clear)
    return () => {
      zr.off('mousemove', move)
      zr.off('globalout', clear)
      clear()
    }
  }, [active, data])

  return (
    <div className="map-surface">
      <div ref={hostRef} className="sea-chart" aria-hidden="true" />
      {active && <Crosshair containerRef={hostRef} color="#e7c888" opacity={0.35} gap={14} showCoordinates={false} hideCursor={false} targetEffect="none" clickPulse={false} />}
      <output ref={readoutRef} className="map-coordinate-readout" aria-hidden="true" />
    </div>
  )
}

export default function MapGlobe({ markers, selected, onSelect }) {
  const [data, setData] = useState(world)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [mode, setMode] = useState('2d')
  const [ready, setReady] = useState(false)
  const [globeError, setGlobeError] = useState(false)
  const [reset, setReset] = useState(0)
  const [viewChanges, setViewChanges] = useState(0)
  const show3D = mode === '3d' && ready

  useEffect(() => {
    let current = true
    loadWorld().then(geometry => {
      if (current) setData(geometry)
    }, () => {
      if (current) setFailed(true)
    })
    return () => { current = false }
  }, [attempt])

  function chooseMode(next) {
    if (next === mode) return
    setReady(false)
    setGlobeError(false)
    setMode(next)
    if (next === '2d') setViewChanges(value => value + 1)
  }

  function failGlobe() {
    setReady(false)
    setMode('2d')
    setGlobeError(true)
  }

  return (
    <Fx as="section" desktopOnly className="sea-cabin stage-dark" data-entrance="board" aria-label="世界地图和地区标记">
      {({ active }) => (
        <>
          <header className="sea-tools" data-entrance="drop">
            <div className="map-modes" role="group" aria-label="地图视图">
              <button className="button" type="button" aria-pressed={mode === '2d'} onClick={() => chooseMode('2d')}>2D 平面</button>
              <button className="button" type="button" aria-pressed={mode === '3d'} disabled={!data} onClick={() => chooseMode('3d')}>3D 地球</button>
            </div>
            {show3D && <button className="button map-reset" type="button" onClick={() => setReset(value => value + 1)}>复位视角</button>}
            <div className="map-region-indicator"><i key={selected?.name} aria-hidden="true" />{selected?.name || '世界地图'}</div>
          </header>
          {data ? (
            <div className="map-layers" data-view={show3D ? '3d' : '2d'}>
              <div className={'map-layer map-layer-2d' + (show3D ? ' is-covered' : '')}>
                <MapCanvas data={data} markers={markers} selected={selected} onSelect={onSelect} active={active && !show3D} />
              </div>
              {mode === '3d' && (
                <div className={'map-layer map-layer-3d' + (show3D ? '' : ' is-covered')}>
                  <Suspense fallback={null}>
                    <Globe3D data={data} markers={markers} selected={selected} onSelect={onSelect} reset={reset}
                      coordinates={coordinates} onFailure={failGlobe} onReady={() => {
                        setViewChanges(value => value + 1)
                        setReady(true)
                      }} />
                  </Suspense>
                </div>
              )}
              {viewChanges > 0 && <div key={viewChanges} className="map-mode-sweep scene-art" aria-hidden="true" />}
              {mode === '3d' && !ready && <p className="map-mode-status" role="status">正在载入 3D 视图…</p>}
            </div>
          ) : (
            <div className="map-resource-status">
              <p role="status">{failed ? '地图底图加载失败，仍可通过地区按钮查看文献。' : '正在载入世界地图…'}</p>
              {failed && <button className="button" type="button" onClick={() => { setFailed(false); setAttempt(value => value + 1) }}>重试地图</button>}
            </div>
          )}
          {globeError && <div className="map-globe-error"><p role="status">3D 暂不可用，已返回 2D 平面。</p><button className="button" type="button" onClick={() => chooseMode('3d')}>重试 3D</button></div>}
        </>
      )}
    </Fx>
  )
}
