// Normalized tracing paths aligned to the chrome 2027 artwork.
// Curves are sampled once. The connecting comet flies between the digits,
// while only each digit's own mask is painted onto the metallic artwork.
const curves=[
 [[.065,.30],[.09,.10],[.23,.12],[.215,.31],[.185,.51],[.055,.62],[.06,.825],[.15,.825],[.25,.825]],
 [[.402,.18],[.315,.15],[.30,.39],[.31,.65],[.365,.855],[.445,.86],[.485,.62],[.49,.37],[.46,.17],[.402,.18]],
 [[.55,.30],[.58,.10],[.705,.12],[.70,.31],[.67,.51],[.54,.66],[.54,.825],[.64,.825],[.755,.825]],
 [[.767,.20],[.86,.20],[.947,.20],[.91,.32],[.861,.48],[.83,.65],[.815,.84]],
]
function smooth(points){
 const out=[]
 for(let i=0;i<points.length-1;i++){
  const [a,b,c,d]=[points[Math.max(0,i-1)],points[i],points[i+1],points[Math.min(points.length-1,i+2)]]
  for(let k=0;k<10;k++){
   const t=k/10
   out.push([0,1].map(j=>.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t*t*t)))
  }
 }
 return [...out,points.at(-1)]
}
export const DIGIT_TRACES=curves.map(smooth)
const clamp=n=>Math.max(0,Math.min(1,n))
const lerp=(a,b,p)=>a+(b-a)*p
export function sparkWriteFrame(p){
 p=clamp(p)
 const launch=clamp(p/.12),write=clamp((p-.12)/.51),digit=Math.min(3,Math.floor(write*4))
 const portion=write===1?1:write*4-digit
 const trace=DIGIT_TRACES[digit],index=Math.max(0,Math.min(trace.length-1,Math.floor(portion*(trace.length-1))))
 const t=trace[index]
 const previous=digit===0?trace[0]:DIGIT_TRACES[digit-1].at(-1)
 const connection=clamp(portion/.10)
 const tip=write===0?trace[0]:[lerp(previous[0],t[0],connection),lerp(previous[1],t[1],connection)]
 return {launch,write,digit,index,tip,full:clamp((p-.59)/.10),burst:p>=.64,fade:1-clamp((p-.87)/.13)}
}
