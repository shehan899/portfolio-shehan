// Place hanging pairs in clear areas rather than covering text and controls.
// Deterministic, bounded candidate search: no random jumping during scroll.
const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y))
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
export function planLanternPairs({width,height,count,scale=1,compact=false,preview=false,top=0,blocked=[]}){
 if(width<100||height<110)return []
 const margin=compact?6:12,limit=Math.max(0,Math.min(count,compact?2:4))
 const desired=Math.min(preview?Math.min(width*.14,height*.30,72):compact?Math.min(width*.17,76):Math.min(width*.082,110),height*.30)*scale
 const placed=[]
 const xs=[0,.18,.38,.62,.82,1],ys=preview?[0,.45,1]:[0,.18,.37,.58,.8,1]
 for(let index=0;index<limit;index++){
  let best=null
  for(const factor of [1,.88,.75,.65]){
   const size=clamp(desired*factor,25,Math.min(width*.24,(height-top-margin*2)/2.8))
   const w=size*1.86+8,h=size*2.63+16
   if(w>width-margin*2||h>height-top-margin*2)continue
   for(const px of xs)for(const py of ys){
    const x=margin+px*(width-w-margin*2),y=top+margin+py*(height-top-h-margin*2)
    const rect={x,y,width:w,height:h,size}
    const area=w*h
    const collision=blocked.reduce((sum,b)=>sum+overlap(rect,b),0)/area
    const pairCollision=placed.reduce((sum,b)=>sum+overlap(rect,b),0)/area
    if(pairCollision>.012)continue
    const distance=placed.length?Math.min(...placed.map(b=>Math.hypot((x+w/2-b.x-b.width/2)/width,(y+h/2-b.y-b.height/2)/height))):0
    // Slightly prefer opposite sides and different heights without sacrificing readability.
    const affinity=index===0?Math.abs(px-.9)+Math.abs(py-.03):index===1?Math.abs(px-.06)+Math.abs(py-.78):Math.abs(px-.45)+Math.abs(py-.36)
    const score=collision*150+(1-factor)*5+affinity*.8-distance*2
    if(!best||score<best.score)best={...rect,score,collision}
   }
  }
  if(!best||(placed.length&&best.collision>.10))break
  const {score:_score,collision,...rect}=best
  placed.push({...rect,opacity:collision>.10?.50:collision>.035?.73:.94})
 }
 return placed
}
