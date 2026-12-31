// Unified, dynamic-height-safe section navigation & scroll controller.
// Guarantees first-click accuracy across desktop, mobile, footer, and internal links
// without conflicting animations or scroll hijacking.

const activeListeners = new Set()
let animRaf = 0
let cancelInputController = null
let lockedTargetId = null

export function getNavbarOffset() {
  if (typeof document === 'undefined') return 84
  const header = document.querySelector('.site > header')
  if (!header) return 84
  return Math.ceil(header.getBoundingClientRect().height)
}

export function computeSectionScrollTop(sectionId, doc = document, win = window) {
  if (!sectionId || sectionId === 'hero') return 0
  const el = doc.getElementById(sectionId)
  if (!el) return null
  const headerH = getNavbarOffset()
  const maxScroll = Math.max(0, doc.documentElement.scrollHeight - win.innerHeight)
  const rawTop = el.getBoundingClientRect().top + win.scrollY - headerH
  return Math.max(0, Math.min(maxScroll, Math.round(rawTop)))
}

export function getLockedNavigationTarget() {
  return lockedTargetId
}

export function subscribeNavigationActive(fn) {
  activeListeners.add(fn)
  return () => activeListeners.delete(fn)
}

function notifyActive(id) {
  for (const fn of activeListeners) fn(id)
}

export function cancelActiveNavigation() {
  if (animRaf) {
    cancelAnimationFrame(animRaf)
    animRaf = 0
  }
  if (cancelInputController) {
    cancelInputController.abort()
    cancelInputController = null
  }
  lockedTargetId = null
}

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3
}

export function navigateToSection(sectionId, { updateHash = true, instant = false } = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  const id = String(sectionId || 'hero').replace(/^#/, '') || 'hero'
  if (id !== 'hero' && !document.getElementById(id)) return false

  cancelActiveNavigation()
  lockedTargetId = id
  notifyActive(id)

  if (updateHash) {
    const nextUrl =
      id === 'hero'
        ? location.pathname + location.search
        : location.pathname + location.search + '#' + id
    if (location.pathname + location.search + location.hash !== nextUrl) {
      history.pushState({ section: id }, '', nextUrl)
    }
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const targetY = computeSectionScrollTop(id)
  if (targetY === null) {
    lockedTargetId = null
    return false
  }

  if (instant || reduced || Math.abs(targetY - window.scrollY) < 2) {
    window.scrollTo({ top: targetY, left: 0, behavior: 'instant' })
    lockedTargetId = null
    return true
  }

  const startY = window.scrollY
  const initialDistance = Math.abs(targetY - startY)
  const duration = Math.min(620, Math.max(320, 260 + initialDistance * 0.085))
  const startTime = performance.now()

  // Abort smoothly if the visitor manually takes over scrolling.
  cancelInputController = new AbortController()
  const abortOnUserInput = (e) => {
    if (
      e.type === 'keydown' &&
      !['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)
    ) {
      return
    }
    cancelActiveNavigation()
  }
  const opts = { signal: cancelInputController.signal, passive: true }
  window.addEventListener('wheel', abortOnUserInput, opts)
  window.addEventListener('touchstart', abortOnUserInput, opts)
  window.addEventListener('pointerdown', abortOnUserInput, opts)
  window.addEventListener('keydown', abortOnUserInput, opts)

  function step(now) {
    const progress = Math.min(1, (now - startTime) / duration)
    // Re-evaluate live target position each frame so dynamic heights never cause short stops.
    const liveTarget = computeSectionScrollTop(id)
    if (liveTarget === null) {
      cancelActiveNavigation()
      return
    }
    const nextY = startY + (liveTarget - startY) * easeOutCubic(progress)
    window.scrollTo({ top: Math.round(nextY), left: 0, behavior: 'instant' })

    if (progress < 1) {
      animRaf = requestAnimationFrame(step)
    } else {
      // Final exact snap to liveTarget in case layout settled on the last frame.
      const finalTarget = computeSectionScrollTop(id)
      if (finalTarget !== null) {
        window.scrollTo({ top: finalTarget, left: 0, behavior: 'instant' })
      }
      cancelActiveNavigation()
    }
  }

  animRaf = requestAnimationFrame(step)
  return true
}

export function handleSectionLinkClick(event, sectionId, onBeforeNavigate) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
    return
  }
  event.preventDefault()
  onBeforeNavigate?.()
  navigateToSection(sectionId)
}
