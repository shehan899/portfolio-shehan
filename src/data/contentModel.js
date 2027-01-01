import {normalizeSeasons} from './seasonalModel.js'
import * as baseline from './portfolioData.js'
import {isSafeEmail,hasUnsafeHeaderChars} from './securityValidation.js'

const field = (type='text', label='', extra={}) => ({type,label,...extra})
const str = (label, extra) => field('text',label,extra)
const long = (label) => field('textarea',label)
const link = (label) => field('link',label)
const photo = (label) => field('media',label,{accept:'image/jpeg,image/png,image/webp'})
const file = (label) => field('media',label,{accept:'application/pdf'})
const number = (label) => field('number',label)
const bool = (label) => field('boolean',label)
const object = (fields,label='') => ({type:'object',label,fields})
const list = (item,label='',max=100) => ({type:'list',label,item,max})
const textList = label => list(str('Item'),label)
const custom = (label='Additional details',linksOnly=false) => field('custom',label,{linksOnly,max:20})
const extensible = (fields,label='') => object({...fields,customFields:custom()},label)
const job = extensible({role:str('Job title'),company:str('Company'),type:str('Employment type'),status:str('Status badge'),current:bool('Current position'),industry:str('Industry'),period:str('Dates'),location:str('Location'),description:long('Description'),achievements:textList('Achievements'),skillsUsed:textList('Skills used')})
const project = extensible({id:str('Project ID',{readOnly:true}),title:str('Project title'),subtitle:str('Subtitle'),category:str('Category'),featured:bool('Featured'),description:long('Summary'),metrics:long('Outcome / impact'),tags:textList('Tags'),problem:long('Problem'),solution:long('Solution'),features:textList('Features'),liveUrl:link('Live demo URL'),figmaUrl:link('Figma URL'),githubUrl:link('GitHub URL'),image:photo('Cover photo'),gallery:list(photo('Screenshot'),'More screenshots',20)})
const cert = extensible({title:str('Course / certificate'),issuer:str('Issuer'),year:str('Date / year'),badge:str('Status'),image:photo('Certificate image'),credentialUrl:link('Credential URL')})

export const contentSchema = object({
  personalInfo:extensible({
    name:str('Full name'),shortName:str('Short name'),brandName:str('Navbar brand'),role:str('Primary role'),profileImage:photo('Profile photo'),cvUrl:file('Optional CV PDF'),profileImageAlt:str('Profile photo alternative text'),secondaryRole:str('Secondary role'),tagline:str('Tagline'),subTagline:long('Detailed introduction'),
    heroSummary:long('Hero paragraph'),footerSummary:long('Footer description'),
    currentEmployment:extensible({company:str('Company'),position:str('Position'),type:str('Type'),status:str('Status'),industry:str('Industry'),description:long('Description')},'Current employment'),
    location:str('Location'),email:str('Public contact email'),
    phone:field('tel','Phone number (include country code, leave blank to hide)',{missingValue:baseline.personalInfo.phone}),
    whatsapp:field('tel','WhatsApp number (include country code, leave blank to hide)',{missingValue:'+94785615213'}),
    availability:str('Availability'),coreProjects:str('Project count'),academicTasks:str('Academic task count'),startYear:str('Start year'),
    socialLinks:object({linkedin:link('LinkedIn'),github:link('GitHub'),customFields:custom('Additional social links',true)},'Social links')
  },'Profile & contact'),
  aboutData:extensible({title:str('Heading'),bio:long('Biography'),bioSecondary:long('Additional biography'),focusAreas:textList('Focus areas'),pillars:list(extensible({title:str('Title'),description:long('Description')}),'Focus cards'),gallery:list(photo('Photo'),'Additional photos',30)},'About & photos'),
  skillsData:extensible({designTools:list(extensible({name:str('Skill'),level:number('Proficiency (0–100)'),category:str('Category')}),'Design & multimedia',100),frontendSkills:textList('Frontend & web'),backendSkills:textList('Backend & databases'),uxSkills:list(extensible({title:str('Skill'),desc:long('Description')}),'UX & methods'),softSkills:textList('Soft skills')},'Skills'),
  experienceData:list(job,'Experience'),
  projectsData:list(project,'Projects'),
  educationAndCertifications:extensible({education:list(extensible({degree:str('Qualification'),institution:str('Institution'),period:str('Dates'),details:long('Details')}),'Education'),certifications:list(cert,'Courses & certifications'),achievements:list(extensible({title:str('Title'),organization:str('Organization'),description:long('Description'),image:photo('Evidence photo'),credentialUrl:link('Evidence URL')}),'Achievements'),stats:list(object({value:str('Value'),label:str('Label'),suffix:str('Suffix')}),'Stats',12)},'Education & achievements'),
  seasonalSettings:field('seasons','Seasonal schedules'),
  seo:object({title:str('Search title'),description:long('Search description'),image:photo('Social link preview image')},'SEO')
})

