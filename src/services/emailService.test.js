import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildTemplateParams,
  getEmailConfig,
  resetCooldownForTests,
  sendContactEmail,
  SOURCES,
  validateContactInput,
} from './emailService.js'

const FULL_ENV = {
  DEV: false,
  VITE_EMAILJS_SERVICE_ID: 'service_test',
  VITE_EMAILJS_TEMPLATE_ID: 'template_test',
  VITE_EMAILJS_PUBLIC_KEY: 'public_test',
  VITE_RECAPTCHA_SITE_KEY: 'site_key_test',
}

test('validates required fields, email format, and input limits', () => {
  assert.equal(validateContactInput({ name: '', email: 'a@b.com', message: 'Hello world!' }).ok, false)
  assert.equal(validateContactInput({ name: 'Shehan', email: 'not-an-email', message: 'Hello world!' }).ok, false)
  assert.equal(validateContactInput({ name: 'Shehan', email: 'a@b.com', message: 'short' }).ok, false)
  assert.equal(
    validateContactInput({ name: 'Shehan', email: 'a@b.com', message: 'x'.repeat(3001) }).error,
    'size'
  )
  assert.equal(
    validateContactInput({
      name: 'Shehan',
      email: 'visitor@example.com',
      message: 'Looking to collaborate on a project.',
    }).ok,
    true
  )
})

test('builds exact EmailJS template parameters including g-recaptcha-response', () => {
  const pageParams = buildTemplateParams(
    { name: 'Jane Doe', email: 'jane@example.com', subject: '', message: 'Hello from the contact page.' },
    SOURCES.page,
    new Date('2026-12-31T12:00:00Z'),
    'tok_contact_page_123'
  )
  assert.deepEqual(Object.keys(pageParams), [
    'name',
    'email',
    'title',
    'message',
    'source',
    'time',
    'g-recaptcha-response',
  ])
  assert.equal(pageParams.source, 'Contact Page')
  assert.equal(pageParams.title, 'New message via Contact Page')
  assert.equal(pageParams['g-recaptcha-response'], 'tok_contact_page_123')

  const popupParams = buildTemplateParams(
    { name: 'Jane Doe', email: 'jane@example.com', subject: '', message: 'Hello from the chat popup.' },
    SOURCES.popup,
    new Date('2026-12-31T12:00:00Z'),
    'tok_popup_456'
  )
  assert.equal(popupParams.source, "Let's Connect")
  assert.equal(popupParams.title, "New message via Let's Connect")
  assert.equal(popupParams['g-recaptcha-response'], 'tok_popup_456')
})

test('handles missing EmailJS env vars and missing Site Key configuration cleanly', async () => {
  resetCooldownForTests()
  const missingEmail = await sendContactEmail(
    { name: 'Jane Doe', email: 'jane@example.com', message: 'Testing missing EmailJS configuration.' },
    { source: SOURCES.page, captchaToken: 'tok_123', env: { DEV: false }, now: 1_000_000 }
  )
  assert.equal(missingEmail.ok, false)
  assert.equal(missingEmail.error, 'unconfigured')

  const missingSiteKey = await sendContactEmail(
    { name: 'Jane Doe', email: 'jane@example.com', message: 'Testing missing reCAPTCHA site key.' },
    {
      source: SOURCES.page,
      captchaToken: 'tok_123',
      env: { ...FULL_ENV, VITE_RECAPTCHA_SITE_KEY: '' },
      now: 1_000_000,
    }
  )
  assert.equal(missingSiteKey.ok, false)
  assert.equal(missingSiteKey.error, 'captcha_unconfigured')
})

test('blocks production submission when CAPTCHA token is missing or expired', async () => {
  resetCooldownForTests()
  let called = 0
  const sender = async () => {
    called++
    return { status: 200 }
  }

  const missing = await sendContactEmail(
    { name: 'Alex', email: 'alex@example.com', message: 'Trying to submit without solving CAPTCHA.' },
    { source: SOURCES.page, captchaToken: '', env: FULL_ENV, sender, now: 1_500_000 }
  )
  assert.equal(missing.ok, false)
  assert.equal(missing.error, 'captcha_missing')
  assert.equal(called, 0)

  // Expired token clears back to empty string -> must also be rejected
  const expired = await sendContactEmail(
    { name: 'Alex', email: 'alex@example.com', message: 'Trying to submit after CAPTCHA expired.' },
    { source: SOURCES.popup, captchaToken: '   ', env: FULL_ENV, sender, now: 1_500_100 }
  )
  assert.equal(expired.ok, false)
  assert.equal(expired.error, 'captcha_missing')
  assert.equal(called, 0)
})

test('dev mock mode works only in DEV and never bypasses CAPTCHA in production', async () => {
  resetCooldownForTests()
  const prodConfig = getEmailConfig({ ...FULL_ENV, DEV: false, VITE_EMAILJS_DEV_MOCK: 'true' })
  assert.equal(prodConfig.devMock, false)

  const prodBlocked = await sendContactEmail(
    { name: 'Jane Doe', email: 'jane@example.com', message: 'Production must never bypass CAPTCHA.' },
    { source: SOURCES.popup, captchaToken: '', env: { ...FULL_ENV, DEV: false, VITE_EMAILJS_DEV_MOCK: 'true' }, now: 2_000_000 }
  )
  assert.equal(prodBlocked.ok, false)
  assert.equal(prodBlocked.error, 'captcha_missing')

  const mockRes = await sendContactEmail(
    { name: 'Jane Doe', email: 'jane@example.com', message: 'Testing local dev mock delivery.' },
    { source: SOURCES.popup, env: { DEV: true, VITE_EMAILJS_DEV_MOCK: 'true' }, now: 2_000_000 }
  )
  assert.equal(mockRes.ok, true)
  assert.equal(mockRes.mocked, true)
  assert.equal(mockRes.templateParams.source, "Let's Connect")
})

