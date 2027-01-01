import {useId} from 'react'

// Original vector construction of a Sri Lankan atapattam. The illuminated
// diamond face and contrasting triangular paper panels form its faceted body;
// long, individually shaped tissue-paper ribbons hang from the bottom seam.
function PaperLantern({index,position}){
 const uid=useId(),paper=uid+'-paper',side=uid+'-side',fringe=uid+'-fringe',glow=uid+'-glow'
 const url=id=>'url(#'+id+')'
 const ribbon=i=>{
  const x=25+i*4.2, end=274+(i%5)*5+(i%2)*9, bend=(i%3-1)*3, width=3+(i%4)*.18
  return `M${x} 129 C${x-1} 157 ${x+2} 175 ${x+bend} 194 C${x+bend+4} 218 ${x+bend-4} ${end-19} ${x+bend+2} ${end} L${x+bend+2+width} ${end-1} C${x+bend-4+width} ${end-19} ${x+bend+4+width} 218 ${x+bend+width} 194 C${x+2+width} 175 ${x-1+width} 157 ${x+width} 129Z`
 }
 return <div className="fx-koodu" style={{'--koodu-x':position+'%','--koodu-delay':(-index*1.83)+'s','--koodu-duration':(6.4+index*.6)+'s','--koodu-depth':index%2===0?1:.84}}>
  <svg viewBox="0 0 120 314" className="fx-koodu-art" aria-hidden="true">
   <defs>
    <radialGradient id={paper} cx="48%" cy="45%" r="72%"><stop stopColor="#fffdf6"/><stop offset=".43" stopColor="#fff4dc"/><stop offset=".76" stopColor="color-mix(in srgb,var(--fx-accent) 36%,#fff5de)"/><stop offset="1" stopColor="color-mix(in srgb,var(--fx-accent) 72%,#a37743)"/></radialGradient>
    <linearGradient id={side} x1="0" y1="0" x2="1" y2="1"><stop stopColor="color-mix(in srgb,var(--fx-accent) 35%,#ffffec)"/><stop offset=".45" stopColor="var(--fx-accent)"/><stop offset="1" stopColor="color-mix(in srgb,var(--fx-accent) 63%,#483521)"/></linearGradient>
    <linearGradient id={fringe} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff0c4"/><stop offset=".26" stopColor="#fff8ed"/><stop offset=".69" stopColor="#fff4d7"/><stop offset=".76" stopColor="color-mix(in srgb,var(--fx-accent) 58%,#fff6dd)"/><stop offset="1" stopColor="var(--fx-accent)"/></linearGradient>
    <radialGradient id={glow}><stop stopColor="#fff1b9" stopOpacity=".26"/><stop offset=".5" stopColor="var(--fx-accent)" stopOpacity=".13"/><stop offset="1" stopColor="var(--fx-accent)" stopOpacity="0"/></radialGradient>
   </defs>
   {/* Twine bridle hangs from a fixed point; all paper is supported by its frame. */}
   <path d="M60 0V14M60 14 34 43M60 14 87 43" fill="none" stroke="#efdfc0" strokeOpacity=".75" strokeWidth=".85"/>
   <ellipse cx="60" cy="88" rx="60" ry="65" fill={url(glow)}/>
   <g className="fx-koodu-fringe" fill={url(fringe)}>
    {Array.from({length:17},(_,i)=><path key={i} d={ribbon(i)} opacity={i%3===0?.78:.94}/>)}
    <path d="M24 132Q22 155 21 163M94 132Q96 155 97 163" fill="none" stroke="#fff4d8" strokeWidth="1.4"/>
   </g>
   {/* Octagonal silhouette, square diamond face and folded triangular faces. */}
   <path d="M34 43H86L112 68V105L86 132H34L8 105V68Z" fill={url(side)} stroke="#fff1cd" strokeWidth="1.1"/>
   <path d="M34 43 60 43 18 88 8 68Z" fill="#fff4d2" opacity=".58"/>
   <path d="M60 43 86 43 112 68 102 88Z" fill="#160b13" opacity=".22"/>
   <path d="M8 105 18 88 60 132 34 132Z" fill="#160b13" opacity=".2"/>
   <path d="M102 88 112 105 86 132 60 132Z" fill="#fff2d0" opacity=".36"/>
   <path d="M60 43 102 88 60 132 18 88Z" fill={url(paper)} stroke="var(--fx-accent)" strokeWidth="3.1" strokeLinejoin="round"/>
   <path d="M60 48 97 88 60 127 23 88Z" fill="none" stroke="#fffef5" strokeWidth=".75" strokeOpacity=".76"/>
   <path d="M34 43 18 88 34 132M86 43 102 88 86 132M8 68 18 88 8 105M112 68 102 88 112 105" fill="none" stroke="color-mix(in srgb,var(--fx-accent) 74%,#35221f)" strokeWidth=".85" strokeOpacity=".76"/>
   {/* Cut-paper rosette with fine embossed-looking borders, not a repeated logo. */}
   <g transform="translate(60 88)" fill="var(--fx-accent)" opacity=".77">
    {Array.from({length:8},(_,i)=><path key={i} transform={`rotate(${i*45})`} d="M0-4 Q-7-10 0-22 Q7-10 0-4Z"/>)}
    <circle r="5" fill="#fff6d4" stroke="var(--fx-accent)" strokeWidth="1.5"/>
    <circle r="24" fill="none" stroke="var(--fx-accent)" strokeWidth=".6" strokeDasharray="1.5 2.6"/>
   </g>
   <g fill="none" stroke="#fff7dd" strokeWidth=".6" opacity=".74">
    <path d="M35 48 48 48 23 75ZM85 48 72 48 97 75ZM35 127 48 127 23 101ZM85 127 72 127 97 101Z"/>
   </g>
   <path d="M34 132H86L91 136H29Z" fill="var(--fx-accent)" stroke="#fff0c6" strokeWidth=".6"/>
   <path d="M30 136H90" stroke="#fffce6" strokeWidth="1.1" strokeDasharray="1.5 1.5"/>
  </svg>
 </div>
}
function Garland({side}){
 return <svg className={'fx-koodu-garland fx-koodu-garland-'+side} viewBox="0 0 160 30" aria-hidden="true">
  <path d="M0 2Q80 36 160 2" fill="none" stroke="#e8c891" strokeOpacity=".56" strokeWidth=".65"/>
  {Array.from({length:7},(_,i)=><path key={i} d={`M${12+i*22} ${5+16*Math.sin((i+0.5)*Math.PI/7)}l5 9 5-9Z`} fill={['#f8db83','#fff2d0','var(--fx-accent)'][i%3]} fillOpacity=".73"/>)}
 </svg>
}
export default function HangingLanterns({count,compact}){
 // Leave the center and navigation free: two larger lanterns on narrow devices,
 // a cluster above the right-side artwork on desktop.
 const positions=compact?[91,70]:[94,81,68,55,42]
 return <div className="fx-hanging-lanterns" aria-hidden="true">
  {positions.slice(0,Math.min(count,positions.length)).map((position,index)=><PaperLantern key={position} index={index} position={position}/>)}
  <Garland side="left"/><Garland side="right"/>
 </div>
}