export function defaultValue(def) {
  if (def.type==='object') return Object.fromEntries(Object.entries(def.fields).map(([k,v])=>[k,defaultValue(v)]))
  if (def.type==='list'||def.type==='custom'||def.type==='seasons') return []
  if (def.type==='number') return 0
  if (def.type==='boolean') return false
  return ''
}
const previews={'agripulse-app':'./orbit/agripulse-1100.webp','uniflow-system':'./uniflow.jpeg'}
const rawDefault={
  ...baseline,
  personalInfo:{...baseline.personalInfo,heroSummary:'BICT undergraduate at the University of Colombo. I blend design and development to build intuitive, scalable applications.',footerSummary:'Crafting intuitive digital experiences, multimedia assets, and clean code as a BICT undergraduate at the University of Colombo.',brandName:'Shehan Kavinda',profileImage:'./orbit/shehan.webp',profileImageAlt:'Shehan Kavinda wearing a navy suit and glasses',cvUrl:''},
  aboutData:{...baseline.aboutData,gallery:[]},
  projectsData:baseline.projectsData.map(p=>({...p,image:previews[p.id]||'',gallery:[]})),
  seo:{title:'Shehan Kavinda | UI/UX Designer & Software Engineer Intern | Official Portfolio',description:'Official portfolio of Shehan Kavinda — Software Engineer Intern at Gargantua Software Solutions (FinTech), UI/UX Designer, and BICT undergraduate at the Faculty of Technology, University of Colombo, Sri Lanka.',image:'https://shehankavinda.com/orbit/social-preview.jpg'}
}
export function safeLink(value,media=false){
  if(typeof value!=='string'||hasUnsafeHeaderChars(value)||value.includes('\\')||value.trim()!==value)return false
  if(value==='')return true
  if(!media&&value==='#')return true
  if(media&&/^\.\/[a-zA-Z0-9_./% -]+(?:\?v=[a-zA-Z0-9-]+)?$/.test(value)){
    // Reject raw and encoded traversal, separators and nested percent-encoding.
    if(value.includes('..')||/%(?:2e|2f|5c|25|0[0-9a-f]|1[0-9a-f]|7f)/i.test(value))return false
    try{
      const path=decodeURIComponent(value.split('?')[0])
      return !path.includes('..')&&!path.includes('\\')&&!hasUnsafeHeaderChars(path)
    }catch{return false}
  }
  if(!/^https:\/\//i.test(value))return false
  try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}
}
// Accept international notation or the digits used by wa.me. Never infer a local country code.
export function internationalNumber(value){
  if(typeof value!=='string')return null
  const input=value.trim()
  if(!input)return ''
  const body=input.replace(/^(\+|00)/,'').trim()
  if(!/^(?:\d|\(\d+\))(?:[ .-]?(?:\d|\(\d+\)))*$/.test(body))return null
  const digits=body.replace(/[ .()-]/g,'')
  return /^[1-9][0-9]{6,14}$/.test(digits) ? '+'+digits : null
}
function normalize(def,value,path,strict,errors){
  // Older snapshots omit this field. An explicitly saved empty string must stay empty.
  if(value===undefined && def.missingValue!==undefined)return def.missingValue
  if(def.type==='seasons'){const result=normalizeSeasons(value);errors.push(...result.errors);return result.data}
  if(value===undefined && (!strict||def.type==='custom')) return defaultValue(def)
  if(def.type==='custom'){
    if(!Array.isArray(value)||value.length>def.max){errors.push(path+' must have at most '+def.max+' custom fields');return []}
    const labels=new Set()
    return value.map((entry,i)=>{
      const where=path+'['+i+']'
      const label=typeof entry?.label==='string'?entry.label.trim():''
      const value=typeof entry?.value==='string'?entry.value.trim():''
      const type=entry?.type
      const key=label.normalize('NFKC').toLowerCase()
      if(!label||label.length>80||hasUnsafeHeaderChars(label)||labels.has(key))errors.push(where+': enter a unique field name (1–80 characters)')
      labels.add(key)
      if(type!=='link'&&(type!=='text'||def.linksOnly))errors.push(where+': choose a supported field type')
      if(!value||value.length>2000)errors.push(where+': enter a value (1–2,000 characters)')
      if(type==='link'&&(!value||value==='#'||!safeLink(value)))errors.push(where+': enter a safe HTTPS URL')
      return {label,type:type==='link'?'link':'text',value}
    })
  }
  if(def.type==='object'){
    if(!value || typeof value!=='object' || Array.isArray(value)){errors.push(path+' must be an object');return defaultValue(def)}
    return Object.fromEntries(Object.entries(def.fields).map(([k,v])=>[k,normalize(v,value[k],path+'.'+k,strict,errors)]))
  }
  if(def.type==='list'){
    if(!Array.isArray(value)||value.length>def.max){errors.push(path+' must be a list with at most '+def.max+' items');return []}
    return value.map((v,i)=>normalize(def.item,v,path+'['+i+']',strict,errors))
  }
  if(def.type==='number'){
    if(!Number.isFinite(value)||value<0||value>100){errors.push(path+' must be 0–100');return 0}return value
  }
  if(def.type==='boolean'){
    if(typeof value!=='boolean'){errors.push(path+' must be true or false');return false}return value
  }
  if(typeof value!=='string'||value.length>8000){errors.push(path+' must be text under 8,000 characters');return ''}
  if((def.type==='link'||def.type==='media')&&!safeLink(value,def.type==='media')){errors.push(path+' must be a safe HTTPS link');return ''}
  return value
}
export const defaultContent=normalize(contentSchema,rawDefault,'portfolio',false,[])
export function validateContent(input,{stored=false}={}){
  const errors=[]
  const data=normalize(contentSchema,input,'portfolio',true,errors)
  // Retain legacy free-form values for editing. New drafts and previews require valid destinations.
  if(!stored){
    for(const key of ['phone','whatsapp']){
      const number=internationalNumber(data.personalInfo[key])
      const label=key==='phone'?'phone':'WhatsApp'
      if(number===null)errors.push('Enter a '+label+' number with country code and 7–15 digits, or leave it blank.')
      else data.personalInfo[key]=number
    }
  }
  for(const [key,value] of Object.entries({name:data.personalInfo.name,brandName:data.personalInfo.brandName,email:data.personalInfo.email,role:data.personalInfo.role,title:data.seo.title,description:data.seo.description})){
    if(!value.trim())errors.push(key+' cannot be empty')
  }
  if(!isSafeEmail(data.personalInfo.email)) errors.push('A valid public email is required')
  const ids=new Set()
  for(const p of data.projectsData){
    if(!p.id||ids.has(p.id)) errors.push('Each project needs a unique ID')
    ids.add(p.id)
    if(!p.title.trim()||!p.category.trim()) errors.push('Project title and category are required')
  }
  if(new TextEncoder().encode(JSON.stringify(data)).length>200000)errors.push('Content limit exceeded')
  return {data,errors}
}
