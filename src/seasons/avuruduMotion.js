// The April sunrise follows the site's existing projected Earth limb rather than
// painting a sun in front of the planet. All dimensions are CSS pixels.
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const ease=x=>{const t=clamp(x,0,1);return t*t*(3-2*t)}
export function horizonAt(x,width,anchorWidth,anchorTop){
 const size=Math.max(width+16,anchorWidth)
 const u=(x-(width-size)/2)/size
 const curve=1.82-Math.sqrt(Math.max(0,1.82**2-(u-.56)**2))
 return anchorTop+.0525*anchorWidth+curve*size
}
export function dawnState(seconds,speed=1){
 // Rise from beneath the horizon. Hold briefly, then ease out before the next dawn.
 const t=(seconds/speed)%44
 return {rise:ease(t/9),alpha:ease(t/2)*(1-ease((t-33)/9))}
}
export const PERCH={x:.763,y:.602}
export function perchedKohaState(t,speed=1){
 const seconds=t/speed,phase=seconds%12
 const glance=Math.exp(-Math.pow((phase-3.3)/.52,2))-.64*Math.exp(-Math.pow((phase-8.5)/.64,2))
 const blink=Math.max(Math.exp(-Math.pow((phase-2.3)/.075,2)),Math.exp(-Math.pow((phase-7.2)/.075,2)))
 return {glance,blink,breath:Math.sin(seconds*2.5)*.009,tail:Math.sin(seconds*1.2+.7)*.018+glance*.015}
}
export function perchAt(left,top,width,height,time,speed=1){
 const f=PERCH.x,bend=branchBend(f,time,speed)*width,stretch=1+branchBend(f,time+.7,speed)*.25
 return {x:left+width*f,y:top+height*PERCH.y*stretch+bend}
}
export function branchBend(fraction,time,speed=1){
 const tip=1-clamp(fraction,0,1)
 return tip**1.55*(Math.sin(time*.92/speed)*.041+Math.sin(time*1.67/speed+.8)*.014)
}
