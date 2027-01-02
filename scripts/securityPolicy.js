import {createHash} from 'node:crypto'
const GOOGLE_SCRIPT='https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/'
const GOOGLE_FRAME='https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/'
const GOOGLE_CONNECT='https://www.google.com/recaptcha/'
const supabaseOrigin=url=>/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)?' '+url:''
export function inlineScriptHashes(html){
 return Array.from(html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)).filter(m=>!/(?:^|\s)src\s*=/i.test(m[1])&&m[2].trim()).map(m=>"'sha256-"+createHash('sha256').update(m[2]).digest('base64')+"'")
}
export function securityPolicy(html,{url='',owner=false,contact=false}={}){
 const endpoint=supabaseOrigin(url)
 const script=["'self'",...inlineScriptHashes(html)]
 if(contact)script.push(GOOGLE_SCRIPT)
 const policy=[
  "default-src 'self'",
  'script-src '+script.join(' '),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https: data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'"+endpoint+(contact?' https://api.emailjs.com '+GOOGLE_CONNECT:''),
  "media-src 'self' blob:"+endpoint,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-src "+(contact?GOOGLE_FRAME:"'none'"),
  "worker-src "+(owner?"'none'":"'self' blob:"),
  "manifest-src 'self'"
 ]
 return policy.join('; ')
}
export function injectSecurityMeta(html,opts){
 const csp=securityPolicy(html,opts)
 return html.replace(/<head>/i,'<head>\n  <meta http-equiv="Content-Security-Policy" content="'+csp+'" />\n  <meta name="referrer" content="no-referrer" />')
}
