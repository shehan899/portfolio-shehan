import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { MessageCircleMore, RotateCcw, X } from 'lucide-react'
import ContactForm from './ContactForm'
import './signal.css'

const STORAGE_KEY = 'orbital:cosmic-signal-pos'
const DRAG_THRESHOLD = 6

function readSavedPosition() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (typeof parsed?.x === 'number' && typeof parsed?.y === 'number' && Number.isFinite(parsed.x) && Number.isFinite(parsed.y)) {
      return { x: parsed.x, y: parsed.y }
    }
  } catch {
    // Ignore storage access errors (private mode / blocked storage).
  }
  return null
}

function savePosition(pos) {
  try {
    if (pos) localStorage.setItem(STORAGE_KEY, JSON.stringify({ x: Math.round(pos.x), y: Math.round(pos.y) }))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage access errors.
  }
}

function getSafeInsets(el) {
  const style = getComputedStyle(el)
  return {
    top: parseFloat(style.getPropertyValue('--sat')) || 0,
    right: parseFloat(style.getPropertyValue('--sar')) || 0,
    bottom: parseFloat(style.getPropertyValue('--sab')) || 0,
    left: parseFloat(style.getPropertyValue('--sal')) || 0,
  }
}

function CosmicSignal() {
  const dialog = useRef(null)
  const launcher = useRef(null)
  const timer = useRef()
  const rafId = useRef(0)
  const suppressClick = useRef(false)

  // Live drag & transform state kept in refs to avoid React re-renders during drag.
  const offset = useRef({ dx: 0, dy: 0 })
  const savedAbs = useRef(null)
  const drag = useRef({
    active: false,
    moved: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    anchorX: 0,
    anchorY: 0,
    bounds: null,
    pendingDx: 0,
    pendingDy: 0,
    lastAbsX: 0,
    lastAbsY: 0,
  })

  const [hasCustomPos, setHasCustomPos] = useState(() => readSavedPosition() !== null)

  const getViewportAndBounds = useCallback((btn) => {
    const vv = window.visualViewport
    const vw = vv ? vv.width : innerWidth
    const vh = vv ? vv.height : innerHeight
    const insets = getSafeInsets(btn)
    const header = document.querySelector('.site > header')
    const headerH = header ? header.offsetHeight : 68
    const w = btn.offsetWidth || 90
    const h = btn.offsetHeight || 100
    const anchorX = btn.offsetLeft
    const anchorY = btn.offsetTop

    const minX = Math.max(10, insets.left + 10)
    const maxX = Math.max(minX, vw - w - Math.max(10, insets.right + 10))
    const minY = Math.max(headerH + 8, insets.top + 12)
    const maxY = Math.max(minY, vh - h - Math.max(12, insets.bottom + 10))

    return { vw, vh, insets, w, h, anchorX, anchorY, minX, maxX, minY, maxY }
  }, [])

  const applyTransform = useCallback((btn, dx, dy) => {
    offset.current.dx = dx
    offset.current.dy = dy
    if (dx === 0 && dy === 0) {
      btn.style.translate = ''
    } else {
      btn.style.translate = `${Math.round(dx * 2) / 2}px ${Math.round(dy * 2) / 2}px`
    }
  }, [])

  const clampAndApply = useCallback(
    (absPos) => {
      const btn = launcher.current
      if (!btn) return
      const b = getViewportAndBounds(btn)
      const clampedX = Math.min(b.maxX, Math.max(b.minX, absPos.x))
      const clampedY = Math.min(b.maxY, Math.max(b.minY, absPos.y))
      savedAbs.current = { x: clampedX, y: clampedY }
      applyTransform(btn, clampedX - b.anchorX, clampedY - b.anchorY)
    },
    [applyTransform, getViewportAndBounds]
  )

  const positionDialog = useCallback(() => {
    const node = dialog.current
    const btn = launcher.current
    if (!node || !btn) return

    const vv = window.visualViewport
    const vw = vv ? vv.width : innerWidth
    const vh = vv ? vv.height : innerHeight
    const bottomOffset = vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0
    const insets = getSafeInsets(btn)
    const gap = vw <= 700 ? 10 : 22

    node.style.setProperty('--visible-height', vh + 'px')
    node.style.setProperty('--bottom-offset', bottomOffset + 'px')

    // When in default bottom-right position, clear custom coordinates so default CSS applies.
    if (!savedAbs.current) {
      node.style.removeProperty('--dlg-left')
      node.style.removeProperty('--dlg-top')
      node.classList.remove('anchored-custom')
      return
    }

    const btnRect = btn.getBoundingClientRect()
    const maxW = Math.min(394, vw - 2 * gap)
    const maxH = Math.max(240, vh - gap * 2 - insets.top - insets.bottom)
    const dlgW = node.open && node.offsetWidth ? Math.min(node.offsetWidth, maxW) : maxW
    const dlgH = node.open && node.offsetHeight ? Math.min(node.offsetHeight, maxH) : Math.min(460, maxH)

    const minLeft = Math.max(gap, insets.left + gap)
    const maxLeft = Math.max(minLeft, vw - dlgW - Math.max(gap, insets.right + gap))
    const minTop = Math.max(gap, insets.top + gap)
    const maxTop = Math.max(minTop, vh - dlgH - Math.max(gap, insets.bottom + gap))

    // Place horizontally relative to the button, preferring the side with more room.
    const btnCenterX = btnRect.left + btnRect.width / 2
    const preferredLeft = btnCenterX > vw / 2 ? btnRect.right - dlgW : btnRect.left
    const left = Math.min(maxLeft, Math.max(minLeft, preferredLeft))

    // Place vertically above or below the button when space permits; otherwise clamp inside viewport.
    const spaceAbove = btnRect.top - minTop - 12
    const spaceBelow = maxTop + dlgH - btnRect.bottom - 12
    let preferredTop
    if (spaceAbove >= dlgH) {
      preferredTop = btnRect.top - dlgH - 12
    } else if (spaceBelow >= dlgH) {
      preferredTop = btnRect.bottom + 12
    } else {
      preferredTop = btnRect.top + btnRect.height / 2 - dlgH / 2
    }
    const top = Math.min(maxTop, Math.max(minTop, preferredTop))

    node.style.setProperty('--dlg-left', Math.round(left) + 'px')
    node.style.setProperty('--dlg-top', Math.round(top) + 'px')
    node.classList.add('anchored-custom')
  }, [])

  function setOpenClasses(isOpen) {
    document.documentElement.classList.toggle('connect-open', isOpen)
    document.querySelector('.site')?.classList.toggle('connect-open', isOpen)
  }

  function open() {
    const node = dialog.current
    if (!node || node.open) return
    setOpenClasses(true)
    positionDialog()
    node.showModal()
    // Re-measure with actual rendered dialog height after showModal().
    requestAnimationFrame(positionDialog)
  }

  function close() {
    const node = dialog.current
    if (!node || node.classList.contains('closing')) return
    node.classList.add('closing')
    timer.current = setTimeout(
      () => {
        node.close()
        node.classList.remove('closing')
        setOpenClasses(false)
        launcher.current?.focus({ preventScroll: true })
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 190
    )
  }

  function resetPosition() {
    const btn = launcher.current
    savedAbs.current = null
    savePosition(null)
    setHasCustomPos(false)
    if (btn) {
      btn.classList.add('resetting')
      applyTransform(btn, 0, 0)
      setTimeout(() => btn.classList.remove('resetting'), 260)
    }
    positionDialog()
  }

  function onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const btn = launcher.current
    if (!btn) return

    const b = getViewportAndBounds(btn)
    const d = drag.current
    const currentX = b.anchorX + offset.current.dx
    const currentY = b.anchorY + offset.current.dy
    d.active = true
    d.moved = false
    d.pointerId = e.pointerId
    d.startX = e.clientX
    d.startY = e.clientY
    d.originX = currentX
    d.originY = currentY
    d.anchorX = b.anchorX
    d.anchorY = b.anchorY
    d.bounds = b
    d.pendingDx = offset.current.dx
    d.pendingDy = offset.current.dy
    d.lastAbsX = currentX
    d.lastAbsY = currentY

    try {
      btn.setPointerCapture(e.pointerId)
    } catch {
      // Ignore if pointer capture is unavailable.
    }
  }

  function onPointerMove(e) {
    const d = drag.current
    if (!d.active || e.pointerId !== d.pointerId) return

    const deltaX = e.clientX - d.startX
    const deltaY = e.clientY - d.startY
    if (!d.moved) {
      if (Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) return
      d.moved = true
      launcher.current?.classList.add('dragging')
    }

    const { minX, maxX, minY, maxY } = d.bounds
    const nextX = Math.min(maxX, Math.max(minX, d.originX + deltaX))
    const nextY = Math.min(maxY, Math.max(minY, d.originY + deltaY))
    d.lastAbsX = nextX
    d.lastAbsY = nextY
    d.pendingDx = nextX - d.anchorX
    d.pendingDy = nextY - d.anchorY

    if (!rafId.current) {
      rafId.current = requestAnimationFrame(() => {
        rafId.current = 0
        if (launcher.current) applyTransform(launcher.current, d.pendingDx, d.pendingDy)
      })
    }
  }

  function finishDrag(e, cancelled = false) {
    const d = drag.current
    if (!d.active || (e && e.pointerId !== d.pointerId)) return

    const btn = launcher.current
    d.active = false
    if (rafId.current) {
      cancelAnimationFrame(rafId.current)
      rafId.current = 0
    }
    if (btn) {
      btn.classList.remove('dragging')
      try {
        if (e && btn.hasPointerCapture(e.pointerId)) btn.releasePointerCapture(e.pointerId)
      } catch {
        // Ignore release errors.
      }
    }

    if (d.moved) {
      suppressClick.current = true
      setTimeout(() => {
        suppressClick.current = false
      }, 0)

      if (cancelled && btn) {
        applyTransform(btn, d.originX - d.anchorX, d.originY - d.anchorY)
      } else if (btn) {
        applyTransform(btn, d.pendingDx, d.pendingDy)
        const pos = { x: d.lastAbsX, y: d.lastAbsY }
        savedAbs.current = pos
        savePosition(pos)
        setHasCustomPos(true)
      }
    }
    d.moved = false
    d.pointerId = null
  }

  function handleClick() {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    open()
  }

  useEffect(() => {
    const restored = readSavedPosition()
    if (restored) {
      savedAbs.current = restored
      // Wait one frame for layout/CSS metrics to settle before clamping.
      requestAnimationFrame(() => {
        if (savedAbs.current) clampAndApply(savedAbs.current)
      })
    }

    let resizeRaf = 0
    function onViewportChange() {
      if (resizeRaf) return
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0
        if (savedAbs.current) clampAndApply(savedAbs.current)
        positionDialog()
      })
    }

    const viewport = window.visualViewport
    positionDialog()
    window.addEventListener('resize', onViewportChange, { passive: true })
    window.addEventListener('orientationchange', onViewportChange, { passive: true })
    viewport?.addEventListener('resize', onViewportChange)
    viewport?.addEventListener('scroll', onViewportChange)

    return () => {
      clearTimeout(timer.current)
      if (rafId.current) cancelAnimationFrame(rafId.current)
      if (resizeRaf) cancelAnimationFrame(resizeRaf)
      setOpenClasses(false)
      window.removeEventListener('resize', onViewportChange)
      window.removeEventListener('orientationchange', onViewportChange)
      viewport?.removeEventListener('resize', onViewportChange)
      viewport?.removeEventListener('scroll', onViewportChange)
    }
  }, [clampAndApply, positionDialog])

  return (
    <>
      <button
        type="button"
        className="signal"
        aria-label="Open contact form (drag to reposition)"
        aria-haspopup="dialog"
        aria-controls="connect"
        ref={launcher}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => finishDrag(e, false)}
        onPointerCancel={(e) => finishDrag(e, true)}
        onClick={handleClick}
      >
        <span className="signal-device">
          <img
            src="./orbit/cosmic-signal.webp"
            width="80"
            height="80"
            decoding="async"
            draggable={false}
            alt=""
          />
          <MessageCircleMore className="signal-chat" aria-hidden="true" />
        </span>
        <span className="signal-label">Let&apos;s Connect</span>
      </button>
      <dialog
        ref={dialog}
        id="connect"
        aria-labelledby="connect-title"
        aria-describedby="connect-details"
        onCancel={(e) => {
          e.preventDefault()
          close()
        }}
        onClick={(e) => {
          if (e.target !== e.currentTarget) return
          const r = e.currentTarget.getBoundingClientRect()
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
            close()
        }}
      >
        <div className="connect-titlebar">
          <h2 id="connect-title">Let&apos;s Connect</h2>
          <div className="connect-actions">
            {hasCustomPos && (
              <button
                type="button"
                className="connect-reset"
                aria-label="Reset button position"
                title="Reset button to bottom-right"
                onClick={resetPosition}
              >
                <RotateCcw size={16} aria-hidden="true" />
              </button>
            )}
            <button type="button" aria-label="Close contact form" onClick={close}>
              <X size={20} />
            </button>
          </div>
        </div>
        <p id="connect-details">Have a project in mind? I&apos;d love to hear from you.</p>
        <ContactForm compact />
      </dialog>
    </>
  )
}

export default memo(CosmicSignal)
