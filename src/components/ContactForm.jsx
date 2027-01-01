import { useCallback, useRef, useState } from 'react'
import { ArrowUpRight, LoaderCircle, LockKeyhole } from 'lucide-react'
import { usePortfolio,usePortfolioPreview } from '../data/portfolioContext.js'
import { getEmailConfig, INPUT_LIMITS, sendContactEmail, SOURCES } from '../services/emailService'
import RecaptchaWidget from './RecaptchaWidget'

const SUCCESS_MESSAGE =
  "Thank you! Your message has been sent successfully. I'll get back to you soon."

const MOCK_MESSAGE =
  '[Dev Mock Mode] Submission simulated locally — no real email was sent.'

const ERROR_MESSAGES = {
  invalid: 'Please check your name, email address, and message (at least 10 characters).',
  limited: 'Please wait a moment before sending another message.',
  unconfigured: 'Contact delivery is not configured in this environment. Your message is still in the form.',
  captcha_unconfigured:
    'Security verification is not configured in this environment. Your message is still in the form.',
  captcha_missing: 'Please complete the "I\'m not a robot" verification before sending.',
  captcha_expired: 'Verification expired. Please complete the "I\'m not a robot" checkbox again.',
  captcha_error: 'Verification could not be completed. Please retry or email me directly.',
  captcha_failed: 'Verification was rejected. Please complete the checkbox again and retry.',
  domain: 'This domain is not authorized for live EmailJS delivery. Your message is still in the form.',
  size: 'Please shorten your message and try again.',
  provider: 'We could not send your message right now. Your details are still saved in the form — please try again.',
}

export default function ContactForm({ compact = false }) {
  const {personalInfo}=usePortfolio()
  const preview=usePortfolioPreview()
  const [status, setStatus] = useState('')
  const [captchaToken, setCaptchaToken] = useState('')
  const [captchaActive, setCaptchaActive] = useState(false)
  const sending = useRef(false)
  const lastSignature = useRef('')
  const captchaRef = useRef(null)

  const busy = status === 'sending'
  const source = compact ? SOURCES.popup : SOURCES.page
  const config = getEmailConfig()

  const handleCaptchaVerify = useCallback((token) => {
    setCaptchaToken(token || '')
    setStatus((prev) => (prev.startsWith('captcha_') ? '' : prev))
  }, [])

  const handleCaptchaExpire = useCallback(() => {
    setCaptchaToken('')
    setStatus('captcha_expired')
  }, [])

  const handleCaptchaError = useCallback(() => {
    setCaptchaToken('')
    setStatus('captcha_error')
  }, [])

  function activateCaptcha() {
    if (!preview&&!captchaActive) setCaptchaActive(true)
  }

  function change(e) {
    activateCaptcha()
    const input = e.target
    const value = input.value.trim()
    input.setCustomValidity(
      input.required && !value
        ? 'Please complete this field.'
        : input.name === 'message' && value.length < INPUT_LIMITS.messageMin
          ? `Please write at least ${INPUT_LIMITS.messageMin} characters.`
          : ''
    )
    lastSignature.current = ''
    if (!sending.current && status) setStatus('')
  }

  async function submit(event) {
    event.preventDefault()
    if (preview||sending.current) return

    const form = event.currentTarget
    if (!form.checkValidity()) {
      form.reportValidity()
      setStatus('invalid')
      return
    }

    const data = Object.fromEntries(new FormData(form))
    const signature = `${source}|${data.name}|${data.email}|${data.subject || ''}|${data.message}`
    if (signature === lastSignature.current && status === 'accepted') return

    sending.current = true
    setStatus('sending')

    try {
      const result = await sendContactEmail(data, { source, captchaToken })
      if (result.ok) {
        form.reset()
        lastSignature.current = signature
        setCaptchaToken('')
        captchaRef.current?.reset()
        setStatus(result.mocked ? 'mocked' : 'accepted')
      } else {
        if (result.resetCaptcha) {
          setCaptchaToken('')
          captchaRef.current?.reset()
        }
        setStatus(Object.hasOwn(ERROR_MESSAGES, result.error) ? result.error : 'provider')
      }
    } catch {
      setCaptchaToken('')
      captchaRef.current?.reset()
      setStatus('provider')
    } finally {
      sending.current = false
    }
  }

  return (
    <form
      className="contact-form"
      onSubmit={submit}
      onInput={change}
      onFocus={activateCaptcha}
      noValidate={false}
    >
      <fieldset disabled={busy||preview}>
        <label>
          Name
          <input name="name" autoComplete="name" maxLength={INPUT_LIMITS.nameMax} required />
        </label>
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            maxLength={INPUT_LIMITS.emailMax}
            pattern="[^@\s]+@[^@\s]+\.[^@\s]{2,}"
            required
          />
        </label>
        {!compact && (
          <label>
            Subject (optional)
            <input name="subject" maxLength={INPUT_LIMITS.subjectMax} />
          </label>
        )}
        <label>
          Message
          <textarea
            name="message"
            placeholder="Tell me about your project…"
            rows={compact ? 3 : 4}
            minLength={INPUT_LIMITS.messageMin}
            maxLength={INPUT_LIMITS.messageMax}
            required
          />
        </label>
        <label hidden aria-hidden="true" className="trap">
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        {!preview&&!config.devMock && (
          <RecaptchaWidget
            ref={captchaRef}
            siteKey={config.recaptchaSiteKey}
            active={captchaActive}
            onVerify={handleCaptchaVerify}
            onExpire={handleCaptchaExpire}
            onError={handleCaptchaError}
          />
        )}
        <button type="submit" className="primary" aria-busy={busy} disabled={busy||preview}>
          {busy ? 'Sending…' : 'Send Message'}
          {busy ? <LoaderCircle className="animate-spin" size={17} /> : <ArrowUpRight size={18} />}
        </button>
      </fieldset>
      <div role="status" aria-live="polite" className="form-status">
        {preview&&'Private draft preview: contact sending is disabled.'}
        {status === 'accepted' && SUCCESS_MESSAGE}
        {status === 'mocked' && MOCK_MESSAGE}
        {ERROR_MESSAGES[status] && (
          <span>
            {ERROR_MESSAGES[status]}{' '}
            <a href={'mailto:' + personalInfo.email}>Email me directly</a>
          </span>
        )}
      </div>
      <small>
        <LockKeyhole size={13} />
        Your details are used only to respond to your enquiry.
      </small>
    </form>
  )
}
