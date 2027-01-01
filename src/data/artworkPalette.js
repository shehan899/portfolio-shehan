import {gradientSpec,gradientPosition} from './gradientPalette.js'
// Recolour only the original chrome artwork's cyan, magenta and gold regions.
// Retain alpha, neutral highlights, shadows and the original surface shading.
export const ART_PALETTES=[
 {name:'Cosmic candy',colors:['#24D4FF','#FF36B1','#FFC56B']},
 {name:'Aurora',colors:['#35E7BB','#A45CFF','#C7EBFF']},
 {name:'Royal chrome',colors:['#4D7DFF','#B764FF','#F4D06F']},
 {name:'Rose & champagne',colors:['#F67FB3','#D64472','#FFE0B6']},
 {name:'Emerald & gold',colors:['#19C79C','#0A776F','#FFD278']},
 {name:'Ice & silver',colors:['#62B8FF','#D8F2FF','#C7CCDD']},
]
const wrap=h=>((h%360)+360)%360
const delta=(a,b)=>wrap(a-b+180)-180
function hsv(r,g,b){
 r/=255;g/=255;b/=255
 const v=Math.max(r,g,b),m=Math.min(r,g,b),d=v-m
 const h=d===0?0:v===r?60*((g-b)/d):v===g?60*((b-r)/d+2):60*((r-g)/d+4)
 return [wrap(h),v?d/v:0,v]
}
function rgb(h,s,v){
 const c=v*s,x=c*(1-Math.abs((h/60)%2-1)),m=v-c
 const k=Math.floor(h/60),channels=[[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][k]
 return channels.map(n=>Math.round((n+m)*255))
}
const clamp=v=>Math.min(1,Math.max(0,v))
export function recolorArtwork(pixels,colors){
 const targets=colors.map(c=>hsv(...[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))))
 const bands=[205,320,35]
 for(let i=0;i<pixels.length;i+=4){
  if(!pixels[i+3])continue
  const [h,s,v]=hsv(pixels[i],pixels[i+1],pixels[i+2])
  // Keep specular white and black unchanged, smoothly transition near neutral tones.
  const weight=clamp((s-.08)/.30)
  if(weight===0||v<.025)continue
  let band=0
  for(let j=1;j<3;j++)if(Math.abs(delta(h,bands[j]))<Math.abs(delta(h,bands[band])))band=j
  const [th,ts,tv]=targets[band]
  const mapped=rgb(wrap(th+delta(h,bands[band])*.28),clamp(s*ts/.85),clamp(v*(.65+.35*tv)))
  for(let j=0;j<3;j++)pixels[i+j]=Math.round(pixels[i+j]*(1-weight)+mapped[j]*weight)
 }
 return pixels
}

// Apply a true spatial gradient to the chrome while retaining its lighting/alpha.
export function recolorGradient(pixels,width,height,cfg){
 const spec=gradientSpec(cfg),stops=spec.colors.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)))
 const midpoint=spec.middle/100
 for(let i=0;i<pixels.length;i+=4){
  if(!pixels[i+3])continue
  const [,s,v]=hsv(pixels[i],pixels[i+1],pixels[i+2])
  const index=i/4,t=gradientPosition(index%width/Math.max(1,width-1),Math.floor(index/width)/Math.max(1,height-1),spec)
  const q=t<=midpoint?t/midpoint:(t-midpoint)/(1-midpoint)
  const a=t<=midpoint?stops[0]:stops[1],b=t<=midpoint?stops[1]:stops[2]
  const target=a.map((c,j)=>c+(b[j]-c)*q)
  const [th,ts,tv]=hsv(...target)
  const weight=clamp((s-.05)/.26)
  if(weight===0||v<.02)continue
  const mapped=rgb(th,clamp(ts*s/.85),clamp(v*(.65+.35*tv)))
  for(let j=0;j<3;j++)pixels[i+j]=Math.round(pixels[i+j]*(1-weight)+mapped[j]*weight)
 }
 return pixels
}
