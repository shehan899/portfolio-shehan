import {useEffect,useState} from 'react'

// A puffy, glossy, original jelly-cloud, with a bevel and two translucent
// floating thought beads. Real HTML text stays accessible and sharp.
export default function OrbiThought({question,placement,reduced}){
 const [visible,setVisible]=useState(reduced?question.text.length:0)
 useEffect(()=>{
  if(reduced)return
  let count=0
  const t=setInterval(()=>{count+=1;setVisible(count);if(count>=question.text.length)clearInterval(t)},question.period==='night'?64:question.period==='morning'?39:48)
  return()=>clearInterval(t)
 },[question,reduced])
 const id='orbi-thought'
 const path='M34 78C13 76 8 63 14 50C7 35 20 21 36 22C43 7 62 5 76 14C89 1 113 5 124 13C141 3 164 9 172 23C193 18 212 27 214 43C232 48 237 64 224 77C220 92 200 94 185 87C172 100 152 99 139 91C123 103 101 99 89 90C73 99 54 95 46 85C41 85 36 82 34 78Z'
 return <div className="roam-thought" style={{left:placement.x,top:placement.y,width:placement.width,height:placement.height,'--thought-tail':placement.tail+'px'}} role="status" aria-live="polite" aria-atomic="true">
  <span className="roam-thought-sr">{question.text}</span>
  <svg viewBox="0 0 240 108" className="roam-thought-cloud" aria-hidden="true">
   <defs>
    <linearGradient id={id+'-body'} x1="0" y1="0" x2=".25" y2="1">
     <stop stopColor="#ffffff"/><stop offset=".25" stopColor="#e4f7ff"/><stop offset=".71" stopColor="#bfe9f8"/><stop offset="1" stopColor="#78b8e9"/>
    </linearGradient>
    <linearGradient id={id+'-rim'} x1="0" y1="0" x2=".8" y2="1">
     <stop stopColor="#f7ffff"/><stop offset=".38" stopColor="#bbf4ff"/><stop offset=".74" stopColor="#72b7ef"/><stop offset="1" stopColor="#d1b9fd"/>
    </linearGradient>
    <radialGradient id={id+'-shine'} cx=".3" cy=".12" r=".85"><stop stopColor="#fff" stopOpacity=".9"/><stop offset=".5" stopColor="#fff" stopOpacity=".10"/><stop offset="1" stopColor="#6c96ff" stopOpacity=".12"/></radialGradient>
    <filter id={id+'-shadow'} x="-20%" y="-25%" width="140%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3.1" floodColor="#0b3155" floodOpacity=".62"/></filter>
   </defs>
   <path d={path} transform="translate(0 3.2)" fill="#4c93c9" stroke="#77c6ef" strokeWidth="1" filter={`url(#${id}-shadow)`}/>
   <path d={path} fill={`url(#${id}-body)`} stroke={`url(#${id}-rim)`} strokeWidth="2.3"/>
   <path d={path} fill={`url(#${id}-shine)`}/>
   <path d="M25 39C28 31 39 29 46 29C52 17 64 15 73 20M135 18C147 13 159 18 164 25M192 29C201 31 206 37 207 43" fill="none" stroke="#fff" strokeWidth="2.8" strokeOpacity=".80" strokeLinecap="round"/>
   <path d="M45 78C54 88 71 87 82 83M140 87C152 94 167 88 178 82" fill="none" stroke="#78afe1" strokeWidth="1.5" strokeOpacity=".63" strokeLinecap="round"/>
   <circle cx="38" cy="48" r="2.4" fill="#fff" opacity=".64"/><circle cx="203" cy="55" r="1.6" fill="#fff" opacity=".76"/>
  </svg>
  <div className="roam-thought-copy" aria-hidden="true"><span>{question.text.slice(0,reduced?question.text.length:visible)}</span>{!reduced&&visible<question.text.length&&<i className="roam-thought-caret"/>}</div>
  <span className="roam-thought-bead first" aria-hidden="true"/><span className="roam-thought-bead second" aria-hidden="true"/>
 </div>
}
