// An original continuous, variable-width brush ribbon; each segment begins
// where the previous segment ended. Coordinates are authored on 960 x 479.
const units=[
 // Entry curl and first 2; broad downstroke, thin flowing baseline.
 [[14,239,2],[28,199,43,188,52,200,7],[69,225,30,228,38,202,7],
  [44,156,90,92,145,102,12],[202,111,220,153,190,204,29],
  [161,257,88,310,49,348,27],[33,367,45,375,74,368,24],[115,351,156,371,208,350,16],
  [233,340,237,330,252,316,5]],
 // The continuous loop of the tilted 0, into a graceful baseline join.
 [[252,316,5],[252,251,275,164,325,120,25],[365,84,420,90,430,147,12],
  [445,214,398,329,350,360,34],[305,392,255,371,252,316,12],
  [262,365,332,394,421,362,4],[457,347,455,229,481,184,3]],
 // Second 2; same hand but slightly different stroke and cadence.
 [[481,184,3],[488,143,531,96,583,106,11],[637,113,659,156,631,204,29],
  [598,260,523,313,489,348,27],[473,367,485,375,514,368,24],[555,351,593,369,651,349,16],
  [675,341,686,329,701,306,4],[720,268,720,181,737,137,3]],
 // Flowing 7, with a delicate lifted tail and a small end loop.
 [[737,137,3],[755,108,779,114,811,121,15],[855,131,893,130,921,118,18],[936,111,939,113,923,136,20],
  [904,159,875,181,849,217,24],[809,268,783,311,781,351,32],
  [778,378,808,381,846,362,7],[885,342,895,303,919,282,4],
  [941,263,951,285,932,295,3],[918,301,913,277,940,251,2]],
]
const cubic=(a,b,c,d,t)=>((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d)
function makePoints(path){
 const pts=[path[0]]
 let [x,y,wi]=path[0]
 for(const [x1,y1,x2,y2,x3,y3,w3] of path.slice(1)){
  const len=Math.hypot(x1-x,y1-y)+Math.hypot(x2-x1,y2-y1)+Math.hypot(x3-x2,y3-y2)
  const n=Math.max(8,Math.ceil(len/4))
  for(let i=1;i<=n;i++){
   const t=i/n,s=t*t*(3-2*t)
   pts.push([cubic(x,x1,x2,x3,t),cubic(y,y1,y2,y3,t),wi+(w3-wi)*s])
  }
  x=x3;y=y3;wi=w3
 }
 return pts
}
export const RIBBON_POINTS=units.map(makePoints)
export const RIBBON_TRACES=RIBBON_POINTS.map(points=>points.map(([x,y])=>[x/960,y/479]))
const fmt=([x,y])=>x.toFixed(2)+' '+y.toFixed(2)
function outline(points){
 // Each centre-line sample gets an optical half-width perpendicular to its tangent.
 const left=[],right=[]
 for(let i=0;i<points.length;i++){
  const [x,y,w]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)]
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1
  const nx=-dy/len*w/2,ny=dx/len*w/2
  left.push([x+nx,y+ny]);right.push([x-nx,y-ny])
 }
 return 'M'+left.map(fmt).join('L')+'L'+right.reverse().map(fmt).join('L')+'Z'
}
export const RIBBON_OUTLINES=RIBBON_POINTS.map(outline)
export const RIBBON_PALETTE=['#61C5FF','#F62FAE','#FFD95E']
