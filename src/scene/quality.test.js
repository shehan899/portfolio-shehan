import test from 'node:test'
import assert from 'node:assert/strict'
import { quality } from './quality.js'

function simulate(initial, maxTexture = 8192, low = false, rendererName = 'ANGLE (NVIDIA RTX)') {
  const gl = {
    MAX_TEXTURE_SIZE: 1,
    MAX_TEXTURE_IMAGE_UNITS: 2,
    getExtension: (name) =>
      name === 'WEBGL_debug_renderer_info' ? { UNMASKED_RENDERER_WEBGL: 99 } : null,
    getParameter: (key) => {
      if (key === 1) return maxTexture
      if (key === 2) return 16
      if (key === 99) return rendererName
      return 0
    },
  }
  const controller = quality({ initial, low, capable: !low }, gl)
  let elapsed = 0
  return (frames, ms) => {
    for (let i = 0; i < frames; i++) {
      elapsed += ms
      controller.sample(ms, elapsed / 1000)
    }
    return controller.tier.name
  }
}

test('a single dropped frame or one bad window does not downgrade the scene', () => {
  const run = simulate(3)
  assert.equal(run(1, 300), 'high')
  assert.equal(run(50, 40), 'high')
  assert.equal(run(130, 16), 'high')
})

test('sustained slow rendering reduces quality in stages and recovers after cooldown', () => {
  const run = simulate(3)
  assert.equal(run(80, 50), 'balanced')
  assert.equal(run(160, 50), 'balanced')
  assert.equal(run(80, 50), 'performance')
  assert.equal(run(625, 16), 'performance')
  assert.equal(run(125, 16), 'balanced')
  assert.equal(run(750, 16), 'high')
  assert.equal(run(750, 16), 'ultra')
})

test('severe sustained stalls on performance tier gracefully fall back to static photorealistic tier', () => {
  const run = simulate(1)
  assert.equal(run(120, 75), 'fallback')
})

test('hardware limits, software GPUs, and reduced motion stay in force', () => {
  assert.equal(simulate(3, 2048)(2000, 16), 'balanced')
  assert.equal(simulate(1, 8192, true)(2000, 16), 'balanced')
  assert.equal(simulate(3, 8192, false, 'Google SwiftShader')(2000, 16), 'performance')
  assert.equal(simulate(0)(2000, 16), 'fallback')
})
