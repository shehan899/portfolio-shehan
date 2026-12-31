# Contact delivery

Both forms POST JSON to /api/contact. The Vite dev and preview servers mount the Node handler locally. No delivery service is enabled by default.

1. Copy .env.example to .env.local and keep it private.
2. Confirm ownership of the address displayed in Contact. Set CONTACT_TO to that exact address. The handler checks it against personalInfo.email. This check cannot prove mailbox ownership.
3. Set CONTACT_FROM to a bare sender address on a [verified Resend domain](https://resend.com/docs/dashboard/domains/introduction). Set RESEND_API_KEY to a sending-only key for that domain. Keep secrets out of VITE_ variables and public files.
4. Keep the appropriate local origins in CONTACT_ORIGINS. Restart npm run dev and open http://localhost:5173/. Only send an actual test with owner authorization. Check provider events and the receiving inbox independently. A message ID indicates acceptance for processing.
5. Run node --test server/contact.test.js for local checks using a fake provider. No messages leave the machine during those tests.

## Separate API

Static GitHub Pages cannot execute the server. For a later authorized rollout, run node --env-file=.env.local server/start.js with Node 22 or newer on a private server. It binds to 127.0.0.1 on PORT (default 8787). Use an HTTPS gateway forwarding /api/contact with the Origin header intact. Set CONTACT_ORIGINS to comma-separated exact browser origins including scheme and any port, without paths or trailing slashes. For a separate host, set the public VITE_CONTACT_ENDPOINT to the full HTTPS API URL before building the frontend. Allow OPTIONS and POST. Keep request bodies out of logs.

The handler limits JSON bodies to 16 KiB and accepts five attempts per socket IP per ten minutes per process. Behind a proxy all requests can share that quota. Configure trusted client IP handling and shared rate limiting at the edge before public use, and adjust the process limit for the topology. Origins and the hidden spam field alone cannot prevent automated requests. No database is used. Resend processes the sender details and message, and accepted mail can be retained in the owner's mailbox. Retries with unchanged fields in the same form reuse the provider idempotency key.