test('handles failed submission, CAPTCHA rejection, and requests CAPTCHA reset', async () => {
  resetCooldownForTests()
  const rejectCaptcha = async () => {
    throw { status: 400, text: 'reCAPTCHA: The g-recaptcha-response parameter not found or invalid' }
  }
  const res1 = await sendContactEmail(
    { name: 'Alex', email: 'alex@example.com', message: 'Testing rejected CAPTCHA response.' },
    { source: SOURCES.page, captchaToken: 'stale_tok', env: FULL_ENV, sender: rejectCaptcha, now: 2_500_000 }
  )
  assert.equal(res1.ok, false)
  assert.equal(res1.error, 'captcha_failed')
  assert.equal(res1.resetCaptcha, true)

  const networkFail = async () => {
    throw new Error('Network unreachable')
  }
  const res2 = await sendContactEmail(
    { name: 'Alex', email: 'alex@example.com', message: 'Testing network failure CAPTCHA reset.' },
    { source: SOURCES.popup, captchaToken: 'tok_net', env: FULL_ENV, sender: networkFail, now: 2_500_500 }
  )
  assert.equal(res2.ok, false)
  assert.equal(res2.error, 'provider')
  assert.equal(res2.resetCaptcha, true)
})

test('supports independent CAPTCHA tokens for both forms and enforces cooldown & honeypot', async () => {
  resetCooldownForTests()
  const calls = []
  const fakeSender = async (serviceId, templateId, params, options) => {
    calls.push({ serviceId, templateId, params, options })
    return { status: 200, text: 'OK' }
  }

  // Honeypot should silently succeed without invoking EmailJS
  const botRes = await sendContactEmail(
    { name: 'Bot', email: 'bot@spam.test', message: 'Spam message here.', website: 'http://spam.test' },
    { source: SOURCES.page, captchaToken: '', env: FULL_ENV, sender: fakeSender, now: 3_000_000 }
  )
  assert.equal(botRes.ok, true)
  assert.equal(calls.length, 0)

  // Contact Page form with its own token
  const pageRes = await sendContactEmail(
    { name: 'Alex', email: 'alex@example.com', subject: 'Project Inquiry', message: 'Interested in collaborating on a FinTech web app.' },
    { source: SOURCES.page, captchaToken: 'tok_form_page', env: FULL_ENV, sender: fakeSender, now: 3_000_000 }
  )
  assert.equal(pageRes.ok, true)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].params['g-recaptcha-response'], 'tok_form_page')
  assert.equal(calls[0].params.source, 'Contact Page')

  // Immediate duplicate within cooldown should be rate-limited
  const limitedRes = await sendContactEmail(
    { name: 'Alex', email: 'alex@example.com', message: 'Sending again too quickly.' },
    { source: SOURCES.popup, captchaToken: 'tok_form_popup', env: FULL_ENV, sender: fakeSender, now: 3_005_000 }
  )
  assert.equal(limitedRes.ok, false)
  assert.equal(limitedRes.error, 'limited')
  assert.equal(calls.length, 1)

  // After cooldown, Let's Connect popup succeeds with its independent token
  const popupRes = await sendContactEmail(
    { name: 'Alex', email: 'alex@example.com', message: 'Follow-up message from floating chat popup.' },
    { source: SOURCES.popup, captchaToken: 'tok_form_popup_2', env: FULL_ENV, sender: fakeSender, now: 3_035_000 }
  )
  assert.equal(popupRes.ok, true)
  assert.equal(calls.length, 2)
  assert.equal(calls[1].params['g-recaptcha-response'], 'tok_form_popup_2')
  assert.equal(calls[1].params.source, "Let's Connect")
})
test('rejects header-injection payloads, URI mail delimiters and non-string form values',()=>{
 const valid={name:'Test Person',email:'tester@example.com',subject:'Hello',message:'This is a legitimate message.'}
 for(const fields of [{name:'Test\r\nBcc: dummy@example.com'},{subject:'Hello\r\nBcc: dummy@example.com'},{email:'a?bcc=x@example.com'},{email:'a%0a@example.com'},{message:'NUL\0 inside message'},{name:{nested:'text'}}]){
  assert.equal(validateContactInput({...valid,...fields}).ok,false)
 }
 assert.equal(validateContactInput({...valid,email:'tester+tag@example.com',message:'Hello,\nsecond line.'}).ok,true)
})
test('concurrent contact requests across both entry points cannot both call the provider',async()=>{
 resetCooldownForTests()
 const input={name:'Test Person',email:'tester@example.com',message:'Controlled local test without mail.'}
 let release,calls=0
 const sender=()=>{calls++;return new Promise(resolve=>{release=()=>resolve({status:200})})}
 const first=sendContactEmail(input,{env:FULL_ENV,captchaToken:'local-test',sender,now:5_000_000,source:SOURCES.page})
 const second=await sendContactEmail(input,{env:FULL_ENV,captchaToken:'second-local-test',sender,now:5_000_001,source:SOURCES.popup})
 assert.equal(second.error,'limited')
 assert.equal(calls,1)
 release();assert.equal((await first).ok,true)
})
