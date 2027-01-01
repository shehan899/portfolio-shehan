// A restrained seasonal accent: at most two independent lanterns, anchored
// near the navigation Contact action; never fill the whole screen.
const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y))
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
export function planLanterns({width,height,scale=1,compact=false,preview=false,top=0,anchorX=width*.88,blocked=[]}){
 if(width<100||height-top<75)return []
 const margin=compact?6:12
 const desired=(preview?Math.min(width*.13,height*.29,70):compact?Math.min(54,Math.max(38,width*.12)):Math.min(84,Math.max(58,width*.05)))*scale
 const placed=[]
 for(let index=0;index<2;index++){
  let best=null
  for(const factor of [1,.88,.75,.62]){
   const size=clamp(desired*factor*(index===0?1:.91),24,Math.min(width*.22,(height-top-margin*2)/2.62))
   const w=size,h=size*2.62
   if(w>width-margin*2||h>height-top-margin*2)continue
   const preferredX=anchorX+(index===0?0:-desired*1.27)-w/2
   const preferredY=top+margin+(index===0?0:14)
   for(const offset of [0,-.55,.55,-1.1,1.1,-2.2,2.2,-3.3])for(const dy of [0,14,36,64,96,142,210]){
    const x=clamp(preferredX+offset*size,margin,width-w-margin),y=clamp(preferredY+dy,top+margin,height-h-margin)
    const rect={x,y,width:w,height:h,size}
    const area=w*h
    const collision=blocked.reduce((sum,b)=>sum+overlap(rect,b),0)/area
    // Include an extra few pixels for wind sway between the two lanterns.
    if(placed.some(b=>overlap({...rect,x:rect.x-5,width:rect.width+10},b)>0))continue
    const score=collision*300+(1-factor)*8+Math.abs(x-preferredX)/desired+Math.abs(y-preferredY)/desired*1.5
    if(!best||score<best.score)best={...rect,score,collision}
   }
  }
  // On a crowded viewport leave a lantern out instead of compromising content.
  if(!best||best.collision>.03)break
  const {score:_score,collision:_collision,...rect}=best
  placed.push({...rect,opacity:.87})
 }
 return placed
}
