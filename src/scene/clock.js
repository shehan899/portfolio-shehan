// One coordinated visible-time animation scheduler for Hubble, sky, lunar rise,
// and WebGL passes. Prevents duplicate rAF loops and large post-tab jumps.
const listeners = new Set()
let frame = 0
let previous = 0
let time = 0
let targetFps = 60
const pointer = { x: 0, y: 0 }

function move(event) {
  if (event.pointerType === 'mouse') {
    pointer.x = (2 * event.clientX) / innerWidth - 1
    pointer.y = (2 * event.clientY) / innerHeight - 1
  }
}

function tick(now) {
  frame = requestAnimationFrame(tick)
  const ms = Math.max(0, now - previous)
  previous = now
  const dt = Math.min(ms, 100) / 1000
  time += dt
  for (const callback of listeners) callback(time, dt, ms, pointer, targetFps)
}

function resume() {
  cancelAnimationFrame(frame)
  frame = 0
  previous = performance.now()
  if (!document.hidden && listeners.size > 0) frame = requestAnimationFrame(tick)
}

export function setTargetFps(fps) {
  targetFps = fps > 0 ? fps : 30
}

export function getTargetFps() {
  return targetFps
}

export function subscribe(callback) {
  listeners.add(callback)
  if (listeners.size === 1) {
    document.addEventListener('visibilitychange', resume)
    if (matchMedia('(any-pointer:fine)').matches)
      window.addEventListener('pointermove', move, { passive: true })
    resume()
  }
  return () => {
    listeners.delete(callback)
    if (!listeners.size) {
      cancelAnimationFrame(frame)
      frame = 0
      document.removeEventListener('visibilitychange', resume)
      window.removeEventListener('pointermove', move)
    }
  }
}
