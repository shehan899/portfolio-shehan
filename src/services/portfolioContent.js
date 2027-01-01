import {defaultContent,validateContent} from '../data/contentModel.js'
import {readPreviewEnvelope} from '../data/previewSession.js'
import builtSnapshot from 'virtual:portfolio-published-fallback'
export const config={
  url:(import.meta.env?.VITE_SUPABASE_URL||'').replace(/\/$/,''),
  key:import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY||''
}
export const configured=Boolean(/^https:\/\/[^/]+\.supabase\.co$/.test(config.url)&&config.key)
const cacheKey='orbital:last-published:v1'
export const previewKey='orbital:draft-preview:v1'
export function validSnapshot(value){
  const {data,errors}=validateContent(value,{stored:true})
  return errors.length?null:data
}
export function initialContent(){
  try{
    if(new URLSearchParams(location.search).get('adminPreview')==='1'){
      const envelope=readPreviewEnvelope(sessionStorage.getItem(previewKey))
      const data=envelope&&validSnapshot(envelope.data)
      if(data)return {data,preview:true,expiresAt:envelope.expiresAt}
      sessionStorage.removeItem(previewKey)
    }
    const saved=validSnapshot(JSON.parse(localStorage.getItem(cacheKey)||'null'))
    if(saved)return {data:saved,preview:false}
  }catch{/* storage unavailable, use local content */}
  return {data:validSnapshot(builtSnapshot)||defaultContent,preview:false}
}
export async function fetchPublished(signal){
  if(!configured)return null
  const result=await fetch(config.url+'/rest/v1/portfolio_content?slot=eq.published&select=content,revision',{headers:{apikey:config.key},signal})
  if(!result.ok)throw new Error('Published content unavailable')
  const rows=await result.json()
  const row=rows[0]
  return row?validSnapshot(row.content):null
}
export function cachePublished(data){
  try{localStorage.setItem(cacheKey,JSON.stringify(data))}catch{/* cache optional */}
}
