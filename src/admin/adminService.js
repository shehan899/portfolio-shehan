import {createClient} from '@supabase/supabase-js'
import {config,configured} from '../services/portfolioContent.js'
import {defaultContent,validateContent} from '../data/contentModel.js'

export const supabase=configured?createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false}}):null
const BUCKET='portfolio-media'
function check(result){if(result.error)throw result.error;return result.data}
export async function login(email,password){
  const {user}=check(await supabase.auth.signInWithPassword({email,password}))
  try{
    if(!check(await supabase.rpc('is_portfolio_admin')))throw new Error('Not an administrator')
    return user
  }catch(error){await supabase.auth.signOut();throw error}
}
export async function loadAdmin(){
  const rows=check(await supabase.from('portfolio_content').select('slot,content,revision,updated_at'))
  const draft=rows.find(x=>x.slot==='draft')
  const published=rows.find(x=>x.slot==='published')
  const snapshot=draft?.content||published?.content||defaultContent
  const {data,errors}=validateContent(snapshot,{stored:true})
  if(errors.length)throw new Error('Invalid saved content. Restore a valid backup before editing.')
  const history=check(await supabase.from('portfolio_history').select('revision,published_at').order('revision',{ascending:false}).limit(30))
  return {data,revision:draft?.revision||0,publishedRevision:published?.revision||0,history}
}
export async function loadRevision(revision){
  const row=check(await supabase.from('portfolio_history').select('content').eq('revision',revision).single())
  const {data,errors}=validateContent(row.content,{stored:true})
  if(errors.length)throw new Error('Backup has an incompatible format')
  return data
}
export async function saveDraft(content,revision){
  const {data,errors}=validateContent(content)
  if(errors.length)throw new Error(errors[0])
  return check(await supabase.rpc('save_portfolio_draft',{p_content:data,p_expected:revision}))
}
export async function publishDraft(revision){
  return check(await supabase.rpc('publish_portfolio_draft',{p_expected:revision}))
}
const mimeExt={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'}
export async function uploadMedia(file,accept){
  if(!file||!mimeExt[file.type]||!accept.split(',').includes(file.type))throw new Error('Choose a supported image/PDF')
  if(file.size>10*1024*1024)throw new Error('File exceeds 10 MB')
  const name='uploads/'+crypto.randomUUID()+'.'+mimeExt[file.type]
  check(await supabase.storage.from(BUCKET).upload(name,file,{contentType:file.type,upsert:false,cacheControl:'3600'}))
  return supabase.storage.from(BUCKET).getPublicUrl(name).data.publicUrl
}
export async function mediaLibrary(){
  const rows=check(await supabase.storage.from(BUCKET).list('uploads',{limit:100,sortBy:{column:'created_at',order:'desc'}}))
  return rows.filter(r=>r.name&&!r.name.startsWith('.')&&r.metadata).map(r=>({name:r.name,url:supabase.storage.from(BUCKET).getPublicUrl('uploads/'+r.name).data.publicUrl,size:r.metadata?.size,type:r.metadata?.mimetype}))
}
