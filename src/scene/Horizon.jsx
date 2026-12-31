import { memo, useEffect, useRef } from 'react'
import { profile } from './quality'

function Environment() {
  const ref = useRef(null)
  useEffect(() => {
    const background = ref.current
    const canvas = background.querySelector('canvas')
    const motion = matchMedia('(prefers-reduced-motion:reduce)')
    let stop
    let timer
    let idleId
    let version = 0
    let lost = false

    function cancelScheduled() {
      clearTimeout(timer)
      if (idleId && typeof cancelIdleCallback === 'function') {
        cancelIdleCallback(idleId)
        idleId = 0
      }
    }

    function reset() {
      version++
      cancelScheduled()
      stop?.()
      stop = undefined
      background.dataset.quality = 'fallback'
    }

    function update() {
      reset()
      const hints = profile()
      if (lost || hints.reduced || document.hidden) return
      const current = version

      const boot = async () => {
        try {
          const { start } = await import('./environment')
          if (current === version && !document.hidden) {
            stop = start(canvas, hints)
          }
        } catch (error) {
          console.warn('Static orbit fallback active:', error)
        }
      }

      // Let first paint complete cleanly, then start lightweight WebGL2 immediately
      // (longer delay only on constrained/slow networks).
      if (hints.limited) {
        timer = setTimeout(boot, 1200)
      } else if (typeof requestIdleCallback === 'function') {
        idleId = requestIdleCallback(boot, { timeout: 350 })
      } else {
        timer = setTimeout(boot, 120)
      }
    }

    function loss(e) {
      e.preventDefault()
      lost = true
      reset()
    }
    function restore() {
      lost = false
      update()
    }
    function visibility() {
      if (!stop && !document.hidden) update()
    }

    motion.addEventListener('change', update)
    document.addEventListener('visibilitychange', visibility)
    canvas.addEventListener('webglcontextlost', loss)
    canvas.addEventListener('webglcontextrestored', restore)
    update()

    return () => {
      reset()
      motion.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', visibility)
      canvas.removeEventListener('webglcontextlost', loss)
      canvas.removeEventListener('webglcontextrestored', restore)
    }
  }, [])

  return (
    <div className="environment" aria-hidden="true" ref={ref}>
      <div className="sky" />
      <img
        className="rising-moon"
        alt=""
        width="512"
        height="512"
        decoding="async"
        fetchPriority="low"
      />
      <canvas />
    </div>
  )
}

export default memo(Environment)
