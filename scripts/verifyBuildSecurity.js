import {readFileSync,readdirSync,existsSync,statSync} from 'node:fs'
import {join} from 'node:path'
import {inlineScriptHashes} from './securityPolicy.js'
const checks=[
 ['Supabase secret key',/\bsb_secret_[A-Za-z0-9_-]{12,}/g],
 ['GitHub credential',/\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/g],
 ['private key',/-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/g],
 ['Resend key',/\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/g]
]
export function secretKinds(text){
 const found=checks.filter(([,regex])=>{regex.lastIndex=0;return regex.test(text)}).map(([label])=>label)
 for(const m of text.matchAll(/\beyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g)){
  try{const claims=JSON.parse(Buffer.from(m[0].split('.')[1],'base64url').toString());if(claims.role==='service_role')found.push('Supabase service role JWT')}catch{/* malformed token */}
 }
 return [...new Set(found)]
}
function walk(root){
 return readdirSync(root,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(join(root,entry.name)):[join(root,entry.name)])
}
export function verifyDist(root){
 const errors=[]
 for(const page of ['index.html','quick/index.html','admin/index.html','seasons/index.html']){
  const path=join(root,page)
  if(!existsSync(path)){errors.push(page+': missing');continue}
  const html=readFileSync(path,'utf8'),csp=html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1]
  if(!csp||!csp.includes("object-src 'none'")||!csp.includes("base-uri 'none'")||!csp.includes("script-src 'self'"))errors.push(page+': CSP missing required directives')
  else{
   const script=csp.split('; ').find(s=>s.startsWith('script-src '))
   if(script.includes("'unsafe-inline'")||script.includes("'unsafe-eval'"))errors.push(page+': unsafe script policy')
   if(inlineScriptHashes(html).some(hash=>!script.includes(hash)))errors.push(page+': inline script hash mismatch')
  }
 }
 for(const p of walk(root)){
  const name=p.split('/').at(-1)
  if(/^\.env(?:\.|$)/i.test(name)||/\.(pem|key|p12|pfx)$/i.test(name)||name.endsWith('.map')){errors.push(p+': forbidden published artifact');continue}
  if(/\.(html|js|mjs|css|json|txt|xml|svg|webmanifest|sql)$/i.test(p)&&statSync(p).size<20*1024*1024)
   for(const kind of secretKinds(readFileSync(p,'utf8')))errors.push(p+': possible '+kind)
 }
 return errors
}
if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
 const errors=verifyDist(process.argv[2]||'dist')
 if(errors.length){console.error(errors.join('\n'));process.exitCode=1}else console.log('Production artifacts passed CSP and secret checks.')
}
