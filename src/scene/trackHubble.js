import { subscribe } from './clock'

const quant = (n) => Math.round(n * 4) / 4

// Keep the STS-125 photograph in the DOM throughout loading, flight and fallback.
// Project distance into scale and limit rotation to roll about the optical axis.
export function trackHubble(image) {
  const hero = image.parentElement
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const touch = matchMedia('(pointer: coarse)').matches
  const controller = new AbortController()
  const options = { signal: controller.signal, passive: true }
  let unsubscribe
  let width = 1
  let height = 1
  let center = 0
  let radius = 0
  let vertical = 0
  let fit = 1
  let phone = false
  let px = 0
  let py = 0
  let accumulated = 0
  let lastTransform = ''
  let lastOpacity = ''

  function measure() {
    width = Math.max(1, hero.clientWidth)
    height = Math.max(1, hero.clientHeight)
    phone = width <= 700 && getComputedStyle(image).position === 'relative'
    radius = image.offsetWidth / 2
    center = image.offsetLeft + radius
    const horizon = hero.querySelector('.horizon')
    const limb = horizon.offsetTop + horizon.offsetWidth * 0.0525
    const copy = hero.querySelector('.hero-copy')
    const top = copy.offsetTop + copy.offsetHeight
    const imageHeight = Math.max(1, image.offsetHeight)
    fit = phone ? Math.max(0, Math.min(1, (limb - top - 22) / imageHeight)) : 1
    vertical = phone ? (limb + top) / 2 - image.offsetTop - imageHeight / 2 : 0
  }

  function draw(time, _dt, ms, { x: targetX, y: targetY }, targetFps) {
    const departure = Math.min(1, Math.max(0, scrollY / height / 0.65))
    if (departure === 1 && lastOpacity === '0') return

    accumulated += ms
    const interval = 1000 / (targetFps || 60)
    if (accumulated < interval - 1 && departure < 1) return
    const delta = Math.min(accumulated, 100) / 1000
    accumulated = accumulated > interval * 1.5 ? 0 : Math.max(0, accumulated - interval)

    if (!touch) {
      const ease = 1 - Math.exp(-4 * delta)
      px += (targetX - px) * ease
      py += (targetY - py) * ease
    }

    const phase = (time * 2 * Math.PI) / 28
    const arc = Math.sin(phase)
    const away = 1 - Math.cos(phase)
    const depth = 1 + 0.17 * away + 0.095 * arc + 0.36 * departure
    // On narrow screens the wrap happens beyond both edges, below the statistics.
    const pass = ((time + 13) % 28) / 28
    const margin = radius * 1.12 + 12
    const x = quant(
      phone
        ? pass * (width + 2 * margin) - margin - center
        : width * (0.28 * away + 0.09 * departure) + px * 8
    )
    const y = quant(vertical + (phone ? 6 : height * 0.041) * arc + py * 4)
    const rot = (arc * 3.8).toFixed(2)
    const sc = (fit / depth).toFixed(4)
    const nextTransform = `translate3d(${x}px,${y}px,0) rotate(${rot}deg) scale(${sc})`
    if (nextTransform !== lastTransform) {
      image.style.transform = nextTransform
      lastTransform = nextTransform
    }

    const nextOpacity =
      departure >= 1 ? '0' : (1 - departure * departure * (3 - 2 * departure)).toFixed(3)
    if (nextOpacity !== lastOpacity) {
      image.style.opacity = nextOpacity
      lastOpacity = nextOpacity
    }
  }

  function resume() {
    unsubscribe?.()
    unsubscribe = undefined
    if (motion.matches) {
      image.removeAttribute('style')
      lastTransform = ''
      lastOpacity = ''
    } else if (image.naturalWidth) {
      measure()
      unsubscribe = subscribe(draw)
    }
  }

  const observer = new ResizeObserver(measure)
  for (const element of [hero, image, hero.querySelector('.hero-copy')]) observer.observe(element)
  motion.addEventListener('change', resume, options)
  image.addEventListener('load', resume, options)
  resume()

  return () => {
    controller.abort()
    observer.disconnect()
    unsubscribe?.()
  }
}
