import { setTargetFps, subscribe } from './clock'
import { quality } from './quality'
import { fleet } from './flight'
import { earth } from './earthRenderer'

function smooth(x) {
  if (x <= 0) return 0
  if (x >= 1) return 1
  return x * x * (3 - 2 * x)
}

const quant = (n) => Math.round(n * 4) / 4

export function start(canvas, hints) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: hints.low ? 'low-power' : 'default',
    desynchronized: false,
  })
  if (!gl) return

  gl.disable(gl.DEPTH_TEST)
  gl.disable(gl.STENCIL_TEST)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 0)

  const background = canvas.parentElement
  const root = document.documentElement
  const lunar = background.querySelector('.rising-moon')
  const sky = background.querySelector('.sky')
  const hero = document.querySelector('#hero')
  const anchor = hero.querySelector('.horizon')
  const moon = document.querySelector('.degree img')
  const contact = document.getElementById('contact')

  const adaptive = quality(hints, gl)
  const planet = earth(gl, adaptive.compact, adaptive.tier.anisotropy)
  const objects = fleet(gl)

  const state = {
    width: 0,
    height: 0,
    time: 0,
    progress: 0,
    px: 0,
    py: 0,
  }

  let accumulated = 0
  let earthStart
  let earthBlend = 0
  let dirty = true
  let lastOpacity = -1
  let lastSky = ''
  let lastMoon = ''
  let lastLunar = ''
  let wasDrawing = false
  let liveApplied = false
  let pageHeight = 1
  let heroHeight = 1
  let horizonWidth = 1
  let horizonY = 0
  let contactY = 0
  let moonY = 0
  let stopped = false

  function measure() {
    const { clientWidth: w, clientHeight: h } = background
    state.width = w
    state.height = h
    heroHeight = Math.max(1, hero.offsetHeight)
    horizonWidth = anchor.offsetWidth
    horizonY = anchor.offsetTop + 0.0525 * horizonWidth
    contactY = contact.offsetTop + contact.offsetHeight
    moonY = moon.parentElement.getBoundingClientRect().top + scrollY
    pageHeight = Math.max(1, document.documentElement.scrollHeight)

    const { width, pixels, dpr, name, fps, anisotropy } = adaptive.tier
    background.dataset.quality = name
    setTargetFps(fps)
    planet.setAnisotropy(anisotropy)

    if (fps === 0) {
      // Adaptive controller fell back to photorealistic static mode.
      stop()
      return
    }

    const ratio = Math.min(devicePixelRatio, dpr, width / w, Math.sqrt(pixels / (w * h)))
    const cw = Math.max(1, Math.round(w * ratio))
    const ch = Math.max(1, Math.round(h * ratio))
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw
      canvas.height = ch
    }
    dirty = false
  }

  function draw(time, _dt, ms, { x: targetX, y: targetY }) {
    if (stopped) return
    if (planet.ready && state.progress < 0.6 && adaptive.sample(ms, time)) {
      dirty = true
    }

    accumulated += ms
    const tierFps = adaptive.tier.fps || 30
    const interval = 1000 / (state.progress > 0.6 ? Math.min(30, tierFps) : tierFps)
    if (!dirty && accumulated < interval - 1) return

    const delta = Math.min(accumulated, 100) / 1000
    accumulated = accumulated > interval * 1.5 ? 0 : Math.max(0, accumulated - interval)
    if (dirty) {
      measure()
      if (stopped) return
    }

    const { width: w, height: h } = state
    state.time = time

    if (!hints.touch) {
      const ease = 1 - Math.exp(-delta * 4)
      state.px += (targetX - state.px) * ease
      state.py += (targetY - state.py) * ease
    }

    state.progress = scrollY / heroHeight
    const { progress, px, py } = state
    const drift = Math.sin(time * 0.19)

    // Quantize and deduplicate CSS transform writes to minimize style recalcs.
    const sx = quant(-px * 5 + drift * 4)
    const sy = quant(-py * 4 + Math.cos(time * 0.13) * 5 - (scrollY / pageHeight) * h * 0.1)
    const nextSky = `translate3d(${sx}px,${sy}px,0)`
    if (nextSky !== lastSky) {
      sky.style.transform = nextSky
      lastSky = nextSky
    }

    const approach = smooth((scrollY + h - moonY) / h)
    if (approach > 0 || lastMoon !== '0') {
      const mOp = approach === 0 ? '0' : approach.toFixed(3)
      const mSc = (0.5 + approach * 0.5).toFixed(3)
      const mTx = quant(px * 4 + drift * 3)
      const mTy = quant(py * 3)
      const mKey = approach === 0 ? '0' : `${mOp}|${mSc}|${mTx}|${mTy}`
      if (mKey !== lastMoon) {
        moon.style.opacity = mOp
        if (approach > 0) {
          moon.style.transform = `translate3d(${mTx}px,${mTy}px,0) scale(${mSc})`
        }
        lastMoon = mKey
      }
    }

    // Glide the planet smoothly below the camera as Hero transitions into About.
    const home = 1 - smooth(progress / 0.72)
    const rise = smooth((time - 20) / 95)
    if (time > 9 && !lunar.hasAttribute('src')) lunar.src = './orbit/luna.webp'
    if (time > 20 && (home > 0 || lastLunar !== '0')) {
      const lOp = home > 0 ? +(home * smooth((time - 20) / 52) * 0.84).toFixed(3) : 0
      const lSc = (0.48 + 0.52 * rise).toFixed(3)
      const lTx = quant(px * 3 + Math.sin(time * 0.026) * 9 - w * 0.05 * rise)
      const lTy = quant(py * 2 + h * (0.05 - 0.115 * rise) + Math.cos(time * 0.04) * 6)
      const lKey = lOp === 0 ? '0' : `${lOp}|${lSc}|${lTx}|${lTy}`
      if (lKey !== lastLunar) {
        lunar.style.opacity = String(lOp)
        if (lOp > 0) {
          lunar.style.transform = `translate3d(${lTx}px,${lTy}px,0) scale(${lSc})`
        }
        lastLunar = lKey
      }
    }

    const returning = smooth(1 - (contactY - h - scrollY) / (h * 0.88))
    const earthPresence = Math.max(home, returning * 0.75)
    const altitude = horizonY + (1 - home) * h * 0.48 + py * 3 + drift * 2
    const limb = returning > 0 ? h * (1.15 - 0.31 * returning) : altitude
    const screen = canvas.width / w

    if (limb < h * 1.15 || earthPresence > 0) planet.prepare()
    const earthVisible = planet.ready && earthPresence > 0.002 && limb < h * 1.15
    const satellite = objects.prepare(state, adaptive.tier.secondaryCraft)

    if (!earthVisible && !satellite && !wasDrawing) return
    wasDrawing = earthVisible || satellite

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)

    if (earthVisible) {
      earthStart ??= time
      earthBlend = Math.min(1, earthBlend + delta / 0.65)
      const size = Math.max(w + 16, horizonWidth * (0.84 + 0.16 * home))
      const vx = Math.round(((w - size) / 2 + px * 5) * screen)
      const vy = Math.round((h - limb - size * 0.1975) * screen)
      const vw = Math.round(size * screen)
      const vh = Math.round(size * 0.25 * screen)
      gl.viewport(vx, vy, vw, vh)
      planet.draw(time - earthStart, adaptive.tier.shaderDetail, smooth(earthBlend) * earthPresence)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    if (planet.ready && earthBlend >= 0.85 && !liveApplied) {
      liveApplied = true
      background.classList.add('live-earth')
      root.classList.add('live-earth')
    }

    if (satellite) objects.draw()

    const opacity = earthVisible || satellite ? 1 : 0
    if (lastOpacity !== opacity) {
      canvas.style.opacity = String(opacity)
      lastOpacity = opacity
    }
  }

  const observer = new ResizeObserver(() => {
    dirty = true
  })
  observer.observe(background)
  observer.observe(document.querySelector('main'))
  observer.observe(hero)

  const unsubscribe = subscribe(draw)

  function stop() {
    if (stopped) return
    stopped = true
    unsubscribe()
    observer.disconnect()
    objects.dispose()
    planet.dispose()
    background.classList.remove('live-earth')
    root.classList.remove('live-earth')
    background.dataset.quality = 'fallback'
    canvas.style.opacity = '0'
    for (const el of [sky, moon, lunar]) el.removeAttribute('style')
  }

  return stop
}
