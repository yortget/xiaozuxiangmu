import { useEffect, useMemo, useRef } from 'react'
import { useFxEnabled, useFxSettings, useInViewport } from '../Fx.jsx'
import { easeMotion, orbitDuration } from '../../lib/motion.js'
import { cameraMatrix, defaultCenter, interpolateCenter, lonLat, spherePoint } from './globeGeometry.js'
import createGlobeRenderer from './globeRenderer.js'

function pickLocation(event, center, locations) {
  const box = event.currentTarget.getBoundingClientRect()
  const diameter = Math.min(box.width, box.height) * 0.88
  const x = event.clientX - box.left - box.width / 2
  const y = box.height / 2 + box.top - event.clientY
  const view = cameraMatrix(center)
  let nearest = 14
  let picked
  for (const location of locations) {
    const [a, b, c] = location.position
    const depth = view[2] * a + view[5] * b + view[8] * c
    if (depth < 0.08) continue
    const px = (view[0] * a + view[3] * b + view[6] * c) * diameter / 2
    const py = (view[1] * a + view[4] * b + view[7] * c) * diameter / 2
    const distance = Math.hypot(x - px, y - py)
    if (distance < nearest) {
      nearest = distance
      picked = location.region
    }
  }
  return picked
}

export default function Globe3D({ data, markers, selected, coordinates, onSelect, reset, onReady, onFailure }) {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const runtime = useRef(null)
  const drag = useRef(null)
  const latest = useRef(null)
  const { foreground } = useFxSettings()
  const fx = useFxEnabled()
  const visible = useInViewport(stageRef)
  const locations = useMemo(() => markers.filter(region => coordinates[region.name]).map(region => ({
    region, coordinates: coordinates[region.name], position: spherePoint(...coordinates[region.name], 1.019),
    center: spherePoint(...coordinates[region.name]),
  })), [markers, coordinates])
  const selection = locations.findIndex(location => location.region.name === selected?.name)
  const target = selection === -1 ? defaultCenter : locations[selection].center
  latest.current = { onReady, onFailure, target, selection, visible: foreground && visible }

  useEffect(() => {
    const canvas = canvasRef.current
    let renderer
    try { renderer = createGlobeRenderer(canvas, data, locations) } catch { renderer = null }
    if (!renderer) {
      latest.current.onFailure()
      return
    }

    const model = {
      center: latest.current.target,
      selection: latest.current.selection,
      visible: latest.current.visible,
      orbit: null,
      frame: 0,
      ready: false,
      lastReset: reset,
      lastTarget: latest.current.target,
      schedule() {
        if (model.visible && !model.frame) model.frame = requestAnimationFrame(paint)
      },
      stop() {
        cancelAnimationFrame(model.frame)
        model.frame = 0
      },
    }
    runtime.current = model

    function paint(time) {
      model.frame = 0
      if (model.orbit) {
        const { from, to, start } = model.orbit
        const part = Math.min(1, (time - start) / orbitDuration)
        model.center = interpolateCenter(from, to, easeMotion(Math.max(0, part)))
        if (part >= 1) model.orbit = null
      }
      renderer.paint(model.center, model.selection, time)
      if (!model.ready) {
        model.ready = true
        latest.current.onReady()
      }
      if (model.orbit) model.schedule()
    }

    function resize() {
      renderer.resize(canvas.clientWidth, canvas.clientHeight)
      model.schedule()
    }
    function lost(event) {
      event.preventDefault()
      model.stop()
      latest.current.onFailure()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    canvas.addEventListener('webglcontextlost', lost)
    resize()

    return () => {
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      model.stop()
      renderer.dispose()
      runtime.current = null
    }
  }, [data, locations])

  useEffect(() => {
    const model = runtime.current
    if (!model) return
    model.visible = foreground && visible
    if (!model.visible) {
      model.stop()
      model.orbit = null
      return
    }
    const didReset = model.lastReset !== reset
    const changed = didReset || model.lastTarget !== target
    model.lastReset = reset
    model.lastTarget = target
    model.selection = selection
    if (!changed) {
      if (!fx && model.orbit) {
        model.center = model.orbit.to
        model.orbit = null
      }
      model.schedule()
      return
    }
    const to = didReset ? defaultCenter : target
    if (fx && Math.hypot(...to.map((value, index) => value - model.center[index])) > 0.002) {
      model.orbit = { from: model.center, to, start: performance.now() }
    } else {
      model.center = to
      model.orbit = null
    }
    model.schedule()
  }, [foreground, visible, fx, target, selection, reset])

  function pointerDown(event) {
    if (event.button !== 0 || drag.current) return
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
  }

  function pointerMove(event) {
    const gesture = drag.current
    const model = runtime.current
    if (!fx || !gesture || !model || gesture.id !== event.pointerId) return
    const dx = event.clientX - gesture.x
    const dy = event.clientY - gesture.y
    if (!gesture.moved && (Math.hypot(dx, dy) < 5 || (event.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)))) return
    if (!gesture.moved) {
      gesture.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    const [lon, lat] = lonLat(model.center)
    model.orbit = null
    model.center = spherePoint(lon - dx * 0.42, Math.max(-78, Math.min(78, lat + dy * 0.36)))
    gesture.x = event.clientX
    gesture.y = event.clientY
    model.schedule()
  }

  function pointerUp(event) {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    drag.current = null
    if (gesture.moved || !runtime.current) return
    const picked = pickLocation(event, runtime.current.center, locations)
    if (picked) onSelect(picked)
  }

  return (
    <div ref={stageRef} className="map-three">
      <canvas ref={canvasRef} aria-hidden="true" data-movable={fx ? '' : undefined}
        onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
        onPointerLeave={() => { if (!drag.current?.moved) drag.current = null }}
        onPointerCancel={() => { drag.current = null }} onLostPointerCapture={() => { drag.current = null }} />
      <p className="map-three-label">{fx ? '拖动地球，或选择地区定位' : '静态 3D · 选择地区定位'}</p>
    </div>
  )
}
