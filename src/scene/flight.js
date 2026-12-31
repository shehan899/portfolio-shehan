// Pure WebGL2 perspective-projected secondary spacecraft pass (orbiter.webp).
// Preserves the exact photographic color response, arc, and fade with zero Three.js overhead.
const VERTEX = `#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aUv;
uniform mat4 uMvp;
out vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = uMvp * vec4(aPos, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uMap;
uniform float uOpacity;
out vec4 color;
void main() {
  vec4 tex = texture(uMap, vUv);
  float alpha = smoothstep(0.02, 0.92, tex.a) * uOpacity;
  color = vec4(tex.rgb, alpha);
}`

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error('Fleet shader compile failed: ' + log)
  }
  return shader
}

function createProgram(gl, vsSource, fsSource) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource)
  const program = gl.createProgram()
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw new Error('Fleet program link failed: ' + log)
  }
  return program
}

// Column-major MVP = Perspective(30deg, aspect, 0.05, 64) * Translate(tx,ty,tz) * Rx * Ry * Rz * Scale(1, sy, 1)
function computeMvp(out, aspect, tx, ty, tz, rx, ry, rz, sy) {
  const near = 0.05
  const far = 64
  const f = 1 / Math.tan(Math.PI / 12) // fov = 30 deg -> fov/2 = 15 deg = PI/12
  const p0 = f / aspect
  const p5 = f
  const nf = 1 / (near - far)
  const p10 = (far + near) * nf
  const p14 = 2 * far * near * nf

  const cx = Math.cos(rx),
    sx = Math.sin(rx)
  const cy = Math.cos(ry),
    syR = Math.sin(ry)
  const cz = Math.cos(rz),
    sz = Math.sin(rz)

  // XYZ Euler rotation matrix (matches Three.js default Euler order 'XYZ')
  const r00 = cy * cz
  const r01 = -cy * sz
  const r02 = syR
  const r10 = cx * sz + sx * syR * cz
  const r11 = cx * cz - sx * syR * sz
  const r12 = -sx * cy
  const r20 = sx * sz - cx * syR * cz
  const r21 = sx * cz + cx * syR * sz
  const r22 = cx * cy

  // Model columns with scale (1, sy, 1)
  const m00 = r00,
    m10 = r10,
    m20 = r20
  const m01 = r01 * sy,
    m11 = r11 * sy,
    m21 = r21 * sy
  const m02 = r02,
    m12 = r12,
    m22 = r22

  // out = P * M (column-major)
  out[0] = p0 * m00
  out[1] = p5 * m10
  out[2] = p10 * m20
  out[3] = -m20

  out[4] = p0 * m01
  out[5] = p5 * m11
  out[6] = p10 * m21
  out[7] = -m21

  out[8] = p0 * m02
  out[9] = p5 * m12
  out[10] = p10 * m22
  out[11] = -m22

  out[12] = p0 * tx
  out[13] = p5 * ty
  out[14] = p10 * tz + p14
  out[15] = -tz
}

export function fleet(gl) {
  const program = createProgram(gl, VERTEX, FRAGMENT)
  const uMvp = gl.getUniformLocation(program, 'uMvp')
  const uMap = gl.getUniformLocation(program, 'uMap')
  const uOpacity = gl.getUniformLocation(program, 'uOpacity')

  const vao = gl.createVertexArray()
  const vbo = gl.createBuffer()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  // Interleaved quad: x, y, u, v (triangle strip)
  const verts = new Float32Array([
    -0.5, -0.5, 0, 0,
     0.5, -0.5, 1, 0,
    -0.5,  0.5, 0, 1,
     0.5,  0.5, 1, 1,
  ])
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0)
  gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8)
  gl.bindVertexArray(null)

  const anisoExt =
    gl.getExtension('EXT_texture_filter_anisotropic') ||
    gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic')
  const maxAniso = anisoExt ? gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 1

  const mvp = new Float32Array(16)
  const abort = new AbortController()
  let texture = null
  let aspectRatio = 1
  let opacity = 0
  let loading = false
  let disposed = false

  async function load() {
    loading = true
    try {
      const response = await fetch('./orbit/orbiter.webp', {
        signal: abort.signal,
        priority: 'low',
      })
      if (!response.ok) return
      const blob = await response.blob()
      let image
      if (typeof createImageBitmap === 'function') {
        image = await createImageBitmap(blob)
      } else {
        image = new Image()
        image.src = URL.createObjectURL(blob)
        try {
          await image.decode()
        } finally {
          URL.revokeObjectURL(image.src)
        }
      }
      if (disposed || abort.signal.aborted) {
        image.close?.()
        return
      }
      aspectRatio = image.height / image.width
      const tex = gl.createTexture()
      gl.activeTexture(gl.TEXTURE3)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      if (anisoExt) {
        gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, maxAniso))
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      gl.generateMipmap(gl.TEXTURE_2D)
      image.close?.()
      texture = tex
    } catch {
      // Secondary spacecraft is decorative; fail silently if aborted or offline.
    }
  }

  return {
    prepare({ time: t, width: w, height: h, progress, px, py }, enabled = true) {
      if (!enabled || w <= 700 || disposed) return false
      if (!loading && t > 4) load()
      if (!texture) return false

      const away = 1 - Math.cos((t * 2 * Math.PI) / 28)
      const u = ((t + 28) % 33) / 33
      const sx = 1.11 - u * 0.72
      const sy = 0.245 + 0.68 * u * u
      const visibility = Math.min(
        1,
        (sx - 0.605) * 16,
        (1.11 - sx) * 14,
        Math.max((progress - 0.7) * 4, (away - 1.02) * 4)
      )
      if (visibility <= 0) return false

      const focal = h / (2 * Math.tan(Math.PI / 12))
      const phase = (u - 0.41) * Math.PI
      const distance = (focal / Math.min(w * 0.132, h * 0.165)) * (1.17 - 0.24 * Math.cos(phase * 2))
      const turn = Math.sin(phase)

      computeMvp(
        mvp,
        w / h,
        ((sx - 0.5) * w * distance) / focal,
        ((0.5 - sy) * h * distance) / focal,
        -distance,
        0.065 * turn + py * 0.012,
        -0.1 * turn + px * 0.015,
        0.24 + 0.15 * turn,
        aspectRatio
      )
      opacity = visibility
      return true
    },
    draw() {
      if (!texture || disposed) return
      gl.useProgram(program)
      gl.bindVertexArray(vao)
      gl.activeTexture(gl.TEXTURE3)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.uniform1i(uMap, 3)
      gl.uniform1f(uOpacity, opacity)
      gl.uniformMatrix4fv(uMvp, false, mvp)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
    dispose() {
      if (disposed) return
      disposed = true
      abort.abort()
      if (texture) gl.deleteTexture(texture)
      gl.deleteBuffer(vbo)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(program)
    },
  }
}
