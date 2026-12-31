import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { personalInfo } from '../src/data/portfolioData.js'
import { createContactHandler } from './contact.js'

const origin = 'http://localhost:5173'
const env = {
  CONTACT_ORIGINS: origin,
  CONTACT_FROM: 'sender@example.invalid',
  CONTACT_TO: personalInfo.email,
  RESEND_API_KEY: 'mock',
}
function setup(t, send, config = env) {
  const server = createServer(createContactHandler(config, send))
  server.listen(0, '127.0.0.1')
  t.after(() => server.close())
  return async (fields = {}, headers = {}) => {
    if (!server.listening) await new Promise((resolve) => server.once('listening', resolve))
    return fetch('http://127.0.0.1:' + server.address().port + '/api/contact', {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json', ...headers },
      body: JSON.stringify({
        name: 'Test',
        email: 'visitor@example.invalid',
        message: 'Local test only',
        requestId: randomUUID(),
        ...fields,
      }),
    })
  }
}
test('rejects disallowed origins, content types, traps, oversized bodies and header injection', async (t) => {
  const post = setup(t, () => {
    throw Error()
  })
  assert.equal((await post({}, { origin: 'https://example.invalid' })).status, 403)
  assert.equal((await post({}, { 'content-type': 'text/plain' })).status, 415)
  for (const fields of [
    { email: 'bad' },
    { website: 'spam' },
    { message: ' ' },
    { subject: 'Hi\r\nBcc: test@example.invalid' },
  ])
    assert.equal((await post(fields)).status, 400)
  assert.equal((await post({ message: 'x'.repeat(17000) })).status, 413)
  assert.equal((await post({}, { 'x-forwarded-for': '192.0.2.1' })).status, 429)
})
test('only accepts a provider receipt and pins recipient and subject', async (t) => {
  const sent = []
  const post = setup(t, async (_, options) => {
    sent.push(options)
    return Response.json(sent.length === 1 ? {} : { id: 'receipt' })
  })
  assert.equal((await post()).status, 502)
  const requestId = randomUUID()
  assert.deepEqual(
    await (await post({ to: 'other@example.invalid', requestId, subject: 'Custom' })).json(),
    { accepted: true }
  )
  const body = JSON.parse(sent[1].body)
  assert.deepEqual(body.to, [personalInfo.email])
  assert.equal(body.subject, 'Portfolio enquiry')
  assert.equal(body.reply_to, 'visitor@example.invalid')
  assert.equal(sent[1].headers['Idempotency-Key'], 'portfolio/' + requestId)
})
test('fails closed on recipient mismatch and on provider errors', async (t) => {
  const fail = () => {
    throw Error()
  }
  assert.equal((await setup(t, fail, { ...env, CONTACT_TO: 'other@example.invalid' })()).status, 503)
  assert.equal((await setup(t, fail)()).status, 502)
})
test('blocks concurrent repeated sends', async (t) => {
  let release, started
  const ready = new Promise((resolve) => {
    started = resolve
  })
  const post = setup(
    t,
    () =>
      new Promise((resolve) => {
        release = resolve
        started()
      })
  )
  const fields = { requestId: randomUUID() }
  const first = post(fields)
  await ready
  const second = await post(fields)
  release(Response.json({ id: 'ok' }))
  assert.equal(second.status, 409)
  assert.equal((await first).status, 200)
})
