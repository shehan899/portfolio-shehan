import test from 'node:test'
import assert from 'node:assert/strict'
import {securityPolicy,injectSecurityMeta,inlineScriptHashes} from '../../scripts/securityPolicy.js'
import {secretKinds} from '../../scripts/verifyBuildSecurity.js'
test('public CSP authorizes only existing scripts, exact HTTPS backend and reCAPTCHA/EmailJS',()=>{
 const html='<head><script>let a=1</script></head>',csp=securityPolicy(html,{url:'https://abc.supabase.co',contact:true})
 assert.ok(csp.includes(inlineScriptHashes(html)[0]))
 assert.ok(csp.includes("connect-src 'self' https://abc.supabase.co https://api.emailjs.com"))
 assert.ok(csp.includes("object-src 'none'"));assert.ok(csp.includes("base-uri 'none'"))
 assert.ok(!csp.split('; ').find(x=>x.startsWith('script-src')).includes('unsafe-inline'))
 assert.ok(injectSecurityMeta(html,{contact:true}).indexOf('Content-Security-Policy')<html.indexOf('<script>')+60)
})
test('owner panel denies third party scripts and frames, supports ORBI audio from exact Supabase origin',()=>{
 const csp=securityPolicy('<head></head>',{url:'https://abc.supabase.co',owner:true})
 assert.ok(csp.includes("script-src 'self';"));assert.ok(csp.includes("frame-src 'none'"))
 assert.ok(csp.includes("media-src 'self' blob: https://abc.supabase.co"))
 assert.ok(!csp.includes('emailjs.com'));assert.ok(!securityPolicy('',{url:'https://evil.example'}).includes('evil.example'))
})
test('artifact scanner rejects secret credentials without flagging public key',()=>{
 assert.deepEqual(secretKinds('sb_publishable_example'),[])
 assert.ok(secretKinds('sb_'+'secret_'+'a'.repeat(24)).includes('Supabase secret key'))
 const token=Buffer.from(JSON.stringify({alg:'HS256'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({role:'service_role'})).toString('base64url')+'.abc123'
 assert.ok(secretKinds(token).includes('Supabase service role JWT'))
})
