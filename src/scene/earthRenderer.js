// Pure WebGL2 orthographic ray/sphere Earth limb renderer.
// Renders only the 4:1 horizon strip with adaptive shader detail, anisotropic
// mipmapped textures, off-main-thread decoding, and smooth crossfade.
const VERTEX = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D dayMap, nightMap, clouds;
uniform float time;
uniform float detail;
uniform float fade;
const float PI = 3.14159265;
void main() {
  vec2 p = vec2(uv.x - 0.56, (uv.y - 0.79) * 0.25 + 1.82) / 1.82;
  float depth = 1.0 - length(p);
  float sun = smoothstep(-0.27, 0.26, p.x);
  float edge = max(0.000001, fwidth(depth));
  if (depth < -edge) {
    float air = (0.76 * exp(depth * 740.0) + 0.21 * exp(depth * 140.0)) * smoothstep(0.0, 0.1, 1.0 - uv.y);
    color = vec4(mix(vec3(0.14, 0.46, 1.0), vec3(0.44, 0.78, 1.0), sun), air * (0.45 + 0.55 * sun) * fade);
    return;
  }
  vec3 n = vec3(p, sqrt(max(0.0, 1.0 - dot(p, p))));
  vec3 axis = normalize(vec3(-0.19, 0.84, -0.51));
  vec3 east = normalize(cross(axis, vec3(0.0, 1.0, 0.0)));
  vec3 front = cross(east, axis);
  vec2 st = vec2(
    0.56 + atan(dot(n, east), dot(n, front)) / (2.0 * PI) - time * 0.00082,
    0.5 - asin(dot(n, axis)) / PI
  );
  vec3 land = texture(dayMap, st).rgb;
  float sea = smoothstep(0.025, 0.15, land.b - land.r);
  vec2 cloudUV = st + vec2(time * 0.000182 - 0.133, -0.067);
  float c = texture(clouds, cloudUV).r;
  float shadow = detail > 0.5 ? texture(clouds, cloudUV + vec2(-0.0006, 0.0008)).r : c * 0.65;
  float incidence = dot(n, normalize(vec3(0.98, 0.068, -0.12)));
  float daylight = smoothstep(-0.12, 0.19, incidence);
  float glint = 0.0;
  if (detail > 0.5) {
    vec3 light = normalize(vec3(0.41, 0.89, -0.55));
    glint = pow(max(0.0, dot(n, normalize(light + vec3(0.0, 0.0, 1.0)))), 90.0);
  }
  vec3 water = vec3(0.032, 0.145, 0.28) + glint * 0.51 * vec3(1.0, 0.87, 0.68);
  vec3 surface = mix(land * vec3(0.49, 0.59, 0.69), water, sea);
  vec3 city = texture(nightMap, st).rgb;
  vec3 night = vec3(0.009, 0.032, 0.076) + vec3(1.0, 0.69, 0.35) * pow(city.r, 1.36) * 2.05;
  vec3 base = mix(night, surface * (1.0 - 0.68 * shadow), daylight);
  vec3 cloud = mix(vec3(0.05, 0.10, 0.18), vec3(0.97, 0.98, 1.0), daylight);
  base = mix(base, cloud, clamp(c * 1.78 - shadow * 0.49, 0.0, 1.0));
  float haze = exp(-n.z * 7.6);
  base = mix(base, vec3(0.13, 0.46, 0.87), haze * (0.54 + 0.45 * sun));
  base += vec3(0.075, 0.19, 0.33) * exp(-n.z * 4.0) + vec3(0.58, 0.7, 0.82) * exp(-depth * 790.0) * (0.46 + 0.5 * sun);
  vec3 rim = mix(vec3(0.14, 0.46, 1.0), vec3(0.44, 0.78, 1.0), sun);
  float coverage = smoothstep(-edge, edge, depth);
  color = vec4(mix(rim, base, coverage), smoothstep(0.0, 0.16, uv.y) * mix(0.45 + 0.5 * sun, 1.0, coverage) * fade);
}`

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error('Earth shader compile failed: ' + log)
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
    throw new Error('Earth program link failed: ' + log)
  }
  return program
}

async function decodeImage(blob) {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(blob, { colorSpaceConversion: 'none' })
  }
  const image = new Image()
  image.src = URL.createObjectURL(blob)
  try {
    await image.decode()
    return image
  } finally {
    URL.revokeObjectURL(image.src)
  }
}

export function earth(gl, compact, initialAnisotropy = 4) {
  const program = createProgram(gl, VERTEX, FRAGMENT)
  const vao = gl.createVertexArray()
  const uTime = gl.getUniformLocation(program, 'time')
  const uDetail = gl.getUniformLocation(program, 'detail')
  const uFade = gl.getUniformLocation(program, 'fade')
  const uDay = gl.getUniformLocation(program, 'dayMap')
  const uNight = gl.getUniformLocation(program, 'nightMap')
  const uClouds = gl.getUniformLocation(program, 'clouds')

  const anisoExt =
    gl.getExtension('EXT_texture_filter_anisotropic') ||
    gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic')
  const maxAniso = anisoExt ? gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 1
  let currentAniso = Math.min(initialAnisotropy, maxAniso)

  const textures = [null, null, null]
  const pending = []
  const abort = new AbortController()
  let prepared = 0
  let disposed = false

  const specs = [
    { unit: 0, name: 'day', width: compact ? 1536 : 3072 },
    { unit: 1, name: 'night', width: compact ? 1536 : 2048 },
    { unit: 2, name: 'clouds', width: compact ? 2048 : 3072 },
  ]

  async function load({ unit, name, width }) {
    const path = './orbit/' + name + '-' + width + '.webp'
    const response = await fetch(path, { signal: abort.signal, priority: 'low' })
    if (!response.ok) throw new Error('Earth map unavailable: ' + path)
    const blob = await response.blob()
    const image = await decodeImage(blob)
    if (abort.signal.aborted || disposed) {
      image.close?.()
      return
    }
    pending.push({ unit, image })
  }

  Promise.all(specs.map(load)).catch(() => {
    abort.abort()
  })

  function uploadOne() {
    if (!pending.length || abort.signal.aborted || disposed) return
    const { unit, image } = pending.shift()
    const tex = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    if (anisoExt && currentAniso > 1) {
      gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, currentAniso)
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    image.close?.()
    textures[unit] = tex
    prepared++
  }

  return {
    prepare() {
      uploadOne()
    },
    setAnisotropy(level) {
      if (!anisoExt || disposed) return
      const next = Math.min(Math.max(1, level), maxAniso)
      if (next === currentAniso) return
      currentAniso = next
      for (let i = 0; i < textures.length; i++) {
        if (!textures[i]) continue
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, textures[i])
        gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, currentAniso)
      }
    },
    get ready() {
      return prepared === 3 && !disposed
    },
    draw(time, detail = 1, fade = 1) {
      if (disposed || prepared < 3) return
      gl.useProgram(program)
      gl.bindVertexArray(vao)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, textures[0])
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, textures[1])
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, textures[2])
      gl.uniform1i(uDay, 0)
      gl.uniform1i(uNight, 1)
      gl.uniform1i(uClouds, 2)
      gl.uniform1f(uTime, time)
      gl.uniform1f(uDetail, detail)
      gl.uniform1f(uFade, fade)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      if (disposed) return
      disposed = true
      abort.abort()
      while (pending.length) pending.pop().image.close?.()
      for (const tex of textures) {
        if (tex) gl.deleteTexture(tex)
      }
      gl.deleteVertexArray(vao)
      gl.deleteProgram(program)
    },
  }
}
