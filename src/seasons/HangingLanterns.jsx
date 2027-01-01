import {useEffect,useId,useRef,useState} from 'react'
import {planLanterns} from './lanternPlacement.js'

const CLASSIC=['#1EAEF2','#F23A48']
// Faceted, illuminated paper Atapattam with plain coloured faces and a long
// moving tissue fringe, inspired by Sri Lankan handmade festival decorations.
function PaperLantern({index,tone}){
 const uid=useId(),face=uid+'-face',edge=uid+'-edge',ribbon=uid+'-ribbon',glow=uid+'-glow'
 const url=id=>'url(#'+id+')'
 const strand=i=>{
  const x=25+i*3.08,end=269+(i%5)*7+(i%2)*12,bend=(i%5-2)*4,width=1.9+(i%4)*.2
  return `M${x} 110 C${x-2} 143 ${x+4} 168 ${x+bend} 199 C${x+bend+6} 225 ${x+bend-6} ${end-23} ${x+bend+4} ${end} L${x+bend+4+width} ${end-1} C${x+bend-6+width} ${end-23} ${x+bend+6+width} 225 ${x+bend+width} 199 C${x+4+width} 168 ${x-2+width} 143 ${x+width} 110Z`
 }
 return <div className="fx-koodu" style={{'--koodu-tone':tone,'--koodu-delay':(-index*1.27)+'s','--koodu-duration':(5.5+(index%4)*.53)+'s'}}>
  <svg viewBox="0 0 120 314" className="fx-koodu-art" aria-hidden="true">
   <defs>
    <radialGradient id={face} cx="47%" cy="44%" r="73%"><stop stopColor="color-mix(in srgb,var(--koodu-tone) 63%,#fff)"/><stop offset=".50" stopColor="var(--koodu-tone)"/><stop offset="1" stopColor="color-mix(in srgb,var(--koodu-tone) 67%,#102133)"/></radialGradient>
    <linearGradient id={edge} x1="0" y1="0" x2="1" y2="1"><stop stopColor="color-mix(in srgb,var(--koodu-tone) 82%,#fff)"/><stop offset=".58" stopColor="var(--koodu-tone)"/><stop offset="1" stopColor="color-mix(in srgb,var(--koodu-tone) 59%,#0b1020)"/></linearGradient>
    <linearGradient id={ribbon} x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--koodu-tone)"/><stop offset=".34" stopColor="color-mix(in srgb,var(--koodu-tone) 82%,#fff)"/><stop offset=".65" stopColor="var(--koodu-tone)"/><stop offset="1" stopColor="color-mix(in srgb,var(--koodu-tone) 60%,#142033)"/></linearGradient>
    <radialGradient id={glow}><stop stopColor="var(--koodu-tone)" stopOpacity=".25"/><stop offset="1" stopColor="var(--koodu-tone)" stopOpacity="0"/></radialGradient>
   </defs>
   <path d="M60 0V9M60 9 32 31M60 9 88 31" stroke="#cfbda1" strokeOpacity=".52" strokeWidth=".8" fill="none"/>
   <ellipse cx="60" cy="70" rx="60" ry="57" fill={url(glow)}/>
   <g className="fx-koodu-fringe" fill={url(ribbon)}>
    {Array.from({length:24},(_,i)=><path key={i} d={strand(i)} opacity={i%4===0?.64:i%3===0?.82:1}/>)}
   </g>
   <g className="fx-koodu-side-fringe" fill="none" stroke="var(--koodu-tone)" strokeOpacity=".85" strokeWidth="1.15" strokeLinecap="round">
    {Array.from({length:5},(_,i)=><path key={i} d={`M${20+i*1.7} 81Q${12-i} 145 ${10+i*2} ${194+i*13}T${3+i*3} ${262+i*7} M${100-i*1.7} 81Q${108+i} 145 ${110-i*2} ${194+i*13}T${117-i*3} ${262+i*7}`}/>)}
   </g>
   <path d="M32 31H88L115 66 95 112H25L5 66Z" fill={url(edge)} stroke="color-mix(in srgb,var(--koodu-tone) 78%,#fff)" strokeWidth=".9"/>
   <path d="M32 31 60 31 17 66 5 66Z" fill="#fff" opacity=".17"/>
   <path d="M60 31 88 31 115 66 103 66Z" fill="#07121d" opacity=".12"/>
   <path d="M5 66 17 66 60 112 25 112Z" fill="#080c17" opacity=".18"/>
   <path d="M103 66 115 66 95 112 60 112Z" fill="#fff" opacity=".12"/>
   <path d="M60 31 103 66 60 112 17 66Z" fill={url(face)} stroke="color-mix(in srgb,var(--koodu-tone) 68%,#09182b)" strokeWidth="1.25" strokeLinejoin="round"/>
   <path d="M32 31 17 66 25 112M88 31 103 66 95 112M5 66 17 66M115 66 103 66" stroke="color-mix(in srgb,var(--koodu-tone) 59%,#142039)" strokeOpacity=".7" strokeWidth=".7" fill="none"/>
   <path d="M25 112H95" stroke="var(--koodu-tone)" strokeWidth="1.6"/>
  </svg>
 </div>
}
function occupied(box,fixed){
 const root=fixed?document.querySelector('.site'):box.closest('.fx-preview')
 if(!root)return []
 const selectors=fixed?'.site > header, main h1, main h2, main h3, main p, main .availability, main .fx-greeting, main .actions, main dl, main a, main button, main input, main textarea, .signal, .orbi-roamer, footer':'.fx-preview-text > span,.fx-preview-text h3,.fx-preview-text .fx-greeting'
 const frame=box.getBoundingClientRect(),obstacles=[]
 for(const elem of root.querySelectorAll(selectors)){
  const b=elem.getBoundingClientRect()
  if(!b.width||!b.height||b.bottom<frame.top||b.top>frame.bottom||b.right<frame.left||b.left>frame.right)continue
  const textOnly=elem.matches('h1,h2,h3,p,span,.availability,.fx-greeting')
  const range=textOnly?document.createRange():null
  if(range)range.selectNodeContents(elem)
  const rects=range?[...range.getClientRects()]:[b]
  for(const r of rects)if(r.width&&r.height)obstacles.push({x:r.left-frame.left-5,y:r.top-frame.top-5,width:r.width+10,height:r.height+10})
 }
 return obstacles
}
export default function HangingLanterns({compact,fixed,scale=100,palette='classic',color='#1EAEF2',color2='#F23A48'}){
 const holder=useRef(null),[layout,setLayout]=useState([])
 const tones=palette==='custom'?[color,color2]:CLASSIC
 useEffect(()=>{
  const box=holder.current;if(!box)return
  let timer=0,disposed=false
  const measure=()=>{
   if(disposed)return
   const {width,height}=box.getBoundingClientRect()
   const header=fixed?document.querySelector('.site > header')?.getBoundingClientRect():null
   const top=header?Math.max(0,header.bottom-box.getBoundingClientRect().top):0
   const contact=fixed?document.querySelector('.site > header #links a:last-child')?.getBoundingClientRect():null
   const menu=fixed?document.querySelector('.site > header .toggle')?.getBoundingClientRect():null
   const control=contact?.width&&contact?.height?contact:menu?.width&&menu?.height?menu:null
   const anchorX=control?control.left+control.width/2-box.getBoundingClientRect().left:width*.88
   const next=planLanterns({width,height,anchorX,compact,preview:!fixed,top,scale:scale/100,blocked:occupied(box,fixed)})
   setLayout(old=>JSON.stringify(old)===JSON.stringify(next)?old:next)
  }
  const queue=()=>{if(disposed)return;clearTimeout(timer);timer=setTimeout(measure,180)}
  measure()
  const observer=new ResizeObserver(queue);observer.observe(box)
  window.addEventListener('resize',queue);if(fixed)window.addEventListener('scroll',queue,{passive:true})
  document.fonts?.ready.then(queue)
  return()=>{disposed=true;clearTimeout(timer);observer.disconnect();window.removeEventListener('resize',queue);window.removeEventListener('scroll',queue)}
 },[compact,fixed,scale])
 return <div className="fx-hanging-lanterns" ref={holder} aria-hidden="true">
  {layout.map((lantern,i)=><div className="fx-koodu-single" key={i} style={{left:lantern.x,top:lantern.y,width:lantern.width,opacity:lantern.opacity}}>
   <PaperLantern index={i} tone={tones[i%tones.length]}/>
  </div>)}
 </div>
}
