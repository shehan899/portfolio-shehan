// Select visible, non-overlapping edge positions for a tiny decorative pet.
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
export function overlap(a,b){
  return Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))
}
export function petSlots(view,size,insets={},header=68){
  const margin=10, x0=view.x||0, y0=view.y||0
  const left=x0+Math.max(margin,insets.left||0)
  const right=x0+view.w-size.w-Math.max(margin,insets.right||0)
  const top=y0+Math.max(header+12,(insets.top||0)+12)
  const bottom=y0+view.h-size.h-Math.max(margin,insets.bottom||0)
  if(right<left||bottom<top)return []
  return [0,.52,1,.24,.76].flatMap((fraction,i)=>{
    const y=clamp(top+(bottom-top)*fraction,top,bottom)
    return [{id:'left-'+i,x:left,y,w:size.w,h:size.h},{id:'right-'+i,x:right,y,w:size.w,h:size.h}]
  })
}
export function choosePetSlot(slots,blocked,textRects,previousId=null){
  const scored=slots.filter(slot=>!blocked.some(rect=>overlap(slot,rect)>0)).map(slot=>{
    const area=slot.w*slot.h
    const score=Math.min(1,textRects.reduce((sum,rect)=>sum+overlap(slot,rect),0)/area)
    return {...slot,score}
  }).filter(slot=>slot.score<=.62)
  if(!scored.length)return null
  const low=Math.min(...scored.map(slot=>slot.score))
  // Prefer a nearly unobstructed new spot, then rotate instead of always staying put.
  const preferred=scored.filter(slot=>slot.score<=low+.20)
  const pool=preferred.filter(slot=>slot.id!==previousId)
  if(!pool.length&&previousId){
    const other=scored.filter(slot=>slot.id!==previousId)
    if(other.length)return other.sort((a,b)=>a.score-b.score)[0]
  }
  if(!pool.length)return preferred[0]
  const oldIndex=slots.findIndex(slot=>slot.id===previousId)
  return pool.sort((a,b)=>((slots.findIndex(s=>s.id===a.id)-oldIndex+slots.length)%slots.length)-((slots.findIndex(s=>s.id===b.id)-oldIndex+slots.length)%slots.length))[0]
}
