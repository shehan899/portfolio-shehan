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

// Thought clouds sit above the pet and never intercept controls. Reposition to
// another safe pet slot if there is insufficient headroom at its current edge.
export function thoughtPlacement({view,size,insets={},header=68,blocked=[],textRects=[]},current){
 const width=Math.min(view.w-24,view.w<700?176:196),height=view.w<700?99:108
 if(width<140)return null
 const left=view.x+Math.max(10,insets.left||0),right=view.x+view.w-Math.max(10,insets.right||0)
 const ceiling=view.y+Math.max(header+5,insets.top||0)
 const candidates=[current,...petSlots(view,size,insets,header).filter(s=>s.id!==current.id)].filter(Boolean)
 const valid=[]
 for(const slot of candidates){
  if(blocked.some(b=>overlap(slot,b)>0))continue
  const x=clamp(slot.x+slot.w/2-width/2,left,right-width),y=slot.y-height-14
  const box={x,y,w:width,h:height}
  if(y<ceiling||blocked.some(b=>overlap(box,b)>0))continue
  const score=textRects.reduce((n,b)=>n+overlap(box,b),0)/(width*height)
  valid.push({slot,x:x-slot.x,y:y-slot.y,width,height,tail:clamp(slot.x+slot.w/2-x,22,width-22),score})
 }
 valid.sort((a,b)=>a.score-b.score)
 // Stay where the person touched if reasonable; otherwise use clean space.
 const same=valid.find(v=>v.slot.id===current.id)
 return same&&same.score<=.25?same:valid[0]||null
}
