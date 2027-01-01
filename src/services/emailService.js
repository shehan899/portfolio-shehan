import emailjs from '@emailjs/browser'
import {isSafeEmail,hasUnsafeHeaderChars} from '../data/securityValidation.js'

const COOLDOWN_MS = 30_000
const COOLDOWN_KEY = 'orbital:contact-last-sent'

export const INPUT_LIMITS = {
  nameMax: 80,
  emailMax: 254,
  subjectMax: 120,
  messageMin: 10,
  messageMax: 3000,
}

export const SOURCES = {
  page: 'Contact Page',
  popup: "Let's Connect",
}

let lastSentMemory = 0
let inFlight = false

function readLastSent() {
  try {
    const raw = Number(sessionStorage.getItem(COOLDOWN_KEY) || 0)
    return Math.max(lastSentMemory, Number.isFinite(raw) ? raw : 0)
  } catch {
    return lastSentMemory
  }
}

function writeLastSent(ts) {
  lastSentMemory = ts
  try {
    sessionStorage.setItem(COOLDOWN_KEY, String(ts))
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

export function resetCooldownForTests() {
  lastSentMemory = 0
  inFlight = false
  try {
    sessionStorage.removeItem(COOLDOWN_KEY)
  } catch {
    // Ignore.
  }
}

export function getEmailConfig(env = import.meta.env) {
  const serviceId = String(env?.VITE_EMAILJS_SERVICE_ID || '').trim()
  const templateId = String(env?.VITE_EMAILJS_TEMPLATE_ID || '').trim()
  const publicKey = String(env?.VITE_EMAILJS_PUBLIC_KEY || '').trim()
  const recaptchaSiteKey = String(env?.VITE_RECAPTCHA_SITE_KEY || '').trim()
  const devMock =
    Boolean(env?.DEV) && String(env?.VITE_EMAILJS_DEV_MOCK || '').toLowerCase() === 'true'

  return {
    serviceId,
    templateId,
    publicKey,
    recaptchaSiteKey,
    devMock,
    configured: Boolean(serviceId && templateId && publicKey),
    captchaConfigured: Boolean(recaptchaSiteKey),
  }
}

export function formatSubmissionTime(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZoneName: 'short',
    }).format(date)
  } catch {
    return date.toISOString()
  }
}

export function validateContactInput(raw) {
  const name = String(raw?.name || '').trim()
  const email = String(raw?.email || '').trim()
  const subject = String(raw?.subject || '').trim()
  const message = String(raw?.message || '').trim()
  const honeypot = String(raw?.website || '').trim()

  if (honeypot) {
    return { ok: true, honeypot: true, cleaned: { name, email, subject, message } }
  }
  if([raw?.name,raw?.email,raw?.subject,raw?.message].some(v=>v!==undefined&&typeof v!=='string'))return {ok:false,error:'invalid'}
  if(hasUnsafeHeaderChars([raw?.name,raw?.email,raw?.subject].filter(Boolean).join(''))||message.includes('\0'))return {ok:false,error:'invalid'}
  if (!name || name.length > INPUT_LIMITS.nameMax) {
    return { ok: false, error: 'invalid' }
  }
  if (!email || email.length > INPUT_LIMITS.emailMax || !isSafeEmail(email)) {
    return { ok: false, error: 'invalid' }
  }
  if (subject.length > INPUT_LIMITS.subjectMax) {
    return { ok: false, error: 'size' }
  }
  if (message.length < INPUT_LIMITS.messageMin) {
    return { ok: false, error: 'invalid' }
  }
  if (message.length > INPUT_LIMITS.messageMax) {
    return { ok: false, error: 'size' }
  }

  return {
    ok: true,
    honeypot: false,
    cleaned: { name, email, subject, message },
  }
}

export function buildTemplateParams(cleaned, source, date = new Date(), captchaToken = '') {
  const resolvedSource = source === SOURCES.popup ? SOURCES.popup : SOURCES.page
  const defaultTitle =
    resolvedSource === SOURCES.popup
      ? "New message via Let's Connect"
      : 'New message via Contact Page'

  const params = {
    name: cleaned.name,
    email: cleaned.email,
    title: cleaned.subject || defaultTitle,
    message: cleaned.message,
    source: resolvedSource,
    time: formatSubmissionTime(date),
  }

  const token = String(captchaToken || '').trim()
  if (token) {
    params['g-recaptcha-response'] = token
  }

  return params
}

export async function sendContactEmail(
  rawData,
  {
    source = SOURCES.page,
    captchaToken = '',
    env = import.meta.env,
    sender = emailjs.send,
    now = Date.now(),
  } = {}
) {
  const validation = validateContactInput(rawData)
  if (!validation.ok) {
    return { ok: false, error: validation.error }
  }

  // Silently accept honeypot-triggered bot submissions without calling EmailJS.
  if (validation.honeypot) {
    return { ok: true, mocked: false, filtered: true }
  }

  // One in-flight submission across both forms, before the shared cooldown.
  if(inFlight)return {ok:false,error:'limited'}
  const elapsed = now - readLastSent()
  if (elapsed >= 0 && elapsed < COOLDOWN_MS) {
    return {
      ok: false,
      error: 'limited',
      retryAfterSeconds: Math.ceil((COOLDOWN_MS - elapsed) / 1000),
    }
  }

  const config = getEmailConfig(env)
  const token = String(captchaToken || '').trim()
  const templateParams = buildTemplateParams(validation.cleaned, source, new Date(now), token)

  // Explicit development-only mock mode (never active in production builds).
  if (config.devMock) {
    inFlight=true
    try{await new Promise((r) => setTimeout(r, 350));writeLastSent(now);return { ok: true, mocked: true, templateParams }}finally{inFlight=false}
  }

  if (!config.configured) {
    return { ok: false, error: 'unconfigured' }
  }

  if (!config.captchaConfigured) {
    return { ok: false, error: 'captcha_unconfigured' }
  }

  if (!token) {
    return { ok: false, error: 'captcha_missing' }
  }

  inFlight=true
  try {
    const response = await sender(config.serviceId, config.templateId, templateParams, {
      publicKey: config.publicKey,
      blockHeadless: true,
      limitRate: {
        id: 'portfolio-contact',
        throttle: COOLDOWN_MS,
      },
    })

    if (response?.status === 200) {
      writeLastSent(now)
      return { ok: true, mocked: false }
    }
    return { ok: false, error: 'provider', resetCaptcha: true }
  } catch (err) {
    const code = Number(err?.status || 0)
    const text = String(err?.text || err?.message || '').toLowerCase()
    if (code === 429 || text.includes('too many') || text.includes('rate')) {
      return { ok: false, error: 'limited', resetCaptcha: true }
    }
    if (code === 403 || text.includes('origin') || text.includes('domain') || text.includes('allowlist')) {
      return { ok: false, error: 'domain', resetCaptcha: true }
    }
    if (text.includes('recaptcha') || text.includes('captcha')) {
      return { ok: false, error: 'captcha_failed', resetCaptcha: true }
    }
    return { ok: false, error: 'provider', resetCaptcha: true }
  } finally {inFlight=false}
}
