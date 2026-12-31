import { personalInfo } from '../src/data/portfolioData.js'

const maxBody = 16 * 1024
const windowMs = 10 * 60 * 1000
const mailbox =
  /^[a-z0-9_+%'-]+(?:\.[a-z0-9_+%'-]+)*@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i
const validEmail = (email) => email.length <= 254 && email.indexOf('@') <= 64 && mailbox.test(email)

function parseFields(value) {
  if (!value || Array.isArray(value) || typeof value !== 'object') return
  const { name, email, message, subject = '', website = '', requestId } = value
  if (![name, email, message, subject, website, requestId].every((v) => typeof v === 'string')) return
  if (website || !/^[a-f0-9-]{36}$/i.test(requestId)) return
  if (/\p{Cc}/u.test(name + email + subject) || message.includes('\0')) return
  if (!name.trim() || name.length > 80 || !validEmail(email) || subject.length > 120) return
  if (message.trim().length < 10 || message.length > 3000) return
  return { name: name.trim(), email, subject: subject.trim(), message: message.trim(), requestId }
}

// One bounded limiter per server process. Never trust a caller's forwarded IP.
export function createContactHandler(env, send = fetch) {
  const origins = new Set(
    (env.CONTACT_ORIGINS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  )
  const clients = new Map()
  const pending = new Set()
  return async function contact(req, res, next) {
    if (req.url !== '/api/contact') {
      if (next) return next()
      res.writeHead(404).end()
      return
    }
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Vary', 'Origin')
    function reply(status, error) {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(error ? { error } : { accepted: true }))
    }
    const origin = req.headers.origin
    if (!origins.has(origin)) return reply(403, 'origin')
    res.setHeader('Access-Control-Allow-Origin', origin)
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'POST')
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
      res.writeHead(204).end()
      return
    }
    if (req.method !== 'POST') return reply(405, 'method')
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json')
      return reply(415, 'format')
    const now = Date.now()
    for (const [key, entry] of clients) if (entry.until <= now) clients.delete(key)
    const ip = req.socket.remoteAddress
    const bucket = clients.get(ip) || { count: 0, until: now + windowMs }
    if (++bucket.count > 5 || (!clients.has(ip) && clients.size >= 4096)) {
      res.setHeader('Retry-After', String(Math.ceil((bucket.until - now) / 1000)))
      return reply(429, 'limited')
    }
    clients.set(ip, bucket)
    if (Number(req.headers['content-length']) > maxBody) return reply(413, 'size')
    let fields
    try {
      let size = 0
      const chunks = []
      for await (const chunk of req) {
        size += chunk.length
        if (size > maxBody) return reply(413, 'size')
        chunks.push(chunk)
      }
      fields = parseFields(JSON.parse(Buffer.concat(chunks).toString('utf8')))
    } catch {
      return reply(400, 'invalid')
    }
    if (!fields) return reply(400, 'invalid')
    const { RESEND_API_KEY, CONTACT_FROM, CONTACT_TO } = env
    if (!RESEND_API_KEY || !validEmail(CONTACT_FROM || '') || CONTACT_TO !== personalInfo.email)
      return reply(503, 'unconfigured')
    const { name, email, message, subject, requestId } = fields
    if (pending.has(requestId)) return reply(409, 'pending')
    pending.add(requestId)
    try {
      const result = await send('https://api.resend.com/emails', {
        method: 'POST',
        redirect: 'error',
        headers: {
          Authorization: 'Bearer ' + RESEND_API_KEY,
          'Content-Type': 'application/json',
          'Idempotency-Key': 'portfolio/' + requestId,
        },
        body: JSON.stringify({
          from: CONTACT_FROM,
          to: [CONTACT_TO],
          reply_to: email,
          subject: 'Portfolio enquiry',
          text: [
            'Name: ' + name,
            'Email: ' + email,
            'Subject: ' + (subject || 'Portfolio enquiry'),
            '',
            message,
          ].join('\n'),
        }),
        signal: AbortSignal.timeout(10000),
      })
      if (!result.ok) return reply(502, 'provider')
      const receipt = await result.json()
      if (typeof receipt?.id !== 'string' || !receipt.id.trim()) return reply(502, 'provider')
      return reply(200)
    } catch {
      return reply(502, 'provider')
    } finally {
      pending.delete(requestId)
    }
  }
}
