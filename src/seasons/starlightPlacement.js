export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export function heartStarSize(w,h,scale=100,compact=false){return Math.round(clamp((w<700?58:compact?78:100)*scale/100,w<700?30:42,w<700?76:Math.min(136,h*.19)))}
const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
export function isSafeStarSpot(spot,obstacles,padding=7){
 const box={left:spot.x-padding,top:spot.y-padding,right:spot.x+spot.size+padding,bottom:spot.y+spot.size+padding}
 return !obstacles.some(r=>overlap(box,r))
}
// Prefer real empty regions, never text/clickable components. If a viewport has
// no unobstructed position, simply skip that appearance. Do not move a visible heart.
export function planStarlightSpot({w,h,top=76,obstacles=[],size=80,previous=null,sequence=0}){
 const min=12,maxX=w-size-12,maxY=h-size-14,minY=Math.max(12,top+10)
 if(maxX<min||maxY<minY)return null
 const grid=[];const put=(cx,cy)=>{const x=Math.round(clamp(cx-size/2,min,maxX)),y=Math.round(clamp(cy-size/2,minY,maxY));if(!grid.some(p=>p.x===x&&p.y===y))grid.push({x,y,size})}
 // The initial right-side heart resembles the approved style frame. Later
 // appearances alternate across all clear edges and other negative space.
 put(w*.88,minY+size*.55);put(w*.75,h*.39);put(w*.88,h*.63);put(w*.13,h*.35);put(w*.58,h*.76);put(w*.20,h*.80)
 for(const yy of [.18,.29,.40,.51,.62,.73,.85,.94])for(const xx of [.08,.20,.34,.48,.62,.76,.90,.97])put(w*xx,h*yy)
 const safe=grid.filter(p=>isSafeStarSpot(p,obstacles)&&(!previous||Math.hypot(p.x-previous.x,p.y-previous.y)>=Math.max(size*1.75,90)))
 if(!safe.length)return null
 if(!sequence||!previous)return safe[0]
 // Interleave the right, left and lower candidates deterministically without repeats.
 const destinations=[[.84,.60],[.13,.37],[.65,.73],[.86,.26],[.22,.80],[.72,.43]];const [tx,ty]=destinations[(sequence-1)%destinations.length];return safe.reduce((best,p)=>{const dist=q=>Math.hypot(q.x+size/2-w*tx,q.y+size/2-h*ty);return dist(p)<dist(best)?p:best})
}
// Organic constellation: irregular micro-stars, not a row of evenly spaced
// decorative lights. A faint scatter around the heart blends into the actual sky.
const outline=[[50,29],[40,18],[26,15],[14,23],[9,36],[16,50],[27,64],[39,77],[50,87],[61,77],[73,64],[84,50],[91,36],[86,23],[74,15],[60,18]]
export function makeConstellation(seed=0){
 let state=(0x9e3779b9+seed*8263)>>>0
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 const stars=[]
 const add=(x,y,kind)=>{const bright=rand();stars.push({x:clamp(x,2,98),y:clamp(y,2,98),r:kind==='scatter'?.22+rand()*.48:.35+Math.pow(rand(),2)*1.05,alpha:kind==='scatter'?.15+rand()*.24:kind==='interior'?.26+bright*.30:.65+bright*.33,delay:rand()*1.1,kind,tone:rand()})}
 for(let i=0;i<outline.length;i++){
  const [x,y]=outline[i], [nx,ny]=outline[(i+1)%outline.length]
  for(let j=0;j<3;j++){const t=(j+rand()*.8)/3;add(x+(nx-x)*t+(rand()-.5)*5.4,y+(ny-y)*t+(rand()-.5)*5.4,'outline')}
 }
 // Quiet pinpricks inside the arc make it a cluster rather than a drawn stroke.
 for(let i=0;i<16;i++){const [x,y]=outline[i];const t=.20+rand()*.62;add(50+(x-50)*t+(rand()-.5)*5,48+(y-48)*t+(rand()-.5)*5,'interior')}
 for(let i=0;i<14;i++)add(rand()*100,rand()*100,'scatter')
 return stars
}
export const STAR_POINTS=makeConstellation()
// Keep the seasonal primary button legible even for a dark custom palette.
const luminance=rgb=>rgb.map(v=>{const s=v/255;return s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4)}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
export function quartzUiColour(hex){const src=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));for(let blend=.20;blend<=1;blend+=.04){const rgb=src.map(v=>Math.round(v+(255-v)*blend));if((luminance(rgb)+.05)/(luminance([7,19,33])+.05)>=4.7)return '#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('')}return '#ffffff'}
