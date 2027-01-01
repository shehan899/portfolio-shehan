import {useId} from 'react'

// Traditional Sri Lankan octagonal paper koodu with warm internal light,
// visible hanging cords and paper tassels. No flight path or looping travel.
function PaperLantern({index,position}){
 const uid=useId(),paper=uid+'-paper',side=uid+'-side',glow=uid+'-glow'
 return <div className="fx-koodu" style={{'--koodu-x':position+'%','--koodu-delay':(-index*1.83)+'s','--koodu-duration':(5.8+index*.6)+'s','--koodu-depth':index%2===0?1:.76}}>
  <svg viewBox="0 0 80 178" className="fx-koodu-art" aria-hidden="true">
   <defs>
    <radialGradient id={paper} cx="48%" cy="47%" r="68%"><stop offset="0" stopColor="#fffcef"/><stop offset=".36" stopColor="#fff2ba"/><stop offset=".72" stopColor="var(--fx-accent)"/><stop offset="1" stopColor="#a97531"/></radialGradient>
    <linearGradient id={side} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff7df"/><stop offset=".5" stopColor="var(--fx-accent)"/><stop offset="1" stopColor="#95642f"/></linearGradient>
    <radialGradient id={glow}><stop stopColor="var(--fx-accent)" stopOpacity=".32"/><stop offset="1" stopColor="var(--fx-accent)" stopOpacity="0"/></radialGradient>
   </defs>
   <path d="M40 0V46" stroke="#e9d7b5" strokeWidth=".7" opacity=".68"/>
   <ellipse cx="40" cy="84" rx="39" ry="48" fill={'url(#'+glow+')'}/>
   <path d="M27 46H53L71 64V91L53 109H27L9 91V64Z" fill={'url(#'+side+')'} stroke="#ffedc7" strokeWidth=".85"/>
   <path d="M40 46 59 64 59 91 40 109 21 91 21 64Z" fill={'url(#'+paper+')'} stroke="#fff0c9" strokeWidth=".65"/>
   <path d="M27 46 21 64 9 64M53 46 59 64 71 64M9 91 21 91 27 109M71 91 59 91 53 109M21 64H59M21 91H59M40 46V109" fill="none" stroke="#aa7539" strokeOpacity=".52" strokeWidth=".7"/>
   <path d="M40 61 51 78 40 95 29 78Z" fill="#fff6d9" fillOpacity=".44" stroke="#fff8e3" strokeOpacity=".7" strokeWidth=".45"/>
   <path d="M27 109H53L51 113H29Z" fill="#dba969"/>
   <g className="fx-koodu-tassels" fill="none" strokeLinecap="round">
    {[0,1,2,3,4,5,6,7,8].map(i=><path key={i} d={`M${24+i*4} 111 Q${22+i*4} 130 ${25+i*4} ${143+(i%3)*5}`} stroke={i%2?'#ffedc7':'var(--fx-accent)'} strokeWidth={i%2?1.4:1.8} opacity=".8"/>)}
   </g>
   <circle cx="40" cy="46" r="1.4" fill="#ffefca"/>
  </svg>
 </div>
}
export default function HangingLanterns({count,compact}){
 const positions=compact?[8,92,20]:[6,17,83,94,25]
 return <div className="fx-hanging-lanterns" aria-hidden="true">
  {positions.slice(0,Math.min(count,positions.length)).map((position,index)=><PaperLantern key={position} index={index} position={position}/>)}
  <svg className="fx-koodu-garland fx-koodu-garland-left" viewBox="0 0 160 30" aria-hidden="true">
   <path d="M0 2Q80 36 160 2" fill="none" stroke="#e8c891" strokeOpacity=".56" strokeWidth=".65"/>
   {[0,1,2,3,4,5,6].map(i=><path key={i} d={`M${12+i*22} ${5+16*Math.sin((i+0.5)*Math.PI/7)}l5 9 5-9Z`} fill={['#f8db83','#fff2d0','#db954a'][i%3]} fillOpacity=".72"/>)}
  </svg>
  <svg className="fx-koodu-garland fx-koodu-garland-right" viewBox="0 0 160 30" aria-hidden="true">
   <path d="M0 2Q80 36 160 2" fill="none" stroke="#e8c891" strokeOpacity=".56" strokeWidth=".65"/>
   {[0,1,2,3,4,5,6].map(i=><path key={i} d={`M${12+i*22} ${5+16*Math.sin((i+0.5)*Math.PI/7)}l5 9 5-9Z`} fill={['#f8db83','#fff2d0','#db954a'][i%3]} fillOpacity=".72"/>)}
  </svg>
 </div>
}
