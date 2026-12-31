import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'

const RECAPTCHA_SCRIPT_ID = 'google-recaptcha-v2-api'
const RECAPTCHA_SRC = 'https://www.google.com/recaptcha/api.js?render=explicit'

let scriptPromise = null

function loadRecaptchaApi() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'))
  if (window.grecaptcha?.render) return Promise.resolve(window.grecaptcha)
  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise((resolve, reject) => {
    const waitForReady = () => {
      if (window.grecaptcha?.ready) {
        window.grecaptcha.ready(() => resolve(window.grecaptcha))
      } else if (window.grecaptcha?.render) {
        resolve(window.grecaptcha)
      } else {
        setTimeout(waitForReady, 50)
      }
    }

    const existing = document.getElementById(RECAPTCHA_SCRIPT_ID)
    if (existing) {
      existing.addEventListener('load', waitForReady, { once: true })
      existing.addEventListener('error', () => {
        scriptPromise = null
        reject(new Error('reCAPTCHA script failed to load'))
      }, { once: true })
      if (window.grecaptcha) waitForReady()
      return
    }

    const script = document.createElement('script')
    script.id = RECAPTCHA_SCRIPT_ID
    script.src = RECAPTCHA_SRC
    script.async = true
    script.defer = true
    script.onload = waitForReady
    script.onerror = () => {
      scriptPromise = null
      script.remove()
      reject(new Error('reCAPTCHA script failed to load'))
    }
    document.head.appendChild(script)
  })

  return scriptPromise
}

const RecaptchaWidget = forwardRef(function RecaptchaWidget(
  { siteKey, active = false, onVerify, onExpire, onError },
  ref
) {
  const hostRef = useRef(null)
  const slotRef = useRef(null)
  const widgetIdRef = useRef(null)
  const callbacksRef = useRef({ onVerify, onExpire, onError })

  const [observed, setObserved] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const shouldLoad = active || observed

  useEffect(() => {
    callbacksRef.current = { onVerify, onExpire, onError }
  })

  // Lazy-load reCAPTCHA only when the form approaches the viewport (or is activated).
  useEffect(() => {
    if (shouldLoad || !siteKey) return
    const host = hostRef.current
    if (!host || typeof IntersectionObserver === 'undefined') {
      const id = requestAnimationFrame(() => setObserved(true))
      return () => cancelAnimationFrame(id)
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setObserved(true)
          io.disconnect()
        }
      },
      { rootMargin: '250px' }
    )
    io.observe(host)
    return () => io.disconnect()
  }, [shouldLoad, siteKey])

  useEffect(() => {
    if (!shouldLoad || !siteKey || widgetIdRef.current !== null) return
    let cancelled = false

    loadRecaptchaApi()
      .then((grecaptcha) => {
        if (cancelled || !slotRef.current || widgetIdRef.current !== null) return
        const hostWidth = hostRef.current?.clientWidth || 320
        const size = hostWidth > 0 && hostWidth < 304 ? 'compact' : 'normal'
        widgetIdRef.current = grecaptcha.render(slotRef.current, {
          sitekey: siteKey,
          theme: 'dark',
          size,
          callback: (token) => callbacksRef.current.onVerify?.(token),
          'expired-callback': () => callbacksRef.current.onExpire?.(),
          'error-callback': () => callbacksRef.current.onError?.(),
        })
        setLoadFailed(false)
      })
      .catch(() => {
        if (cancelled) return
        setLoadFailed(true)
        callbacksRef.current.onError?.()
      })

    return () => {
      cancelled = true
    }
  }, [shouldLoad, siteKey])

  useImperativeHandle(
    ref,
    () => ({
      reset() {
        if (widgetIdRef.current !== null && window.grecaptcha?.reset) {
          try {
            window.grecaptcha.reset(widgetIdRef.current)
          } catch {
            // Ignore reset errors if widget was unmounted.
          }
        }
      },
    }),
    []
  )

  if (!siteKey) return null

  return (
    <div className="recaptcha-wrap" ref={hostRef}>
      <div className="recaptcha-slot" ref={slotRef} />
      {loadFailed && (
        <p className="recaptcha-note" role="alert">
          Security verification could not load. Please check your connection and reload.
        </p>
      )}
    </div>
  )
})

export default RecaptchaWidget
