// Device-adaptive quality controller with hysteresis, cooldown, GPU capability
// inspection, independent rendering knobs, and graceful fallback.
export const levels = [
  {
    name: 'fallback',
    fps: 0,
    dpr: 1,
    pixels: 0,
    width: 0,
    shaderDetail: 0,
    anisotropy: 1,
    secondaryCraft: false,
    textureTier: 'compact',
  },
  {
    name: 'performance',
    fps: 30,
    dpr: 1.35,
    pixels: 1100000,
    width: 1600,
    shaderDetail: 0,
    anisotropy: 2,
    secondaryCraft: false,
    textureTier: 'compact',
  },
  {
    name: 'balanced',
    fps: 30,
    dpr: 2,
    pixels: 2100000,
    width: 2048,
    shaderDetail: 1,
    anisotropy: 4,
    secondaryCraft: true,
    textureTier: 'compact',
  },
  {
    name: 'high',
    fps: 60,
    dpr: 2.25,
    pixels: 3200000,
    width: 2560,
    shaderDetail: 1,
    anisotropy: 4,
    secondaryCraft: true,
    textureTier: 'full',
  },
  {
    name: 'ultra',
    fps: 60,
    dpr: 2.6,
    pixels: 4800000,
    width: 3440,
    shaderDetail: 2,
    anisotropy: 8,
    secondaryCraft: true,
    textureTier: 'full',
  },
]

const SOFTWARE_RENDERER_RE = /swiftshader|llvmpipe|software|basic render|microsoft basic/i

export function profile() {
  const connection = navigator.connection
  const limited = Boolean(
    connection?.saveData || /2g|3g/.test(connection?.effectiveType || '') || connection?.downlink < 2
  )
  const touch = matchMedia('(pointer:coarse)').matches
  const cores = navigator.hardwareConcurrency || 4
  const memory = navigator.deviceMemory || 4
  const dpr = Math.min(devicePixelRatio || 1, 3)
  const display = innerWidth * innerHeight * dpr * dpr
  const low = cores <= 2 || memory <= 2
  const capable = !low && cores >= 8 && memory >= 8 && !touch
  const highDpiMobile = touch && dpr >= 2.5 && !low && !limited
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches

  // Select a conservative initial tier; runtime frame-time sampling refines it.
  const initial = reduced
    ? 0
    : low
      ? 1
      : limited
        ? 2
        : capable && display <= 3200000
          ? 3
          : 2

  return {
    limited,
    touch,
    low,
    capable,
    highDpiMobile,
    reduced,
    cores,
    memory,
    dpr,
    initial,
  }
}

function detectSoftwareGpu(gl) {
  try {
    const ext = gl.getExtension?.('WEBGL_debug_renderer_info')
    if (!ext) return false
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
    return SOFTWARE_RENDERER_RE.test(renderer)
  } catch {
    return false
  }
}

export function quality(hints, gl) {
  const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096
  const maxUnits = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) || 16
  const softwareGpu = detectSoftwareGpu(gl)
  const constrained = softwareGpu || maxTex < 4096 || maxUnits < 16
  const ceiling = softwareGpu
    ? 1
    : constrained || hints.low
      ? 2
      : hints.capable
        ? 4
        : 3
  let index = Math.min(ceiling, hints.initial)
  let slow = 0
  let severe = 0
  let fast = 0
  let lastChange = -10
  let elapsed = 0
  const samples = []

  return {
    get tier() {
      return levels[index]
    },
    get index() {
      return index
    },
    get compact() {
      return constrained || hints.low || hints.limited || (!hints.capable && !hints.highDpiMobile)
    },
    get softwareGpu() {
      return softwareGpu
    },
    sample(ms, seconds) {
      if (ms <= 0 || !index) return false
      // Ignore single-frame tab-return or debugger stalls from polluting averages.
      const clamped = Math.min(ms, 250)
      elapsed += clamped
      samples.push(clamped)
      if (elapsed < 2000) return false
      samples.sort((a, b) => a - b)
      const p90 = samples[Math.floor(samples.length * 0.9)]
      const mean = elapsed / samples.length
      samples.length = 0
      elapsed = 0

      const budget = 1000 / levels[index].fps
      const struggling = mean > budget * 1.24 || p90 > budget * 1.65
      const critical = index === 1 && (mean > 55 || p90 > 72)

      slow = struggling ? slow + 1 : 0
      severe = critical ? severe + 1 : 0
      fast = !struggling && mean < 18.6 && p90 < 21 ? fast + 1 : 0

      if (seconds - lastChange < 12) return false
      if (severe >= 3 && index === 1) {
        index = 0
      } else if (slow >= 2 && index > 1) {
        index--
      } else if (fast >= 6 && index < ceiling) {
        index++
      } else {
        return false
      }
      lastChange = seconds
      slow = 0
      severe = 0
      fast = 0
      return true
    },
  }
}
