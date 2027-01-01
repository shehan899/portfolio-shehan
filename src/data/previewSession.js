export const PREVIEW_TTL_MS=30*60*1000
export function createPreviewEnvelope(data,now=Date.now()){
  return {version:2,expiresAt:now+PREVIEW_TTL_MS,data}
}
export function readPreviewEnvelope(raw,now=Date.now()){
  try{
    const envelope=JSON.parse(raw||'null')
    if(!envelope||envelope.version!==2||!Number.isFinite(envelope.expiresAt)||envelope.expiresAt<=now||envelope.expiresAt>now+PREVIEW_TTL_MS)return null
    if(!envelope.data||typeof envelope.data!=='object'||Array.isArray(envelope.data))return null
    return {data:envelope.data,expiresAt:envelope.expiresAt}
  }catch{return null}
}
