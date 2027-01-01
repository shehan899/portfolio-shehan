import {defaultContent,validateContent} from '../src/data/contentModel.js'
const DOMAIN='https://shehankavinda.com/'
const MODULE='virtual:portfolio-published-fallback'
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function portfolioSnapshotPlugin({build,url='',key=''}){
 let promise
 async function snapshot(){
  if(!build||!/^https:\/\/[^/]+\.supabase\.co$/.test(url)||!key)return defaultContent
  if(!promise)promise=(async()=>{
    try{
      const response=await fetch(url+'/rest/v1/portfolio_content?slot=eq.published&select=content',{headers:{apikey:key},signal:AbortSignal.timeout(5000)})
      if(!response.ok)throw Error('unavailable')
      const [row]=(await response.json())
      if(!row)return defaultContent
      const {data,errors}=validateContent(row.content,{stored:true})
      if(errors.length)throw Error('invalid snapshot')
      return data
    }catch{console.warn('Portfolio published snapshot unavailable; using bundled fallback. Verify live content after deployment.');return defaultContent}
  })()
  return promise
 }
 function setMeta(html,name,value,attr='name'){
  const re=new RegExp('<meta '+attr+'="'+name.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')+'" content="[^"]*"\\s*/>','i')
  return html.replace(re,()=>'<meta '+attr+'="'+name+'" content="'+escapeHtml(value)+'" />')
 }
 return {
  name:'portfolio-public-snapshot',
  resolveId(id){if(id===MODULE)return '\0'+MODULE},
  async load(id){if(id==='\0'+MODULE)return 'export default '+JSON.stringify(await snapshot())},
  async transformIndexHtml(html,ctx){
    if(ctx.filename?.replace(/\\/g,'/') .match(/\/(?:admin|seasons)\/index\.html$/)){
      if(!build)return html
      // Static GitHub Pages supports a meta CSP; frame-ancestors must be a real HTTP header.
      const endpoint=/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)?' '+url:''
      const policy=["default-src 'self'","script-src 'self'","style-src 'self' 'unsafe-inline'","img-src 'self' https: data: blob:","font-src 'self' data:","connect-src 'self'"+endpoint,"object-src 'none'","base-uri 'self'","form-action 'self'","frame-src 'none'"].join('; ')
      return html.replace('<head>','<head>\n  <meta http-equiv="Content-Security-Policy" content="'+policy+'" />\n  <meta name="referrer" content="no-referrer" />')
    }
    const data=await snapshot(), seo=data.seo, info=data.personalInfo
    const quick=ctx.filename?.replace(/\\/g,'/').endsWith('/quick/index.html')
    if(quick){
      let out=html.replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+escapeHtml(info.brandName+' | Quick Portfolio')+'</title>')
      out=setMeta(out,'description', seo.description)
      out=setMeta(out,'og:title',info.brandName+' | Quick Portfolio','property')
      out=setMeta(out,'og:description',seo.description,'property')
      return setMeta(out,'og:image',new URL(seo.image||'orbit/social-preview.jpg',DOMAIN).href,'property')
    }
    const img=new URL(seo.image||'orbit/social-preview.jpg',DOMAIN).href
    let out=html.replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+escapeHtml(seo.title)+'</title>')
    for(const [name,value] of [['title',seo.title],['description',seo.description],['twitter:title',seo.title],['twitter:description',seo.description],['twitter:image',img],['twitter:image:alt',info.brandName+' portfolio']])out=setMeta(out,name,value)
    for(const [name,value] of [['og:title',seo.title],['og:description',seo.description],['og:image',img],['og:image:alt',info.brandName+' portfolio'],['profile:first_name',info.brandName.split(' ')[0]],['profile:last_name',info.brandName.split(' ').slice(1).join(' ')]])out=setMeta(out,name,value,'property')
    const person={'@type':'Person','@id':DOMAIN+'#shehan-kavinda',name:info.brandName,url:DOMAIN,jobTitle:info.role,description:data.aboutData.bio,sameAs:[info.socialLinks.linkedin,info.socialLinks.github,...info.socialLinks.customFields.map(f=>f.value)].filter(v=>typeof v==='string'&&v.startsWith('https://'))}
    if(info.currentEmployment.company)person.worksFor={'@type':'Organization',name:info.currentEmployment.company}
    const schema={'@context':'https://schema.org','@graph':[person,{'@type':'WebSite','@id':DOMAIN+'#website',url:DOMAIN,name:info.brandName+' Portfolio',author:{'@id':person['@id']}},{'@type':'ProfilePage','@id':DOMAIN+'#profilepage',url:DOMAIN,name:seo.title,mainEntity:{'@id':person['@id']},isPartOf:{'@id':DOMAIN+'#website'}}]}
    out=out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,()=>'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>')
    out=out.replace(/<noscript>[\s\S]*?<\/noscript>/,()=>'<noscript><h1>'+escapeHtml(info.brandName)+' — '+escapeHtml(info.role)+'</h1><p>'+escapeHtml(data.aboutData.bio)+'</p><p>Enable JavaScript to explore the interactive portfolio.</p></noscript>')
    return out
  }
 }
}
