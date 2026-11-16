import { canvasDpr } from '../../lib/motion.js'
import { cameraMatrix, globeGeometry } from './globeGeometry.js'

const tiers = [[1.25, 0], [1, 0], [0.75, 1]]
const vertexSource = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPoint;
uniform mat3 uCamera;
uniform vec2 uScale;
uniform float uDpr;
uniform int uKind;
uniform int uSelected;
out vec3 vPoint;
flat out int vSelected;
void main() {
  vPoint = uCamera * aPoint;
  vSelected = int(gl_VertexID == uSelected);
  gl_Position = vec4(vPoint.xy * uScale, -0.8 * vPoint.z, 1.0);
  gl_PointSize = (vSelected == 1 ? 23.0 : 16.0) * uDpr;
}
`

const fragmentSource = `#version 300 es
precision mediump float;
in vec3 vPoint;
flat in int vSelected;
uniform int uKind;
out vec4 color;
void main() {
  if (uKind == 0) {
    vec3 normal = normalize(vPoint);
    float light = max(0.0, dot(normal, normalize(vec3(-0.52, 0.62, 0.76))));
    float rim = pow(1.0 - max(0.0, normal.z), 2.6) * 0.26;
    vec3 ocean = mix(vec3(0.045,0.095,0.115), vec3(0.14,0.28,0.30), light);
    color = vec4(ocean + rim * vec3(0.34,0.66,0.58), 1.0);
  } else if (uKind == 1) {
    color = vec4(0.51,0.78,0.70,0.32);
  } else if (uKind == 2) {
    color = vec4(0.73,0.86,0.70,0.89);
  } else {
    if (vPoint.z < 0.0) discard;
    float r = length(gl_PointCoord - 0.5);
    float ring = smoothstep(0.24,0.31,r) * (1.0 - smoothstep(0.32,0.39,r));
    float dot = 1.0 - smoothstep(0.15,0.23,r);
    float halo = (1.0 - smoothstep(0.30,0.5,r)) * 0.29;
    vec3 point = vSelected == 1 ? vec3(1.0,0.69,0.38) : vec3(0.48,0.92,0.79);
    color = vec4(point, clamp(dot + ring + halo, 0.0, 1.0));
  }
}
`

function shader(gl, kind, source) {
  const unit = gl.createShader(kind)
  gl.shaderSource(unit, source)
  gl.compileShader(unit)
  if (!gl.getShaderParameter(unit, gl.COMPILE_STATUS)) {
    gl.deleteShader(unit)
    throw Error('Globe shader compilation failed')
  }
  return unit
}

function connect(gl) {
  const program = gl.createProgram()
  const vertex = shader(gl, gl.VERTEX_SHADER, vertexSource)
  const fragment = shader(gl, gl.FRAGMENT_SHADER, fragmentSource)
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    throw Error('Globe shader linking failed')
  }
  return program
}

function geometryBuffer(gl, positions, indices) {
  const layout = gl.createVertexArray()
  const vertex = gl.createBuffer()
  const index = indices ? gl.createBuffer() : null
  gl.bindVertexArray(layout)
  gl.bindBuffer(gl.ARRAY_BUFFER, vertex)
  gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
  if (index) {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
  }
  gl.bindVertexArray(null)
  return { layout, vertex, index, count: index ? indices.length : positions.length / 3 }
}

export default function createGlobeRenderer(canvas, data, locations) {
  const gl = canvas.getContext('webgl2', { powerPreference: 'low-power', alpha: true, antialias: false })
  if (!gl) return null
  const program = connect(gl)
  const geometry = globeGeometry(data, locations)
  const surface = geometryBuffer(gl, geometry.surface.points, geometry.surface.indices)
  const grid = geometryBuffer(gl, geometry.grid)
  const borders = geometry.borders.map(points => geometryBuffer(gl, points))
  const pins = geometryBuffer(gl, geometry.markers)
  const [cameraLoc, scaleLoc, dprLoc, kindLoc, selectedLoc] =
    ['uCamera', 'uScale', 'uDpr', 'uKind', 'uSelected'].map(name => gl.getUniformLocation(program, name))
  const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const pending = []
  let quality = 0
  let expensiveFrames = 0
  let frameNumber = 0
  let width = 0
  let height = 0

  gl.clearColor(0, 0, 0, 0)
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  function tune(duration) {
    expensiveFrames = duration > 2.5 ? expensiveFrames + 1 : 0
    if (expensiveFrames >= 3 && quality < tiers.length - 1) {
      quality++
      expensiveFrames = 0
    }
  }

  function collect() {
    if (!timer || !pending.length) return
    const disjoint = gl.getParameter(timer.GPU_DISJOINT_EXT)
    while (pending.length) {
      const sample = pending[0]
      if (!disjoint && !gl.getQueryParameter(sample.query, gl.QUERY_RESULT_AVAILABLE)) break
      pending.shift()
      if (!disjoint) {
        const gpu = gl.getQueryParameter(sample.query, gl.QUERY_RESULT) / 1e6
        tune(gpu + sample.cpu)
        if (canvas.dataset.profile === 'true') {
          canvas.dispatchEvent(new CustomEvent('globe-frame', { detail: {
            gpu, cpu: sample.cpu, frame: sample.frame, at: sample.at, dpr: sample.dpr,
          } }))
        }
      }
      gl.deleteQuery(sample.query)
    }
  }

  function draw(model, primitive, kind) {
    gl.uniform1i(kindLoc, kind)
    gl.bindVertexArray(model.layout)
    if (model.index) gl.drawElements(primitive, model.count, gl.UNSIGNED_SHORT, 0)
    else gl.drawArrays(primitive, 0, model.count)
  }

  function paint(center, selected, frameTime) {
    if (!width || !height || gl.isContextLost()) return
    const cpuStart = performance.now()
    collect()
    const [limit, lod] = tiers[quality]
    const dpr = canvasDpr(limit)
    const renderWidth = Math.max(1, Math.round(width * dpr))
    const renderHeight = Math.max(1, Math.round(height * dpr))
    if (canvas.width !== renderWidth || canvas.height !== renderHeight) {
      canvas.width = renderWidth
      canvas.height = renderHeight
      gl.viewport(0, 0, renderWidth, renderHeight)
    }
    const scale = Math.min(width, height) * 0.88
    const query = timer && pending.length < 8 ? gl.createQuery() : null
    if (query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query)
    gl.useProgram(program)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniformMatrix3fv(cameraLoc, false, cameraMatrix(center))
    gl.uniform2f(scaleLoc, scale / width, scale / height)
    gl.uniform1f(dprLoc, dpr)
    gl.uniform1i(selectedLoc, selected)
    draw(surface, gl.TRIANGLES, 0)
    draw(grid, gl.LINES, 1)
    draw(borders[lod], gl.LINES, 2)
    draw(pins, gl.POINTS, 3)
    if (query) {
      gl.endQuery(timer.TIME_ELAPSED_EXT)
      pending.push({ query, cpu: performance.now() - cpuStart, frame: ++frameNumber, at: frameTime, dpr })
    } else if (!timer) {
      tune(performance.now() - cpuStart)
    }
  }

  return {
    paint,
    resize(nextWidth, nextHeight) { width = nextWidth; height = nextHeight },
    dispose() {
      for (const sample of pending) gl.deleteQuery(sample.query)
      for (const model of [surface, grid, ...borders, pins]) {
        gl.deleteVertexArray(model.layout)
        gl.deleteBuffer(model.vertex)
        if (model.index) gl.deleteBuffer(model.index)
      }
      gl.deleteProgram(program)
    },
  }
}
